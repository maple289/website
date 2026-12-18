import { useEffect, useState } from 'react';
import { historyPage, workControl, type Work } from '@/lib/fileWork';
import { useDeleteConfirmation } from '@/lib/deleteConfirmation';
import { friendlyError, operationError } from '@/lib/operationErrors';

export function FileWorkHistory({admin=false,refresh}:{admin?:boolean;refresh?:()=>void}) {
  const { requestDelete }=useDeleteConfirmation();
  const [items,setItems]=useState<Work[]>([]);
  const [open,setOpen]=useState(admin);
  const [offset,setOffset]=useState(0);
  const [error,setError]=useState('');
  const [details,setDetails]=useState<Work>();
  useEffect(()=>{
    let active=true, pending=false, previous='';
    const load=async()=>{
      if(pending)return;
      pending=true;
      try {
        const rows=await historyPage(admin,offset);
        if(!active)return;
        const version=rows.map(r=>r.id+r.state+r.done).join();
        if(previous && previous!==version)refresh?.();
        previous=version;
        setItems(rows);setError('');
      } catch(e){if(active)setError(friendlyError(e));}
      finally{pending=false;}
    };
    const checking=()=>{setOpen(true);setError('Connection interrupted. Checking the operation status.');};
    void load();
    const timer=setInterval(()=>{if(!document.hidden)void load();},open?5000:15000);
    window.addEventListener('file-work-changed',load);
    window.addEventListener('file-work-checking',checking);
    return ()=>{active=false;clearInterval(timer);window.removeEventListener('file-work-changed',load);window.removeEventListener('file-work-checking',checking);};
  },[admin,offset,open,refresh]);
  return <section className="mb-4 rounded-xl border border-slate-200 bg-white p-3 text-sm">
    <button className="font-semibold text-blue-700" aria-expanded={open} onClick={()=>setOpen(!open)}>{admin?'Operation history':'Operations'} {items.some(item=>!item.finished)?'· Work pending':''}</button>
    {error && <p role="alert">{error}</p>}
    {open && <>
      {!items.length && <p className="py-2 text-slate-500">No operations on this page.</p>}
      {items.map(item=><div className="my-2 border-t pt-2 wrap-anywhere" key={item.id}>
        <strong className="capitalize">{item.kind} · {item.state}</strong> {item.source} {item.destination && ' → '+item.destination}
        {item.batch && <div>Batch {item.batch}</div>}
        <div>{item.done}/{item.total} items · {(item.bytes/1048576).toFixed(2)} MB · {new Date(item.created).toLocaleString()} · {Math.max(0,item.attempts-1)} retries {item.finished && '· '+Math.ceil((Date.parse(item.finished)-Date.parse(item.created))/1000)+'s'}</div>
        {item.cleanup && <p>{item.cleanup.recovered} bytes reclaimed · {item.cleanup.skipped??0} skipped</p>}
        {item.code && <p>{operationError({code:item.code==='interrupted'?'pending':item.code},'review',item.reference).message}</p>}
        {item.code && !admin && navigator.clipboard && <button className="mr-3 text-blue-700" onClick={()=>void navigator.clipboard.writeText(item.reference).catch(()=>setError('Select and copy the reference manually.'))}>Copy reference</button>}
        {admin ? <button className="text-blue-700" onClick={()=>void historyPage(true,0,item.id).then(([row])=>setDetails(row)).catch(e=>setError(friendlyError(e)))}>Diagnostics {item.reference}</button> : <>
          {['interrupted','failed','partial','review'].includes(item.state) && <button className="mr-3 text-blue-700" onClick={()=>void requestDelete({
            title:'Retry '+item.kind+'?', message:'Continue the saved '+item.kind+' for “'+item.source+'” ('+item.total+' items)? Completed steps will be kept.'+(item.kind.startsWith('delete_')?' The original media will be deleted permanently. This cannot be undone.':item.kind==='delete'?' The remaining items will be permanently deleted, including all folder contents. This cannot be undone.':''),
            confirmLabel:'Retry',onConfirm:()=>workControl(item.id,'retry')})}>Retry</button>}
          {!item.finished && ['copy','move','restore'].includes(item.kind) && item.state!=='cancelling' && <button className="text-rose-700" onClick={()=>void requestDelete({
            title:'Cancel remaining steps?', message:'Stop '+item.kind+' for “'+item.source+'”? Completed files will remain in place. Check both locations.',confirmLabel:'Cancel remaining',onConfirm:()=>workControl(item.id,'cancel')})}>Cancel remaining</button>}
        </>}
        {admin && details?.id===item.id && <pre className="overflow-auto text-xs">{JSON.stringify(details.events,null,2)}</pre>}
      </div>)}
      <button disabled={!offset} onClick={()=>setOffset(offset-50)}>Previous</button>
      <button className="ml-4" disabled={items.length<50} onClick={()=>setOffset(offset+50)}>Next</button>
    </>}
  </section>;
}
