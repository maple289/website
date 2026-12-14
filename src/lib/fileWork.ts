import { useEffect } from 'react';
import { supabase } from './supabase';
import { operationError, type OperationState } from './operationErrors';

export const serverFileWork = import.meta.env.VITE_FILE_OPERATIONS === 'true';
export type Work = {id:string; kind:string; folder?:boolean; state:OperationState; source?:string; destination?:string; total:number; done:number; bytes:number;
  cleanup?:{recovered:number;skipped?:number}; reference:string; created:string; finished?:string; attempts:number; retries:number; code?:string; events?:{state:string; at:string; code?:string; http_status?:number}[]};

export async function historyPage(admin=false, offset=0, id?:string): Promise<Work[]> {
  const {data,error}=await supabase.rpc('file_work_history',{p_admin:admin,p_offset:offset,p_id:id??null});
  if(error) throw new Error(operationError(error,'unavailable').message);
  return data ?? [];
}

export async function workControl(id:string,action:'retry'|'cancel') {
  const {error}=await supabase.rpc('file_work_control',{p_id:id,p_action:action});
  if(error) throw new Error(operationError(error,'checking').message);
  window.dispatchEvent(new Event('file-work-changed'));
}

// Reconcile the same id after a lost response. Waiting here is only for UI
// sequencing (notably Replace). Neither checkpoints nor retries depend on it.
export async function runFileWork(id:string, operation:string, args:Record<string,unknown>, onStatus?:(work:Work | undefined)=>void) {
  let result;
  try { result=await supabase.rpc(operation,{...args,p_id:id}); } catch { /* Check the durable receipt. */ }
  if(result?.error?.code==='57014') throw result.error;
  if(result?.error?.code) throw new Error(operationError(result.error,'unavailable').message);
  window.dispatchEvent(new Event('file-work-changed'));
  if(result?.data?.state==='completed') return;
  for(let i=0;i<180;i++){
    let work;
    try { [work]=await historyPage(false,0,id); } catch { /* A lost status response is not a lost operation. */ }
    if(work?.state==='completed') return;
    if(work && ['review','failed','partial','cancelled'].includes(work.state)){
      throw new Error(operationError({code:work.code==='interrupted'?'pending':work.code},'review',work.reference).message);
    }
    onStatus?.(work);
    if(!work && i>=2) throw new Error(operationError(result?.error,'checking').message);
    if (!i && !result?.data) window.dispatchEvent(new Event('file-work-checking'));
    await new Promise(resolve=>window.setTimeout(resolve,Math.min(4000,750+i*250)));
  }
  throw new Error('This request is still pending. Check Operations before trying again.');
}

// Refresh the existing analytics queries only when the server history changes.
export function useFileStatisticsRefresh(refresh:(fn:(n:number)=>number)=>void,admin=false) {
  useEffect(()=>{
    if(!serverFileWork)return;
    let active=true, previous:string|undefined, loading=false;
    const tick=async()=>{
      if(document.hidden||loading)return;
      loading=true;
      try {
        const rows=await historyPage(admin);
        const version=rows.map(row=>row.id+row.state+row.done).join();
        if(active&&previous!==undefined&&previous!==version)refresh(n=>n+1);
        previous=version;
      } catch { /* Leave the last valid accounting snapshot visible. */ }
      finally{loading=false;}
    };
    void tick();
    const timer=setInterval(tick,15000);
    return ()=>{active=false;clearInterval(timer);};
  },[admin,refresh]);
}
