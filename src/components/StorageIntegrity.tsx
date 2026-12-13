import { useCallback, useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { operationError, friendlyError } from '@/lib/operationErrors';
import { useDeleteConfirmation } from '@/lib/deleteConfirmation';
import { FileWorkHistory } from './FileWorkHistory';

type Settings = { scheduled:boolean; interval_days:number; scan_hour:number; zone:string; grace_days:number; recover:boolean;
  notify:boolean; auto_clean:boolean; cleanup_enabled:boolean; allow_auto:boolean; heartbeat?:string };
type Finding = {id:string; category:string; location:string; bytes:number; eligible:boolean; first_seen:string; removed_at?:string; evidence:Record<string,unknown>};
type Report = { id:string; at:string; seconds:number; totals:Record<string,number> };
type Dashboard = {recoverable:string[]; service:Settings; online:boolean; active?:string; scans:Report[]; deletions:number; moves:number; copies:number; recovered:number};

async function consoleRequest<T>(action:string, params:object={}):Promise<T> {
  const {data,error}=await supabase.rpc('integrity_console',{p_action:action,p_params:params});
  if(error)throw new Error(operationError(error,'unavailable').message);
  return data;
}
const bytes=(n:number)=>n<1024?n+' B':n<1048576?(n/1024).toFixed(1)+' KB':(n/1048576).toFixed(2)+' MB';
const button='fluent-button fluent-secondary';

export function StorageIntegrity() {
  const {requestDelete}=useDeleteConfirmation();
  const [dashboard,setDashboard]=useState<Dashboard>();
  const [draft,setDraft]=useState<Settings>();
  const [error,setError]=useState('');
  const [notice,setNotice]=useState('');
  const [busy,setBusy]=useState(false);
  const [report,setReport]=useState('');
  const [offset,setOffset]=useState(0);
  const [selected,setSelected]=useState<Record<string,number>>({});
  const [all,setAll]=useState(false);
  const [rows,setRows]=useState<Finding[]>([]);
  const load=useCallback(async()=>{
    try {setDashboard(await consoleRequest<Dashboard>('status'));}
    catch(e){setError(friendlyError(e));}
  },[]);
  useEffect(()=>{
    void load();
    const timer=setInterval(()=>{if(!document.hidden)void load();},10000);
    return ()=>clearInterval(timer);
  },[load]);
  const current=dashboard?.scans.find(s=>s.id===report)??dashboard?.scans[0];
  const scan=current?.id;
  useEffect(()=>{setSelected({});setAll(false);},[scan,report,dashboard?.recovered,dashboard?.active]);
  useEffect(()=>{
    let active=true;
    setRows([]);
    if(scan && report)void consoleRequest<Finding[]>('report',{scan,offset})
      .then(list=>{if(active)setRows(list);}).catch(e=>{if(active)setError(friendlyError(e));});
    return ()=>{active=false;};
  },[scan,offset,report,dashboard?.recovered,dashboard?.active]);
  async function run(action:()=>Promise<void>){
    setBusy(true);setNotice('');setError('');
    try {await action();await load();}catch(e){setError(friendlyError(e));}finally{setBusy(false);}
  }
  async function exportReport(){
    if(!scan)return;
    const parts:BlobPart[]=[JSON.stringify(current)+'\n'];
    for(let page=0;;page+=50){
      const list=await consoleRequest<Finding[]>('report',{scan,offset:page});
      for(const row of list)parts.push(JSON.stringify(row)+'\n');
      if(list.length<50)break;
    }
    const link=document.createElement('a');
    link.href=URL.createObjectURL(new Blob(parts,{type:'application/x-ndjson'}));
    link.download='integrity-'+scan+'.ndjson';link.click();
    setTimeout(()=>URL.revokeObjectURL(link.href),1000);
  }
  if(!dashboard)return <p role="status">{error||'Loading storage integrity…'}</p>;
  const {service,online,active}=dashboard;
  const t=current?.totals;
  const count=all?t?.eligible??0:Object.keys(selected).length;
  const estimate=all?t?.estimate??0:Object.values(selected).reduce((a,b)=>a+b,0);
  const canClean=online && !active && service.cleanup_enabled && dashboard.scans[0]?.id===scan;
  const clean=()=>{
    const id=crypto.randomUUID();
    void requestDelete({
      title:'Clean Verified Files',
      message:'Permanently remove '+count+' verified orphaned upload receipts? Approximately '+bytes(estimate)+' of file data may be recovered.',
      details:'Only verified receipts for previous permanent deletions are included. Changed items will be skipped. This cannot be undone.',
      confirmLabel:'Clean verified receipts',
      onConfirm:async()=>{
        const {error}=await supabase.rpc('cleanup_verified_receipts',{p_params:{id,scan,ids:Object.keys(selected),all,count,bytes:estimate}});
        if(error)throw new Error(operationError(error,'checking').message);
        setAll(false);setSelected({});setNotice('Cleanup submitted. Check Operation history for results.');await load();
      }
    });
  };
  const measures:Record<string,string|number>={
    'Incomplete permanent deletions':dashboard.deletions,'Incomplete copies':dashboard.copies,'Incomplete moves and restores':dashboard.moves,
    'Recovered disk space':bytes(dashboard.recovered),
    ...(t?{'Verified files':t.verified,'Storage objects scanned':t.scanned,'Orphaned physical files':t.orphans,
      'Missing physical files':t.missing,'Abandoned upload indicators':t.abandoned,'Protected objects':t.protected+t.extraProtected,
      'Requires review':t.review,'Eligible at scan':t.eligible,'Estimated recovery':bytes(t.estimate),
      'Logical files including Trash':bytes(t.logical),'Storage catalog':bytes(t.catalog),'Physical file sizes':bytes(t.physical),
      'Staging and expired uploads':bytes(t.temporary)}:{}),
  };
  return <section className="min-w-0 space-y-4 text-sm">
    <h2 className="text-xl font-semibold">Storage Integrity</h2>
    <p role="status">Worker {online?'online':'unavailable'} · {active||(!t?'No completed scan':t.review||t.eligible?'Review findings':'No outstanding scan findings')}</p>
    {dashboard.scans[0] && <p>Last successful scan {new Date(dashboard.scans[0].at).toLocaleString()} · {dashboard.scans[0].seconds}s</p>}
    {error && <p role="alert" className="text-rose-700">{error}</p>}{notice && <p role="status">{notice}</p>}
    <div className="flex flex-wrap gap-2">
      <button className={button} disabled={busy||!online||!!active} onClick={()=>void run(async()=>{await consoleRequest('scan');setNotice('Read-only scan queued.');})}>Scan Storage</button>
      <button className={button} disabled={!scan} onClick={()=>{setReport(scan!);setOffset(0);}}>Review Results</button>
      <button className={button} disabled={busy||!online||!dashboard.recoverable.length} onClick={()=>void requestDelete({
        title:'Recover incomplete operations?',message:'Resume '+dashboard.recoverable.length+' authorized operations, including interrupted transfers and permanent deletions, including remaining folder contents? Completed steps will be preserved. Items requiring review are excluded.',
        confirmLabel:'Recover',onConfirm:async()=>{const count=await consoleRequest<number>('recover',{ids:dashboard.recoverable});setNotice(count+(count===1?' operation queued.':' operations queued.'));await load();}
      })}>Recover Incomplete Operations</button>
      <button className={button} disabled={!scan||busy} onClick={()=>void run(exportReport)}>Export Report</button>
      <button className={button} onClick={()=>setDraft(draft??service)}>Settings</button>
    </div>
    {draft && <form className="space-y-3 rounded-xl border p-4" onSubmit={event=>{
      event.preventDefault();void run(async()=>{await consoleRequest('settings',draft);setDraft(undefined);setNotice('Settings saved.');});
    }}>
      <p>Schedule in {draft.zone}. Scans run independently of this page.</p>
      {([['scheduled','Enable scheduled scans'],['recover','Recover authorized interruptions automatically'],['notify','Show administrator alerts']] as const).map(([key,label])=>
        <label key={key} className="block"><input type="checkbox" checked={draft[key]} onChange={e=>setDraft({...draft,[key]:e.target.checked})}/> {label}</label>)}
      {([['interval_days','Scan every (days)',1,90],['scan_hour','Hour (24-hour clock)',0,23],['grace_days','Grace period (days)',1,365]] as const).map(([key,label,min,max])=>
        <label key={key} className="block">{label} <input required className="w-20 rounded border p-1" type="number" min={min} max={max} value={draft[key]} onChange={e=>setDraft({...draft,[key]:Number(e.target.value)})}/></label>)}
      {service.allow_auto ? <button type="button" className={button} onClick={()=>void requestDelete({
        title:'Automatic verified receipt cleanup',message:service.auto_clean?'Disable automatic cleanup for future scans?':'Automatically and permanently remove all verified orphaned upload receipts after future scans? Each receipt must pass repeated checks. This cannot be undone.',
        confirmLabel:service.auto_clean?'Disable':'Enable automatic cleanup',onConfirm:async()=>{
          const {error}=await supabase.rpc('configure_receipt_automation',{p_enabled:!service.auto_clean});
          if(error)throw new Error(operationError(error,'unavailable').message);
          await load();
        }
      })}>{service.auto_clean?'Disable automatic cleanup':'Enable automatic cleanup'}</button> : <p>Automatic receipt cleanup disabled on server.</p>}
      <button className={button} disabled={busy}>Save settings</button>
    </form>}
    {report && <label>Scan history <select className="max-w-full rounded border p-2" value={scan} onChange={e=>{setReport(e.target.value);setOffset(0);}}>
      {dashboard.scans.map(s=><option key={s.id} value={s.id}>{new Date(s.at).toLocaleString()} · {s.seconds}s</option>)}
    </select></label>}
    <dl className="grid grid-cols-2 gap-2 lg:grid-cols-3">{Object.entries(measures).map(([name,value])=>
      <div key={name} className="rounded-xl border p-3"><dt>{name}</dt><dd className="font-semibold">{value}</dd></div>)}</dl>
    {report && <section className="space-y-3 rounded-xl border p-3">
      <h3 className="font-semibold">Review Results</h3>
      {canClean ? <div className="flex flex-wrap items-center gap-3">
        <label><input type="checkbox" checked={all} disabled={!t?.eligible} onChange={event=>{setAll(event.target.checked);setSelected({});}}/> Select all verified candidates</label>
        <span>{count} selected · {bytes(estimate)}</span>
        <button className={button} disabled={!count} onClick={clean}>Clean Verified Files</button>
      </div> : <p>Cleanup requires the latest scan, an idle worker and server approval.</p>}
      {!rows.length && <p>No findings on this page.</p>}
      {rows.map(row=><details key={row.id} className="break-all">
        <summary>{row.category} · {bytes(row.bytes)} · {row.removed_at?'Removed':row.eligible?'Verified candidate':'Retained'}</summary>
        {canClean && row.eligible && <label><input type="checkbox" disabled={all} checked={all || row.id in selected}
          onChange={e=>{const next={...selected};if(e.target.checked)next[row.id]=row.bytes;else delete next[row.id];setSelected(next);}}/> Select receipt</label>}
        <p>{row.location}</p><p>First observed {new Date(row.first_seen).toLocaleString()}</p>
        <pre className="whitespace-pre-wrap text-xs">{JSON.stringify(row.evidence,null,2)}</pre>
      </details>)}
      <button className={button} disabled={!offset} onClick={()=>setOffset(offset-50)}>Previous results</button>
      <button className={button} disabled={rows.length<50} onClick={()=>setOffset(offset+50)}>Next results</button>
    </section>}
    <FileWorkHistory admin/>
  </section>;
}
