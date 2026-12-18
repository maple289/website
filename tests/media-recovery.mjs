import { chromium } from 'playwright';
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';

const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL || 'chromium'});
const context=await browser.newContext();
const base=process.env.TEST_BASE_URL;
assert.match(base,/^http:\/\/127[.]0[.]0[.]1:\d+$/);
const owner='11111111-1111-4111-8111-111111111111';
const chunk=6*1024*1024;
const bytes=Buffer.alloc(chunk+65536);
readFileSync('tests/fixtures/media-valid.mp4').copy(bytes);
const headers={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'*',
  'Access-Control-Expose-Headers':'Upload-Length,Upload-Offset,Location,Tus-Resumable',
  'Tus-Resumable':'1.0.0','Upload-Length':String(bytes.length)};
let job, posts=0, heads=0, patches=0, releases=0, position=0;
let first, last;
const paused=new Promise(resolve=>{first=resolve;});
const complete=new Promise(resolve=>{last=resolve;});
await context.route('https://fonts.googleapis.com/**',r=>r.abort());
await context.route(/^https:\/\/upload-test(?:[.]storage)?[.]supabase[.]co\//, async route=>{
  const request=route.request(),path=new URL(request.url()).pathname;
  if(path.endsWith('/prepare_media_upload')){
    assert.equal(job,undefined);
    const {p_id:id,p_options:opts}=request.postDataJSON();
    job={id,...opts,name:opts.file_name,kind:'video',bucket:'media-staging',prefix:owner+'/'+id,status:'waiting'};
    return route.fulfill({json:job});
  }
  if(path.endsWith('/media_intent_status'))return route.fulfill({json:job?[job]:[]});
  if(!path.includes('/upload/resumable'))return route.fulfill({json:[]});
  if(request.method()==='POST'){
    posts++;
    const location=request.url()+'/'+Buffer.from(job.bucket+'/'+job.prefix+'/source/'+crypto.randomUUID()).toString('base64url');
    position=request.postDataBuffer().length;
    return route.fulfill({status:201,headers:{...headers,Location:location,'Upload-Offset':String(position)}});
  }
  if(request.method()==='HEAD'){
    heads++;
    return route.fulfill({status:200,headers:{...headers,'Upload-Offset':String(position)}});
  }
  assert.equal(request.method(),'PATCH');
  patches++;
  assert.equal(Number(request.headers()['upload-offset']),chunk);
  if(patches===1){ first(); return; } // No acknowledgement. Close the first tab.
  position+=request.postDataBuffer().length;
  if(position===bytes.length){job.status='received';releases++;}
  last(); // lose the response immediately after the last byte
});
const pageForUpload=async()=>{
  const page=await context.newPage();
  await page.goto(base+'/tests/media-upload.html?kind=video&recovery');
  await page.getByText('Open Upload').waitFor();
  return page;
};
async function until(signal,step){
  let timer;
  try { await Promise.race([signal,new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error(step+' timed out: '+[posts,heads,patches,position])),20000);})]); }
  finally{clearTimeout(timer);}
}
try{
  let page=await pageForUpload();
  await page.evaluate(async owner=>{
    const {uploadVideo}=await import('/src/lib/mediaUploads.ts');
    const input=document.createElement('input');
    input.type='file';
    input.onchange=()=>void uploadVideo({user:{id:owner},file:input.files[0],fileName:'test',visibility:'private',onProgress:()=>{}});
    document.body.append(input);
  },owner);
  const file={name:'test.mp4',mimeType:'video/mp4',buffer:bytes};
  await page.locator('input[type=file]').last().setInputFiles(file);
  await until(paused,'Initial PATCH');
  await page.close();
  assert.equal(position,chunk);
  assert.equal(releases,0);
  page=await pageForUpload();
  await page.locator('summary').click();
  const picker=page.locator('details input[type=file]');
  const wrong=Buffer.from(bytes);wrong[chunk+1]++;
  await picker.setInputFiles({...file,buffer:wrong});
  await page.getByText('Choose the same original file to resume.').waitFor();
  assert.equal(heads,0);
  await picker.setInputFiles(file);
  await until(complete,'Resume');
  await page.close();
  assert.equal(heads,1);assert.equal(posts,1);assert.equal(releases,1);
  job.status='ready';
  page=await pageForUpload();
  await page.locator('summary').click();
  await page.getByText('test · Ready · '+job.id).waitFor();
  console.log('PASS real TUS client, two closed tabs, wrong file rejected, confirmed HEAD offset, lost final ACK, same upload ID');
} finally {await browser.close();}
