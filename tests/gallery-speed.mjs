// Build with VITE_SUPABASE_URL=http://127.0.0.1:5398 and a dummy key.
// node tests/gallery-speed.mjs .runtime/perf-before 5
import { createServer } from 'node:http';
import { readFile, readdir } from 'node:fs/promises';
import { gzipSync } from 'node:zlib';
import { chromium } from 'playwright';
import assert from 'node:assert/strict';

const root = process.argv[2];
const origin = 'http://127.0.0.1:5398';
const rows = Array.from({ length: 1050 }, (_, i) => ({
  id: '10000000-0000-4000-8000-' + String(i).padStart(12, '0'),
  owner_id: '00000000-0000-4000-8000-000000000001', visibility: 'public',
  file_name: 'Movie ' + i, file_size: 15372, created_at: new Date(1735689600000-i*1000).toISOString(),
  processing_status: 'ready', duration_seconds: 2, storage_path: 'test/' + i, preview_path: null,
}));
const film = await readFile('tests/fixtures/video-frame-edges.mp4');

const server = createServer(async (req, res) => {
  const path = new URL(req.url, origin).pathname;
  res.setHeader('Cache-Control', 'no-store');
  if (path === '/film.mp4') {
    res.writeHead(200, {'Content-Type':'video/mp4', 'Content-Length': film.length});
    return res.end(film);
  }
  if (path.startsWith('/rest/') || path.startsWith('/functions/')) {
    const payload = path.endsWith('/videos') ? rows : path.endsWith('/gallery_page') ? rows.slice(0,31)
      : path.endsWith('/serve-media') ? { url: origin + '/film.mp4' } : [];
    res.writeHead(200, {'Content-Type':'application/json','Content-Encoding':'gzip'});
    return res.end(gzipSync(JSON.stringify(payload)));
  }
  try {
    if (path !== '/' && !/^\/(assets|icons)\/[\w.-]+$/.test(path)) throw Error();
    const data = await readFile(root + (path==='/' ? '/index.html' : path));
    if (path === '/') assert.ok(data.includes('/assets/'));
    if (path.endsWith('.js')) {
      if (data.includes('supabase.co') && data.includes('fixture-anon')) assert.ok(data.includes(origin));

    }
    if(path.startsWith('/assets/')) res.setHeader('Cache-Control','public,max-age=31536000,immutable');
    res.writeHead(200, {'Content-Type':path==='/'?'text/html':path.endsWith('.js')?'application/javascript':'text/css','Content-Encoding':'gzip'});
    res.end(gzipSync(data));
  } catch { res.writeHead(404);res.end(); }
});
await new Promise(resolve => server.listen(5398,'127.0.0.1',resolve));
const browser = await chromium.launch({args:['--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1']});
try {
  for(let i=0;i<Number(process.argv[3]||5);i++){
    const context = await browser.newContext({serviceWorkers:'block'});
    for(const cache of ['cold','warm']){
      const page = await context.newPage();
      page.on('pageerror', e=>console.error(e.message));
      const cdp = await context.newCDPSession(page);
      await cdp.send('Network.enable');
      await cdp.send('Network.emulateNetworkConditions',{offline:false,latency:120,downloadThroughput:200000,uploadThroughput:100000});
      await page.addInitScript(()=>{
        new MutationObserver((_,observer)=>{
          if(document.querySelectorAll('.mg-video-thumbnail').length>=3){
            observer.disconnect();
            requestAnimationFrame(()=> requestAnimationFrame(()=>{window.row = performance.now();}));
          }
        }).observe(document,{subtree:true,childList:true});
        addEventListener('click',()=>{window.clickTime=performance.now();},true);
        addEventListener('loadeddata',e=>{
          if(e.target instanceof HTMLVideoElement) e.target.requestVideoFrameCallback(()=>{ window.frame=performance.now()-window.clickTime; });
        },true);
      });
      await page.goto(origin,{waitUntil:'domcontentloaded'});
      await page.waitForFunction(()=>window.row);
      await page.waitForTimeout(600);
      const metrics = await page.evaluate(()=>{
        const entries=performance.getEntriesByType('resource');
        const early=entries.filter(e=>e.startTime<window.row);
        return {row:Math.round(window.row),requests:early.length+1,js:early.filter(e=>e.name.endsWith('.js')).reduce((n,e)=>n+e.decodedBodySize,0),
          premature:entries.some(e=>/serve-media|film.mp4/.test(e.name))};
      });
      assert.equal(metrics.premature,false);
      await page.locator('.mg-video-thumbnail').first().click();
      await page.waitForFunction(()=>window.frame);
      console.log(JSON.stringify({i,cache,...metrics,frame:Math.round(await page.evaluate(()=>window.frame))}));
      await page.close();
    }
    await context.close();
  }
  const assets=await readdir(root+'/assets');
  if (assets.some(file=>/^VideoPlayer-.*[.]js$/.test(file))){
    for (const close of [true,false]) {
      const page=await browser.newPage({serviceWorkers:'block'});
      let release;
      const gate=new Promise(resolve=>{release=resolve;});
      let scripts=0,media=0;
      await page.route('**/assets/VideoPlayer-*.js',async route=>{
        scripts++;
        await gate;
        await route.continue();
      });
      page.on('request',request=>{if(request.url().includes('/serve-media'))media++;});
      await page.goto(origin,{waitUntil:'domcontentloaded'});
      await page.locator('.mg-video-thumbnail').first().click();
      await page.getByLabel('Loading video player').waitFor();
      assert.equal(media,0);
      if(close)await page.getByRole('button',{name:'Close video player'}).click();
      release();
      await page.waitForLoadState('networkidle');
      if(close){
        assert.equal(await page.getByRole('dialog').count(),0);
        assert.equal(media,0);
      }else{
        await page.waitForFunction(()=>document.querySelector('video')?.currentTime>0);
        assert.equal(media,1);
      }
      assert.equal(scripts,1);
      await page.close();
    }
    console.error('PASS delayed player import, one click, close before resolution, single chunk');
  }
} finally {await browser.close();server.close();}
