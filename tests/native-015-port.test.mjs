import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
const deps=fs.existsSync('work/source-build-deps/node_modules/typescript/package.json');
const pristine=fs.existsSync('work/pristine-0.1.15/apps/server/dist/client/index.html');
const asset=n=>fs.readFileSync('work/pristine-0.1.15/apps/server/dist/client/assets/'+n,'utf8');
test('0.1.15 composer binds the native instance/model pair between card and bottom row',{skip:!deps||!pristine},async()=>{
 const {adaptComposer015}=await import('../tools/source-0.1.15-port.mjs');
 const source=asset('ThreadRouteView-D9vnULoe.js'),result=adaptComposer015(source);
 assert.match(result.code,/__T3OriginalTelemetry,\{projection:K,contextWindow:xl,isWorking:bl/);
 assert.match(result.code,/providerInstanceId:pc,activeModel:hc,providers:Is,sources:js\?\.usageLimitSources\?\?nP/);
 assert.match(result.code,/children:\[tv,\(0,\$\.jsx\)\(__T3OriginalTelemetry/);
 assert.equal(result.report.cacheAfter,880);
 assert.throws(()=>adaptComposer015(source.replace('children:[tv,iv]','children:[iv,tv]')),/drift/);
});
test('0.1.15 picker rows carry an instance-scoped quota banner',{skip:!deps||!pristine},async()=>{
 const {adaptModelBadges015}=await import('../tools/source-0.1.15-port.mjs');
 const result=adaptModelBadges015(asset('ProviderModelPicker-B-WZxD6-.js'));
 assert.match(result.code,/__T3MpQuotaBadge,{instanceId:e\.instanceId,providerName:e\.providerDisplayName,modelSlug:e\.slug\}/);
 assert.match(result.code,/quotaEntries:p,/);
 assert.match(result.code,/function __T3MpQuotaBadge/);
 assert.equal(result.report.cacheAfter,101);
});
test('0.1.15 usage page gets the CNY/USD switch and the native limits route',{skip:!deps||!pristine},async()=>{
 const {adaptUsage015}=await import('../tools/source-0.1.15-port.mjs');
 const result=adaptUsage015(asset('_chat.usage-C6-RD2EI.js'));
 assert.match(result.code,/__T3CurrencyToggle/);
 assert.match(result.code,/children:\[h,C,\(0,\$\.jsx\)\(__T3CurrencyToggle,\{\}\),D\]/);
 assert.match(result.code,/location\.reload\(\)/);
 assert.match(result.code,/export function __t3SelectNativeLimits\(\)\{gr\(\{\.\.\.hr\(\),metric:"limits"\}\);\}/);
 assert.equal(result.report.read,'hr');
 assert.equal(result.report.save,'gr');
});
test('0.1.15 currency formatter wraps the native locale formatter',{skip:!deps||!pristine},async()=>{
 const {adaptFormatter015}=await import('../tools/source-0.1.15-port.mjs');
 const src=asset('collapsible-DDFZ63O2.js'),code=adaptFormatter015(src).code;
 assert.match(code,/function __t3F0\(e,t\)\{/);
 assert.match(code,/function gY\(e,t\)\{/);
 assert.match(code,/__t3CnyFmt/);
 assert.match(code,/__t3CnyOn/);
 assert.throws(()=>adaptFormatter015(src.replace('currency:`USD`','currency:`EUR`')),/drift/);
});
test('0.1.15 audit refuses non-official archives',{skip:!deps},async()=>{
 const {auditNative015}=await import('../tools/audit-native-015-stage.mjs');
 assert.throws(()=>auditNative015(Buffer.from('not the official 0.1.15 archive')));
});
