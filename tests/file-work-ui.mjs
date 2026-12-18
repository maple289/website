import assert from 'node:assert/strict';
import {chromium,firefox,webkit} from 'playwright';
const url=process.env.TEST_BASE_URL;
assert.match(url,/^http:\/\/127\.0\.0\.1:\d+$/);
const engine=process.env.BROWSER_ENGINE||'chromium';
const browser=await {chromium,firefox,webkit}[engine].launch(engine==='chromium'?{channel:process.env.BROWSER_CHANNEL||'msedge'}:{});
try {
 for(const width of [1440,390]){
  const page=await browser.newPage({viewport:{width,height:850}});
  page.setDefaultTimeout(30000);
  page.setDefaultNavigationTimeout(60000);
  await page.route('https://fonts.googleapis.com/**',route=>route.abort());
  const calls=[],errors=[];
  page.on('pageerror',err=>errors.push(err.message));
  const status={recoverable:[1],online:true,service:{scheduled:true,notify:true,grace_days:7,interval_days:1,scan_hour:3,zone:'UTC',cleanup_enabled:true},
    scans:[{id:'scan',at:new Date().toISOString(),seconds:15,totals:{verified:5,scanned:7,review:1,eligible:1,estimate:42,temporary:0,logical:8,catalog:8,physical:50,protected:1,extraProtected:0}}],copies:0,moves:0,deletions:0,recovered:0};
  await page.route('https://upload-test.supabase.co/**',route=>{
    const path=new URL(route.request().url()).pathname;
    if(path.endsWith('is_admin'))return route.fulfill({json:true});
    if(path.endsWith('cleanup_verified_receipts')){calls.push('cleanup');return route.fulfill({json:'job'});}
    if(path.endsWith('integrity_console')){
      const {p_action:action}=route.request().postDataJSON();calls.push(action);
      return route.fulfill({json:action==='status'?status:action==='report'?[{id:'candidate',location:'users/test',bytes:42,category:'orphan',eligible:true}]:1});
    }
    return route.fulfill({json:[]});
  });
  const button=name=>page.getByRole('button',{name,exact:true});
  await page.goto(url+'/tests/video-bitrate-settings.html');
  if(width<1024)await button('Open admin navigation').click();
  await button('Storage Integrity').click();
  await button('Scan Storage').click();
  await page.getByText('Read-only scan queued.').waitFor();
  await button('Review Results').click();
  await page.getByText(/Verified candidate/).waitFor();
  await button('Recover Incomplete Operations').click();
  const dialog=page.getByRole('alertdialog');
  await dialog.waitFor();await page.keyboard.press('Escape');await page.mouse.click(2,2);
  assert.equal(calls.includes('recover'),false);
  await dialog.getByText('Recover',{exact:true}).click();
  await page.getByText('1 operation queued.').waitFor();
  await page.getByLabel('Select all verified candidates').check();
  await button('Clean Verified Files').click();
  await dialog.waitFor();
  assert.ok((await dialog.innerText()).includes('42 B'));
  await dialog.getByText('Cancel',{exact:true}).click();
  assert.ok(!calls.includes('cleanup'));
  await button('Clean Verified Files').click();
  await dialog.getByText('Clean verified receipts',{exact:true}).click();
  await page.getByText(/Cleanup submitted/).waitFor();
  assert.equal(calls.filter(a=>a==='cleanup').length,1);
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  assert.deepEqual(errors,[]);
  console.log('PASS admin integrity dashboard, scan, report and confirmation at '+width);
  await page.close();

  // Lose the acceptance response, then actually close the tab. The simulated
  // server owns the receipt across pages and must see only one submission.
  const context=await browser.newContext({viewport:{width,height:850}});
  let work,submissions=0;
  const now=new Date().toISOString();
  await context.route('https://upload-test.supabase.co/**',async route=>{
    const request=route.request(),path=new URL(request.url()).pathname;
    if(path.endsWith('operation_batch_status'))return route.fulfill({json:[work,{...work,id:'second'}]});
    if(path.endsWith('submit_operation_batch')){
      const args=request.postDataJSON();assert.equal(args.p_items.length,2);
      assert.ok(args.p_items.every(item=>item.permanent));
      submissions++; work={batch:args.p_id,id:"first",source:'temporary.txt',kind:'delete',created:now,total:1,done:0,bytes:12,state:'queued',retries:0};
      return route.abort();
    }
    if(path.endsWith('file_work_history'))return route.fulfill({json:work?[work,{...work,id:'second',source:'another.txt'}]:[]});
    if(path.endsWith('file_manager_objects'))return route.fulfill({json:work?[]:['temporary.txt','another.txt'].map(name=>({id:name,name,updated_at:now,created_at:now,metadata:{size:12}}))});
    if(path.endsWith('file_manager_storage_bytes'))return route.fulfill({json:work?0:12});
    return route.fulfill({json:[]});
  });
  const filePage=await context.newPage();
  filePage.setDefaultTimeout(30000);
  await context.route('https://fonts.googleapis.com/**',route=>route.abort());
  await filePage.goto(url+'/tests/file-integrity.html');
  await filePage.locator('.fm-card').nth(1).waitFor();
  for (const card of await filePage.locator('.fm-card').all()) await card.getByRole('button',{name:'Select',exact:true}).click();
  await filePage.keyboard.press('Shift+Delete');
  await filePage.getByRole('alertdialog').getByText('Delete forever',{exact:true}).click();
  for(let n=0; n<50 && !work; n++) await filePage.waitForTimeout(100);
  assert.ok(work?.batch);
  await filePage.close();
  Object.assign(work,{state:'completed',done:1,finished:now});
  const returned=await context.newPage();
  await returned.goto(url+'/tests/file-integrity.html');
  await returned.getByRole('button',{name:'Operations',exact:true}).click();
  await returned.getByText('delete · completed',{exact:true}).nth(1).waitFor({timeout:7000});
  assert.equal(await returned.getByText('Batch '+work.batch).count(),2);
  assert.equal(submissions,1);
  await context.close();
  console.log('PASS lost submission response, tab close and completed history at '+width);

  const files=await browser.newPage({viewport:{width,height:850}});
  const remaining=new Set(['Archive','a.txt','b.txt']);
  const requests=[];
  let job, listings=0, failSecond=true, polls=0;
  let releaseTrash;
  const waiting=new Promise(resolve=>{ releaseTrash=resolve; });
  let finishFolder;
  const folderPending=new Promise(resolve=>{ finishFolder=resolve; });
  await files.route('https://fonts.googleapis.com/**',route=>route.abort());
  await files.route('https://upload-test.supabase.co/**',async route=>{
    const request=route.request(),path=new URL(request.url()).pathname;
    if(path.endsWith('file_manager_objects')){
      listings++;
      return route.fulfill({json:[...remaining].map(name=>({name,id:name==='Archive'?null:name,updated_at:now,created_at:now,metadata:{size:12}}))});
    }
    if(path.endsWith('file_manager_storage_bytes'))return route.fulfill({json:36});
    if(path.endsWith('submit_operation_batch')){
      const args=request.postDataJSON();
      assert.equal(args.p_items.length,2);
      assert.equal(args.p_action,'remove');
      requests.push(args);
      remaining.delete(args.p_items[0].path.split('/').pop());
      return route.abort();
    }
    if(path.endsWith('operation_batch_status')){
      assert.equal(request.postDataJSON().p_id,requests[1].p_id);
      const state=failSecond ? (++polls===1?'running':'failed'):'completed';
      if (state==='failed') await waiting;
      return route.fulfill({json:[{id:'1',state:'completed'},{id:'2',state}]});
    }
    if(path.endsWith('file_work_control')){
      assert.equal(request.postDataJSON().p_id,'2');
      failSecond=false;
      remaining.clear();
      return route.fulfill({json:null});
    }
    if(path.endsWith('submit_file_removal')){
      const args=request.postDataJSON(),name=args.p_path.split('/').pop();
      requests.push(args);
      if(args.p_permanent){
        assert.equal(name,'Archive');
        job={id:args.p_id,source:name,kind:'delete',folder:true,created:now,total:200,done:0,bytes:12,state:'queued',retries:0};
        return route.fulfill({json:{id:job.id,state:'queued'}});
      }
      if(name==='Archive')await folderPending;
      remaining.delete(name);
      return route.fulfill({json:{id:args.p_id,state:'completed'}});
    }
    if(path.endsWith('file_work_history'))return route.fulfill({json:job?[job]:[]});
    return route.fulfill({json:[]});
  });
  await files.goto(url+'/tests/file-integrity.html');
  const cards=files.locator('.fm-card');
  const modal=files.getByRole('alertdialog');
  const bar=modal.getByRole('progressbar');
  await cards.filter({hasText:'Archive'}).getByRole('button',{name:'Select',exact:true}).click();
  await files.keyboard.press('Shift+Delete');
  await modal.waitFor();
  assert.equal(await bar.count(),0);
  assert.equal(requests.length,0);
  await modal.getByText('Delete forever',{exact:true}).click();
  await modal.getByText('Waiting for the server…').waitFor();
  const before=listings;
  Object.assign(job,{state:'running',done:50});
  await modal.getByText('50 of 200 files and previews cleared').waitFor();
  assert.equal(await bar.getAttribute('aria-valuenow'),'25');
  await files.keyboard.press('Escape');
  await files.mouse.click(2,2);
  assert.ok(await modal.getByRole('button',{name:'Cancel'}).isDisabled());
  assert.ok(await modal.getByRole('button',{name:'Deleting…'}).isDisabled());
  assert.ok(await modal.evaluate(el=>el.scrollWidth<=el.clientWidth));
  if(process.env.CAPTURE_PROGRESS)await files.screenshot({path:'.runtime/delete-'+width+'.png'});
  Object.assign(job,{done:150});
  await modal.getByText('75%',{exact:true}).waitFor();
  assert.equal(await cards.count(),3);
  assert.equal(listings,before);
  assert.equal(requests.length,1);
  remaining.delete('Archive');
  Object.assign(job,{state:'completed',done:200,finished:now});
  await modal.waitFor({state:'hidden'});
  assert.equal(await cards.count(),2);
  for(const card of await cards.all())await card.getByRole('button',{name:'Select',exact:true}).click();
  await files.keyboard.press('Delete');
  const move=modal.getByRole('button',{name:'Move to Trash',exact:true});
  await move.click();
  await modal.getByText('1 of 2 files completed').waitFor();
  assert.equal(await bar.getAttribute('aria-valuenow'),'50');
  releaseTrash();
  await modal.getByRole('alert').waitFor();
  assert.equal(await bar.count(),0);
  assert.equal(await cards.count(),1);
  await move.click();
  await modal.waitFor({state:'hidden'});
  assert.equal(requests.length,2);
  assert.equal(await cards.count(),0);
  remaining.add('Archive');
  await files.reload();
  await cards.getByRole('button',{name:'Select',exact:true}).click();
  await files.keyboard.press('Delete');
  await move.click();
  await modal.getByText(/0:0[1-9] elapsed/).waitFor();
  assert.equal(await bar.getAttribute('aria-valuenow'),null);
  assert.equal(await bar.getAttribute('value'),null);
  assert.equal(await cards.count(),1);
  finishFolder();
  await modal.waitFor({state:'hidden'});
  assert.equal(await cards.count(),0);
  await files.close();
  console.log('PASS deletion progress, stable listing, partial Trash failure and retry at '+width);
 }
}finally{await browser.close();}
