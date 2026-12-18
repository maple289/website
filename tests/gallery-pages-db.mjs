import { PGlite } from '@electric-sql/pglite';
import { readFile } from 'node:fs/promises';
import assert from 'node:assert/strict';

const db = new PGlite();
const me = '11111111-1111-4111-8111-111111111111';
await db.exec(`
  create schema auth; create role anon; create role authenticated;
  create function auth.uid() returns uuid language sql as $$select '${me}'::uuid$$;
  create function shared_media_ids(text) returns uuid[] language sql as $$select '{}'::uuid[]$$;
  create function group_media_ids(text,uuid) returns uuid[] language sql as $$select '{}'::uuid[]$$;
  create table videos(id uuid primary key,owner_id uuid,file_name text,created_at timestamptz,
    visibility text,file_size bigint,storage_bucket text,preview_path text,preview_url text,preview_bucket text,
    processing_status text,processing_error text,duration_seconds real,processed_file_size bigint);
  create table photos(like videos,thumbnail_path text,storage_path text,width int,height int,mime_type text);
  create table media_albums(id uuid default gen_random_uuid(),owner_id uuid);
  create table album_items(album_id uuid,video_id uuid,photo_id uuid);
  insert into videos(id,owner_id,file_name,created_at,visibility)
    select gen_random_uuid(),'${me}',case when i=1049 then 'Needle%_' else 'Movie '||(i%10) end,
    '2025-01-01'::timestamptz-(i/3)*interval '1 day',case when i%2=0 then 'public' else 'private' end
    from generate_series(1,1050) i;
  insert into photos select * from videos;
  insert into media_albums(owner_id) values ('${me}'),('${me}');
  insert into album_items select a.id,v.id,v.id from media_albums a,videos v where file_name='Needle%_';
  insert into videos(id,owner_id,file_name,visibility) values(gen_random_uuid(),gen_random_uuid(),'Foreign','private');
  grant usage on schema auth to authenticated,anon;
  grant select on videos,photos to authenticated,anon;
  grant select on media_albums,album_items to authenticated;
`);
await db.exec(await readFile('supabase/migrations/20261218010000_gallery_pages.sql','utf8'));
const get = async (kind, sort='newest', cursor=null, search='', album='all', counts=false, scope='library') =>
  (await db.query("select gallery_page($1,$2,null,$3,'all',$4,$5,$6,$7) as page",
    [kind,scope,search,album,sort,cursor && JSON.stringify(cursor),counts])).rows[0].page;
await db.exec('set role authenticated');
for(const kind of ['video','photo']){
  for(const sort of ['newest','oldest','name']){
    let cursor=null;
    const ids=[];
    for(let page=0;page<36;page++){
      const rows=await get(kind,sort,cursor);
      assert.ok(rows.length<=31);
      ids.push(...rows.slice(0,30).map(r=>r.id));
      if(rows.length<=30) break;
      cursor=rows[29];
    }
    assert.equal(ids.length,1050);
    assert.equal(new Set(ids).size,1050);
  }
  assert.equal((await get(kind,'name',null,'NEEDLE%_','in')).length,1);
  assert.equal((await get(kind,'newest',null,'needle','none')).length,0);
  assert.deepEqual((await get(kind,'newest',null,'','all',true)).private,{all:525,in:1,none:524});
}
await db.exec('set role anon');
assert.ok((await get('video','newest',null,'','all',false,'public')).every(v=>v.visibility==='public'));
await assert.rejects(get('video','newest',null,'','in',false,'public'));
await db.close();
console.log('PASS 1050 videos and photos, tied keys, six scans, search, counts, album isolation, public scope');
