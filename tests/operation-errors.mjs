import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import ts from 'typescript';
const src = await readFile('src/lib/operationErrors.ts','utf8');
const api = {};
new Function('exports',ts.transpileModule(src,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS}}).outputText)(api);
for (const message of ['password = hidden','Authorization: secret','SELECT id FROM users','/private/data/file','[object ProgressEvent]', 'tus: failed to resume upload', 'https://host/file?token=secret','23505 violates constraint foo', 'Error\n at File.ts:12','Bearer secret','/srv/private','C:\\Users\\hidden']) {
  assert.equal(api.friendlyError(new Error(message), 'Safe'), 'Safe');
}
assert.equal(api.friendlyError('Please select a file.'),'Please select a file.');
for(const [code,kind] of [['53100','space'],['42501','access'],['57014','timeout'],['40001','busy']]) assert.equal(api.operationError({code}).code,kind);
assert.equal(api.operationError({status:401}).retry,false);
assert.equal(api.operationError({},'checking','FC-12345').reference,'FC-12345');
console.log('PASS safe errors and status mapping');
