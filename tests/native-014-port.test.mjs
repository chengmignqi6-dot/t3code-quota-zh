import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
const deps=fs.existsSync('work/source-build-deps/node_modules/typescript/package.json');
const pristine=fs.existsSync('work/pristine-0.1.14/apps/server/dist/client/index.html');
const asset=n=>fs.readFileSync('work/pristine-0.1.14/apps/server/dist/client/assets/'+n,'utf8');
test('0.1.14 composer binds the native instance/model pair between card and bottom row',{skip:!deps||!pristine},async()=>{
 const {adaptComposer014}=await import('../tools/source-0.1.14-port.mjs');
 const source=asset('ThreadRouteView-DndkhCBu.js'),result=adaptComposer014(source);
 assert.match(result.code,/__T3OriginalTelemetry,\{projection:q,contextWindow:Jc,isWorking:qc/);
 assert.match(result.code,/providerInstanceId:Bs,activeModel:Hs,providers:ps,sources:us\?\.usageLimitSources\?\?KJ/);
 assert.match(result.code,/children:\[Iy,\(0,\$\.jsx\)\(__T3OriginalTelemetry/);
 assert.equal(result.report.cacheAfter,893);
 assert.throws(()=>adaptComposer014(source.replace('children:[Iy,zy]','children:[zy,Iy]')),/drift/);
});
test('0.1.14 picker rows carry an instance-scoped quota entry',{skip:!deps||!pristine},async()=>{
 const {adaptModelBadges014}=await import('../tools/source-0.1.14-port.mjs');
 const result=adaptModelBadges014(asset('ProviderModelPicker-D5PQscdk.js'));
 assert.match(result.code,/quotaEntry:hn\.quotaEntries\?\.find\(__x=>__x\.instanceId===a\.instanceId\)\?\?null/);
 assert.match(result.code,/quotaEntries:h,/);
 assert.match(result.code,/__T3MpQuotaBadge/);
 assert.equal(result.report.cacheAfter,101);
});
test('0.1.14 usage page gets the CNY/USD switch and the native limits route',{skip:!deps||!pristine},async()=>{
 const {adaptUsage014}=await import('../tools/source-0.1.14-port.mjs');
 const result=adaptUsage014(asset('_chat.usage-BYQR0xZi.js'));
 assert.match(result.code,/__T3CurrencyToggle/);
 assert.match(result.code,/children:\[_,T,\(0,\$\.jsx\)\(__T3CurrencyToggle,\{\}\),k\]/);
 assert.match(result.code,/location\.reload\(\)/);
 assert.match(result.code,/export function __t3SelectNativeLimits\(\)\{dr\(\{\.\.\.ur\(\),metric:"limits"\}\);\}/);
 assert.equal(result.report.read,'ur');
 assert.equal(result.report.save,'dr');
});
test('0.1.14 currency formatter wraps the native locale formatter',{skip:!deps||!pristine},async()=>{
 const {adaptFormatter014}=await import('../tools/source-0.1.14-port.mjs');
 const src=asset('issuePresentation-B5GmOMfm.js'),code=adaptFormatter014(src).code;
 assert.match(code,/function __t3F0\(e,t\)\{/);
 assert.match(code,/function V2\(e,t\)\{/);
 assert.match(code,/__t3CnyFmt/);
 assert.match(code,/__t3CnyOn/);
 assert.throws(()=>adaptFormatter014(src.replace('currency:`USD`','currency:`EUR`')),/drift/);
});
test('0.1.14 audit refuses non-official archives',{skip:!deps},async()=>{
 const {auditNative014}=await import('../tools/audit-native-014-stage.mjs');
 assert.throws(()=>auditNative014(Buffer.from('not the official 0.1.14 archive')));
});
