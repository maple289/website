import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { RotateCw, Play, X, CloudUpload, ChevronDown } from 'lucide-react';
import { formatBytes } from '@/lib/types';
import { useDeleteConfirmation } from '@/lib/deleteConfirmation';
import { savedUploadOffset, resumeMedia, type UploadIntent } from '@/lib/mediaUploads';
import { supabase } from '@/lib/supabase';
import { friendlyError } from '@/lib/operationErrors';

const labels: Record<string,string> = {
  waiting: 'Waiting for connection', received: 'Upload received',
  processing: 'Processing', ready: 'Ready', error: 'Processing failed',
  missing_preview: 'Cover missing. Cancel and select the files again.', rejected: 'Upload rejected',
};

function interrupted(job: UploadIntent) {
  return job.status === 'waiting' || job.status === 'missing_preview';
}

type Position = Awaited<ReturnType<typeof savedUploadOffset>> | 'unknown' | 'checking';

function ResumeControl({ job, owner, busy, resume }: {
  job: UploadIntent; owner: string; busy: boolean;
  resume: (file: File, fromStart: boolean) => Promise<void>;
}) {
  const picker = useRef<HTMLInputElement>(null);
  const [position, setPosition] = useState<Position>('checking');
  const [attempt, setAttempt] = useState(0);
  const total = Number(job.bytes);
  // The status poll replaces the job object. Only probe the TUS session when
  // the transfer identity changes or the user explicitly checks it again.
  const { id, prefix, bucket, bytes } = job;
  useEffect(() => {
    if (busy) return;
    let active = true;
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 10000);
    setPosition('checking');
    void savedUploadOffset({id,prefix,bucket,bytes},owner,controller.signal)
      .then(offset => { if (active) setPosition(offset); })
      .catch(() => { if (active) setPosition('unknown'); })
      .finally(() => window.clearTimeout(timer));
    return () => { active = false; controller.abort(); window.clearTimeout(timer); };
  }, [id, prefix, bucket, bytes, owner, attempt, busy]);

  const saved = typeof position === 'number' ? position : null;
  const fromStart = position === 'missing' || position === 'single';
  const percent = saved === null ? null : saved === total ? 100 : Math.min(99.9, Math.round(saved / total * 1000) / 10);
  return <>
    <div className="min-w-0 flex-1 basis-60">
      {saved !== null && <>
        <span>{percent}% saved · {formatBytes(saved)} of {formatBytes(total)}</span>
        <progress className="block mt-1 w-full accent-amber-600" aria-label={'Saved progress for ' + job.name} value={saved} max={total} />
      </>}
      {saved === total && <p>Upload received. Waiting for processing.</p>}
      {position === 'checking' && <span>Checking saved progress…</span>}
      {position === 'unknown' && <span>Could not verify saved progress. Check your connection.</span>}
      {position === 'missing' && <span>No saved session here. Try the original browser and profile to keep your progress.</span>}
      {position === 'single' && <span>This transfer requires the entire file.</span>}
      {saved !== null && saved < total && <p className="mt-1">Select the same file to resume.</p>}
    </div>
    {position === 'unknown' || position === 'missing' ? (
      <button type="button" className="min-h-11 px-2 inline-flex items-center gap-2" disabled={busy} onClick={()=>setAttempt(n=>n+1)}>
        <RotateCw size={16}/> Check again
      </button>
    ) : null}
    {((saved !== null && saved < total) || fromStart) && <>
      <input ref={picker} hidden type="file" disabled={busy} aria-label={'Choose original for '+job.name} onChange={e=>{
        const file = e.target.files?.[0];
        e.target.value = '';
        if (file) void resume(file,fromStart);
      }}/>
      <button type="button" className="fluent-primary inline-flex items-center gap-2 rounded-xl min-h-11 px-4 font-semibold"
        disabled={busy} onClick={()=>picker.current?.click()}>
        <Play size={16}/> {fromStart ? 'Upload from start' : 'Resume'}
      </button>
    </>}
  </>;
}

export function UploadRecovery({kind, owner}: {kind:'video'|'photo';owner:string}) {
  const { requestDelete } = useDeleteConfirmation();
  const [jobs,setJobs] = useState<UploadIntent[]>([]);
  const panelId = useId();
  const [expanded, setExpanded] = useState(false);
  const [unavailable,setUnavailable] = useState(false);
  const [progress,setProgress] = useState('');
  const [notice,setNotice] = useState('');
  const pending = useRef(false);
  const version = useRef(0);
  const last = useRef<UploadIntent[]>([]);
  const refresh = useCallback(async () => {
    const request = ++version.current;
    const { data, error } = await supabase.rpc('media_intent_status',{p_kind:kind});
    if (request !== version.current) return;
    setUnavailable(!!error || !Array.isArray(data));
    if (error || !Array.isArray(data)) return;
    const rows = data as UploadIntent[];
    const changed = rows.some(row => row.status === 'ready' && last.current.some(old => old.id === row.id && old.status !== 'ready'));
    if (rows.some(row => interrupted(row) && !last.current.some(old=>old.id===row.id && interrupted(old)))) {
      setExpanded(true);
    }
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
  async function resume(job:UploadIntent, file:File, fromStart:boolean) {
    if (!file || pending.current) return;
    pending.current = true;
    setProgress('Checking file…');
    setNotice('');
    try {
      await resumeMedia(file,job,owner,value=>setProgress('Uploading ' + value + '%'),fromStart);
    } catch (cause) {
      setNotice(friendlyError(cause,'Waiting for connection. Check upload status before retrying.'));
    } finally {
      setProgress('');
      pending.current=false;
      await refresh();
    }
  }
  const waiting = jobs.filter(interrupted);
  return <>
    {unavailable && <p role="status" className="mb-2 text-sm text-amber-800">Recent uploads unavailable.
      <button type="button" className="min-h-11 px-3 underline" onClick={()=>void refresh()}>Retry</button>
    </p>}
    {jobs.length > 0 && <>
      <button type="button" aria-expanded={expanded} aria-controls={panelId}
        onClick={() => setExpanded(open => !open)}
        className={'inline-flex min-h-11 max-w-full items-center gap-2 rounded-xl border px-3 py-2 text-sm font-semibold transition-colors ' +
          (waiting.length ? 'border-amber-400 bg-amber-50 text-amber-900 hover:bg-amber-100' :
            'border-blue-200 bg-blue-50 text-blue-700 hover:bg-blue-100')}>
        <CloudUpload size={18} className="shrink-0" aria-hidden="true"/>
        <span>Recent uploads ({jobs.length}){waiting.length > 0 &&
          <span className="block text-xs">{waiting.length} {waiting.length === 1 ? 'needs' : 'need'} attention</span>}</span>
        <ChevronDown size={16} className={expanded ? 'rotate-180' : ''} aria-hidden="true"/>
      </button>
      <div id={panelId} hidden={!expanded} className="min-w-0 basis-full max-h-[55dvh] overflow-y-auto text-sm">
      {notice && <p role="status">{notice}</p>}
      {progress && <p role="status">{progress}</p>}
      {jobs.map(job=>interrupted(job) ? (
        <div key={job.id} className="my-2 rounded-xl border border-amber-300 bg-amber-50 p-3 text-amber-950">
          <p className="font-semibold wrap-anywhere">{job.name}</p>
          <div className="mt-2 flex flex-wrap items-center gap-3">
            {job.status==='waiting'
              ? <ResumeControl job={job} owner={owner} busy={!!progress} resume={(file,start)=>resume(job,file,start)}/>
              : <span className="flex-1">{labels[job.status]}</span>}
            <button type="button" className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-amber-400 bg-white px-4"
              disabled={!!progress} onClick={()=>void requestDelete({
                title:'Cancel upload', message:'Cancel the unfinished upload of “'+job.name+'”?',
                details:'You will lose the saved upload progress. The original on this device is preserved. An accepted job cannot be cancelled here.',
                cancelLabel:'Keep upload', confirmLabel:'Cancel upload',onConfirm:async()=>{
                  const {error}=await supabase.rpc('cancel_media_intent',{p_id:job.id});
                  if(error) throw new Error('Could not cancel. Check whether processing already started.');
                  await refresh();
                }
              })}><X size={16}/> Cancel</button>
          </div>
          <p className="mt-1 text-xs wrap-anywhere">Upload ID · {job.id}</p>
        </div>
      ) : <div className="py-2 wrap-anywhere" key={job.id}>{job.name} · {labels[job.status] ?? job.status} · {job.id}</div>)}
      </div>
    </>}
  </>;
}
