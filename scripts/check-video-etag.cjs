// Run in the Storage container through Kong. Never log the grant or follow a redirect.
const endpoint = 'http://kong:8000/functions/v1/serve-media';
const [mode, id] = process.argv.slice(2);

async function request(url, status, method = 'GET', headers = {}) {
  const response = await fetch(url, { method, headers, redirect: 'error', signal: AbortSignal.timeout(15000) });
  if (response.status !== status || !response.headers.get('cache-control')?.includes('no-store')) {
    await response.body?.cancel();
    throw Error('Unexpected response');
  }
  return response;
}

async function check() {
  if (!['md5', 'version', 'drain'].includes(mode) || !/^[a-f0-9-]{36}$/.test(id)) throw Error();
  const grant = await (await request(endpoint + '?id=' + id, 200)).json();
  const { searchParams, search, pathname } = new URL(grant.url);
  if (pathname !== '/functions/v1/serve-media' || searchParams.get('id') !== id ||
      !searchParams.has('playback')) throw Error();
  const pin = searchParams.get('v');
  if (mode === 'version' ? !/^[a-f0-9]{64}$/.test(pin || '') : pin !== null) throw Error();
  const url = endpoint + search;
  const head = await request(url, 200, 'HEAD');
  const bytes = await request(url, 206, 'GET', { Range: 'bytes=0-1' });
  if (bytes.headers.get('content-length') !== '2' ||
      bytes.headers.get('content-range') !== 'bytes 0-1/' + head.headers.get('content-length') ||
      (await bytes.arrayBuffer()).byteLength !== 2) throw Error();
  if (pin) {
    const tag = '"mh-v1-' + pin + '"';
    if ([head, bytes].some(r => r.headers.get('etag') !== tag)) throw Error();
    await request(url, 304, 'HEAD', { 'If-None-Match': tag });
  }
  console.log('Video playback check passed in mode', mode);
}

check().catch(() => {
  console.error('Video playback check failed. Verify Edge, Storage, Kong and the mounted switch.');
  process.exitCode = 1;
});
