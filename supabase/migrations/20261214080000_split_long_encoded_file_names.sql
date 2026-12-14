-- Hex encoding can turn a legal local filename into a component longer
-- than the storage volume can create. Continue after 254 hex digits with
-- "-/" (not part of the hex alphabet). Virtual paths and short keys stay put.
BEGIN;

-- Do not strand records if this migration runs on a different storage backend
-- that already accepted a longer component.
DO $guard$
BEGIN
 IF EXISTS (
   SELECT FROM storage.objects o
   WHERE o.bucket_id='users' AND split_part(o.name,'/',2)='files-utf8'
     AND octet_length(o.name)>302 AND EXISTS (
       SELECT FROM unnest(string_to_array(o.name,'/')) part WHERE octet_length(part)>255
     )
 ) THEN
   RAISE EXCEPTION 'Review existing long encoded storage keys before changing the mapping';
 END IF;
END $guard$;

CREATE OR REPLACE FUNCTION streamly_internal.file_storage_key(p_path text) RETURNS text
LANGUAGE plpgsql IMMUTABLE SET search_path='' AS $$
DECLARE account text:=split_part(p_path,'/',1); tail text; result text;
BEGIN
 IF NOT streamly_internal.valid_file_path(p_path,account::uuid) THEN
   RAISE EXCEPTION 'Invalid file path' USING ERRCODE='22023'; END IF;
 tail:=substring(p_path FROM length(account)+2);
 IF tail COLLATE "C" ~ '^[A-Za-z0-9/!_.*''() &$@=;:+,?-]+$' THEN
   result:=account||'/files/'||tail;
 ELSE
   SELECT account||'/files-utf8/'||string_agg(encode(convert_to(segment,'UTF8'),'hex'),'/' ORDER BY ordinal)
   INTO result FROM unnest(string_to_array(tail,'/')) WITH ORDINALITY AS parts(segment,ordinal);
   IF octet_length(result)>302 THEN
     result:=regexp_replace(result,'([0-9a-f]{254})(?=[0-9a-f])',E'\\1-/','g');
   END IF;
 END IF;
 IF octet_length(result)>1024 THEN
   RAISE EXCEPTION 'The file name or folder path is too long for storage. Use a shorter name or a shallower folder.' USING ERRCODE='22023'; END IF;
 RETURN result;
END;
$$;

CREATE OR REPLACE FUNCTION streamly_internal.file_virtual_path(p_key text) RETURNS text
LANGUAGE plpgsql IMMUTABLE SET search_path='' AS $$
DECLARE account text:=split_part(p_key,'/',1); namespace text:=split_part(p_key,'/',2); tail text; result text;
BEGIN
 IF namespace='files' THEN
   result:=account||'/'||substring(p_key FROM length(account)+8);
 ELSIF namespace='files-utf8' THEN
   -- Validate the exact split by re-encoding after decoding below.
   tail:=replace(substring(p_key FROM length(account)+13),'-/','');
   IF EXISTS(SELECT 1 FROM unnest(string_to_array(tail,'/')) segment
     WHERE segment !~ '^([0-9a-f]{2})+$') THEN RETURN NULL; END IF;
   SELECT account||'/'||string_agg(convert_from(decode(segment,'hex'),'UTF8'),'/' ORDER BY ordinal)
   INTO result FROM unnest(string_to_array(tail,'/')) WITH ORDINALITY AS parts(segment,ordinal);
   -- Reject alternate encodings, encoded slashes/dot segments, and ASCII aliases.
   IF streamly_internal.file_storage_key(result) IS DISTINCT FROM p_key THEN RETURN NULL; END IF;
 ELSE RETURN NULL; END IF;
 IF NOT streamly_internal.valid_file_path(result,account::uuid) THEN RETURN NULL; END IF;
 RETURN result;
EXCEPTION WHEN invalid_text_representation OR character_not_in_repertoire OR untranslatable_character OR invalid_parameter_value THEN
 RETURN NULL;
END;
$$;

-- CREATE OR REPLACE preserves the existing owner and private execute grants.
COMMIT;
