BEGIN;
CREATE TABLE streamly_internal.integrity_findings (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), scan uuid NOT NULL REFERENCES streamly_internal.file_work,
 category text NOT NULL, location text NOT NULL, bytes bigint NOT NULL, evidence jsonb NOT NULL,
 first_seen timestamptz NOT NULL DEFAULT now(), eligible boolean NOT NULL DEFAULT false,
 removed_at timestamptz
);
CREATE INDEX scan_findings ON streamly_internal.integrity_findings(scan,eligible,id);
CREATE INDEX evidence_lookup ON streamly_internal.integrity_findings(md5(location)) WHERE category='orphan';
REVOKE ALL ON streamly_internal.integrity_findings FROM PUBLIC,anon,authenticated,service_role;

-- Only a version-specific sidecar of a fully attested file deletion can ever
-- qualify. Untracked payloads, expired uploads and retired aliases never do.
CREATE FUNCTION streamly_internal.receipt_proof(e jsonb) RETURNS jsonb
LANGUAGE sql STABLE SET search_path='' AS $$
 SELECT jsonb_build_object('receipt',d.id,'owner',j.owner_id,'object_id',t.object_id,'reference',j.ref)
 FROM streamly_internal.work_targets t JOIN streamly_internal.file_work j ON t.job=j.id
 JOIN streamly_internal.file_deletions d ON d.id=j.receipt AND d.owner_id=j.owner_id
 WHERE t.bucket='users' AND NOT t.preview AND j.kind='delete' AND j.state='completed'
 AND t.verified_at IS NOT NULL AND d.completed_at IS NOT NULL
 AND e->>'kind'='receipt' AND t.version=e->>'version' AND t.name=e->>'name'
 AND e->>'location'=t.bucket||'/'||t.name||'/'||t.version||'.json'
 AND split_part(t.name,'/',1)=j.owner_id::text AND split_part(t.name,'/',2) IN ('files','files-utf8')
 AND streamly_internal.file_virtual_path(t.name) IS NOT NULL
 AND NOT EXISTS(SELECT FROM storage.objects o WHERE o.id=t.object_id OR o.bucket_id=t.bucket AND o.name IN (t.name,e->>'name'||'/'||t.version||'.json'))
 AND NOT EXISTS(SELECT FROM public.user_file_metadata m WHERE m.source_id=t.object_id OR m.object_path=streamly_internal.file_virtual_path(t.name))
 AND NOT EXISTS(SELECT FROM streamly_internal.library_media_objects m WHERE m.bucket_id=t.bucket AND m.object_path=t.name)
 AND NOT EXISTS(SELECT FROM streamly_internal.storage_migration_objects a WHERE a.new_key=t.name OR a.old_object_id=t.object_id OR a.new_object_id=t.object_id)
 AND NOT EXISTS(SELECT FROM streamly_internal.file_deletions x WHERE x.owner_id=j.owner_id AND x.completed_at IS NULL)
 AND NOT EXISTS(SELECT FROM public.file_operation_receipts x WHERE x.owner_id=j.owner_id AND x.completed_at IS NULL AND x.cancelled_at IS NULL)
 AND NOT EXISTS(SELECT FROM streamly_internal.file_work x WHERE x.owner_id=j.owner_id AND x.finished_at IS NULL AND x.kind NOT IN ('scan','cleanup'))
 AND EXISTS(SELECT FROM streamly_internal.library_storage_control WHERE id AND NOT pause_library_writes)
$$;

CREATE FUNCTION public.inspect_storage(p_id uuid,p_lease uuid,p_action text,p_data jsonb DEFAULT '{}')
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE j streamly_internal.file_work; item jsonb; proof jsonb; category_name text; prior timestamptz; days int;
BEGIN
 j:=streamly_internal.lock_work(p_id,p_lease);
 IF j.kind<>'scan' THEN RAISE EXCEPTION 'Wrong job'; END IF;
 SELECT grace_days INTO days FROM streamly_internal.file_service;
 IF p_action='start' THEN
   DELETE FROM streamly_internal.integrity_findings WHERE scan=j.id;
   UPDATE streamly_internal.file_work SET done=0,detail='{}',total=(SELECT count(*) FROM storage.objects
     WHERE bucket_id IN ('users','user-files','user-videos','user-images','media-staging','file-previews','cache')) WHERE id=j.id;
   INSERT INTO streamly_internal.integrity_findings(scan,category,location,bytes,evidence)
     SELECT j.id,'missing catalog',m.object_path,m.file_size,jsonb_build_object('owner',m.owner_id,'object_id',m.source_id)
     FROM public.user_file_metadata m WHERE NOT m.is_folder AND NOT EXISTS(SELECT FROM storage.objects o WHERE o.id=m.source_id)
     UNION ALL
     SELECT DISTINCT j.id,'missing catalog',m.bucket_id||'/'||m.object_path,0,jsonb_build_object('owner',m.owner_id,'media',m.resource_type)
     FROM streamly_internal.library_media_objects m WHERE m.ready AND m.object_path IS NOT NULL
       AND NOT EXISTS(SELECT FROM storage.objects o WHERE o.bucket_id=m.bucket_id AND o.name=m.object_path);
   RETURN jsonb_build_object('grace',days,'logical',coalesce((SELECT sum(file_size) FROM public.user_file_metadata WHERE NOT is_folder),0));
 ELSIF p_action='catalog' THEN
   RETURN (SELECT coalesce(jsonb_agg(streamly_internal.object_info(o)||jsonb_build_object('class',
     CASE
      WHEN EXISTS(SELECT FROM streamly_internal.work_targets t WHERE t.object_id=o.id AND t.verified_at IS NULL) THEN 'pending deletion'
      WHEN EXISTS(SELECT FROM streamly_internal.storage_migration_objects a WHERE a.old_object_id=o.id) THEN 'retired or migrating'
      WHEN o.bucket_id='media-staging' THEN 'protected'
      WHEN EXISTS(SELECT FROM public.file_preview_jobs v WHERE v.cache_bucket=o.bucket_id AND v.preview_path=o.name)
        OR EXISTS(SELECT FROM public.file_preview_cleanup c WHERE c.cache_bucket=o.bucket_id AND c.path=o.name) THEN 'protected'
      WHEN EXISTS(SELECT FROM public.user_file_metadata m WHERE m.source_id=o.id AND m.trashed_at IS NOT NULL) THEN 'protected'
      WHEN EXISTS(SELECT FROM public.user_file_metadata m WHERE m.source_id=o.id)
        OR EXISTS(SELECT FROM streamly_internal.library_media_objects m WHERE m.bucket_id=o.bucket_id AND m.object_path=o.name) THEN 'valid'
      WHEN o.bucket_id IN ('file-previews','cache') OR o.name LIKE '%/previews/%' OR o.name LIKE '%/thumbnails/%' THEN 'unbound preview'
      ELSE 'unbound catalog' END) ORDER BY o.id),'[]')
     FROM (SELECT * FROM storage.objects WHERE bucket_id IN ('users','user-files','user-videos','user-images','media-staging','file-previews','cache')
       AND (p_data->>'after' IS NULL OR id>(p_data->>'after')::uuid) ORDER BY id LIMIT 100) o);
 ELSIF p_action IN ('records','disk') AND jsonb_array_length(p_data)<=100 THEN
   FOR item IN SELECT value FROM jsonb_array_elements(p_data) LOOP
     category_name:=item->>'kind'; prior:=NULL;
     IF p_action='disk' THEN
       IF EXISTS(SELECT FROM storage.objects o WHERE o.bucket_id=item->>'bucket' AND o.name IN (item->>'name',item->>'key')
         AND o.name||coalesce('/'||nullif(o.version,''),'')=item->>'key') THEN CONTINUE; END IF;
       IF category_name='expired upload' AND (
           EXISTS(SELECT FROM storage.objects o WHERE o.bucket_id=item->>'bucket' AND o.name=item->>'name')
           OR EXISTS(SELECT FROM public.user_file_metadata m WHERE m.object_path=streamly_internal.file_virtual_path(item->>'name'))
           OR EXISTS(SELECT FROM streamly_internal.file_work x WHERE x.owner_id=(item->>'owner')::uuid AND x.finished_at IS NULL AND x.kind NOT IN ('scan','cleanup'))
         ) THEN category_name:='protected'; END IF;
       proof:=streamly_internal.receipt_proof(item);
       IF proof IS NOT NULL THEN
         category_name:='orphan'; item:=item||proof;
         SELECT min(f.first_seen) INTO prior FROM streamly_internal.integrity_findings f JOIN streamly_internal.file_work w ON w.id=f.scan
         WHERE w.state='completed' AND f.category='orphan' AND md5(f.location)=md5(item->>'location')
           AND f.evidence=item AND f.removed_at IS NULL;
       ELSIF category_name='receipt' THEN category_name:='protected'; END IF;
     END IF;
     INSERT INTO streamly_internal.integrity_findings(scan,category,location,bytes,evidence,first_seen,eligible)
       VALUES(j.id,category_name,item->>'location',(item->>'bytes')::bigint,item,coalesce(prior,now()),
         prior IS NOT NULL AND prior<=now()-make_interval(days=>days));
   END LOOP;
 ELSIF p_action='progress' THEN
   UPDATE streamly_internal.file_work SET done=(p_data->>'scanned')::int,bytes=(p_data->>'catalog')::bigint WHERE id=j.id;
 ELSIF p_action='finish' THEN
   UPDATE streamly_internal.file_work SET state='completed',finished_at=now(),issue=NULL,lease=NULL,expires=NULL,
     done=(p_data->>'scanned')::int,total=(p_data->>'scanned')::int,bytes=(p_data->>'catalog')::bigint,detail=p_data||
     (SELECT jsonb_build_object('eligible',count(*) FILTER(WHERE eligible),'estimate',coalesce(sum(bytes) FILTER(WHERE eligible),0),
       'temporary',coalesce((p_data->>'temporary')::bigint,0)+coalesce(sum(bytes+(evidence->>'payload_bytes')::bigint) FILTER(WHERE category='expired upload'),0),
       'orphans',count(*) FILTER(WHERE category='orphan'),'abandoned',count(*) FILTER(WHERE category='expired upload'),
       'review',count(*) FILTER(WHERE category NOT IN ('protected','pending deletion','retired or migrating') AND NOT eligible),
       'missing',count(*) FILTER(WHERE category='missing physical'),'extraProtected',count(*) FILTER(WHERE category='protected'))
      FROM streamly_internal.integrity_findings WHERE scan=j.id)
    WHERE id=j.id;
 ELSE RAISE EXCEPTION 'Unknown action'; END IF;
 RETURN NULL;
END $$;
REVOKE ALL ON FUNCTION streamly_internal.receipt_proof(jsonb),public.inspect_storage(uuid,uuid,text,jsonb) FROM PUBLIC,anon,authenticated,service_role;
GRANT EXECUTE ON FUNCTION public.inspect_storage(uuid,uuid,text,jsonb) TO service_role;
COMMIT;
