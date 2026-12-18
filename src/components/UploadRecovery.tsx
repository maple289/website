import { useCallback, useEffect, useRef, useState } from 'react';
import { useDeleteConfirmation } from '@/lib/deleteConfirmation';
import { resumeMedia, type UploadIntent } from '@/lib/mediaUploads';
import { supabase } from '@/lib/supabase';
import { friendlyError } from '@/lib/operationErrors';

const labels: Record<string,string> = {
  waiting: 'Waiting for connection', received: 'Upload received',
  processing: 'Processing', ready: 'Ready', error: 'Processing failed',
  missing_preview: 'Cover missing. Cancel and select the files again.', rejected: 'Upload rejected',
};

export function UploadRecovery({kind, owner}: {kind:'video'|'photo';owner:string}) {
  const { requestDelete } = useDeleteConfirmation();
  const [jobs,setJobs] = useState<UploadIntent[]>([]);
  const [progress,setProgress] = useState('');
  const [notice,setNotice] = useState('');
  const pending = useRef(false);
  const version = useRef(0);
  const last = useRef<UploadIntent[]>([]);
  const refresh = useCallback(async () => {
    const request = ++version.current;
    const { data, error } = await supabase.rpc('media_intent_status',{p_kind:kind});
    if (request !== version.current || error || !Array.isArray(data)) return;
    const rows = data as UploadIntent[];
    const changed = rows.some(row => row.status === 'ready' && last.current.some(old => old.id === row.id && old.status !== 'ready'));
    last.current = rows;
    setJobs(rows);
    if (changed) window.dispatchEvent(new Event('media-access-changed'));
  },[kind]);
  useEffect(() => {
    const counter = version;
    const update = () => { if (!document.hidden) void refresh(); };
    const interval = setInterval(() => {
      if (last.current.some(job => ['waiting','missing_preview','received','processing'].includes(job.status))) update();
    },5000);
    update();
    window.addEventListener('online',update);
    window.addEventListener('focus',update);
    window.addEventListener('media-uploaded',update);
    window.addEventListener('media-processing',update);
    window.addEventListener('media-intent',update);
    return () => {
      counter.current++;
      clearInterval(interval);
      window.removeEventListener('online',update);
      window.removeEventListener('focus',update);
      window.removeEventListener('media-uploaded',update);
      window.removeEventListener('media-processing',update);
      window.removeEventListener('media-intent',update);
    };
  },[refresh]);
  async function resume(job:UploadIntent, file?:File) {
    if (!file || pending.current) return;
    pending.current = true;
    setProgress('Checking file…');
    setNotice('');
    try {
      await resumeMedia(file,job,owner,value=>setProgress('Uploading ' + value + '%'));
    } catch (cause) {
      setNotice(friendlyError(cause,'Waiting for connection. Check upload status before retrying.'));
    } finally {
      setProgress('');
      pending.current=false;
      await refresh();
    }
  }
  if (!jobs.length) return null;
  return <details className="mb-3 text-sm">
    <summary className="cursor-pointer py-2">Recent uploads ({jobs.length}) · {jobs.filter(j=>j.status==='waiting').length} waiting for connection</summary>
    {notice && <p role="status">{notice}</p>}
    {progress && <p role="status">{progress}</p>}
    {jobs.map(job=><div className="py-2 wrap-anywhere" key={job.id}>
      {job.name} · {labels[job.status] ?? job.status} · {job.id}
      {job.status==='waiting' && <label className="block">Select the same file to resume
        <input type="file" disabled={!!progress} className="block max-w-full" onChange={e=>{
          void resume(job,e.target.files?.[0]); e.target.value='';
        }}/>
      </label>}
      {['waiting','missing_preview'].includes(job.status) && <button disabled={!!progress} className="min-h-11 px-3 text-blue-700" onClick={()=>void requestDelete({
        title:'Cancel upload', message:'Cancel the unfinished upload of “'+job.name+'”?',
        details:'The original on this device is preserved. An accepted job cannot be cancelled here.',
        confirmLabel:'Cancel upload',onConfirm:async()=>{
          const {error}=await supabase.rpc('cancel_media_intent',{p_id:job.id});
          if(error) throw new Error('Could not cancel. Check whether processing already started.');
          await refresh();
        }
      })}>Cancel upload</button>}
    </div>)}
  </details>;
}
