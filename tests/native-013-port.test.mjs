import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
const deps=fs.existsSync('work/source-build-deps/node_modules/typescript/package.json');
const pristine=fs.existsSync('work/pristine-0.1.13/apps/server/dist/client/index.html');
const asset=n=>fs.readFileSync('work/pristine-0.1.13/apps/server/dist/client/assets/'+n,'utf8');
test('0.1.13 composer binds the native instance/model pair and inserts telemetry between card and bottom row',{skip:!deps||!pristine},async()=>{
 const {adaptComposer013}=await import('../tools/source-0.1.13-port.mjs');
 const source=asset('ThreadRouteView-CBonv_3i.js'),result=adaptComposer013(source);
 assert.match(result.code,/__T3OriginalTelemetry,\{projection:q,contextWindow:vl,isWorking:hl/);
 assert.match(result.code,/providerInstanceId:Ys,activeModel:Qs,providers:ds,sources:os\?\.usageLimitSources\?\?\$G/);
 assert.match(result.code,/children:\[Uv,\(0,\$\.jsx\)\(__T3OriginalTelemetry/);
 assert.equal(result.report.cacheAfter,839);
 assert.throws(()=>adaptComposer013(source.replace('children:[Uv,Kv]','children:[Kv,Uv]')),/drift/);
});
test('0.1.13 picker rows carry an instance-scoped quota entry',{skip:!deps||!pristine},async()=>{
 const {adaptModelBadges013}=await import('../tools/source-0.1.13-port.mjs');
 const result=adaptModelBadges013(asset('ProviderModelPicker-l8c5zbMp.js'));
 assert.match(result.code,/quotaEntry:fn\.quotaEntries\?\.find\(__x=>__x\.instanceId===a\.instanceId\)\?\?null/);
 assert.match(result.code,/quotaEntries:ut/);
 assert.match(result.code,/__T3MpQuotaBadge/);
 assert.equal(result.report.cacheAfter,101);
});
test('0.1.13 cost page keeps the native component and rebinds saved breakdown',{skip:!deps||!pristine},async()=>{
 const {portNativeCost013}=await import('../tools/source-cost-013-port.mjs');
 const code=portNativeCost013(asset('_chat.usage-BSWBO1eQ.js'));
 for(const marker of ['__t3RenderToolbarToggles(!0)','__t3UseSavedBreakdown()','__T3UsageRootWrapper','t3-usage-yaxis'])assert.ok(code.includes(marker),marker);
 assert.match(code,/var Wr=__T3UsageRootWrapper;export\{Wr as component\};/);
});
test('0.1.13 currency formatter wraps the native locale formatter',{skip:!deps||!pristine},async()=>{
 const {adaptNativeCurrencyFormatter013}=await import('../tools/source-format-013-port.mjs');
 const code=adaptNativeCurrencyFormatter013(asset('usageFormat-cavPL54A.js'));
 assert.match(code,/function __t3G0\(e,t\)\{/);
 assert.match(code,/function g\(e,t\)\{/);
 assert.match(code,/__t3CnyFmt/);
 assert.throws(()=>adaptNativeCurrencyFormatter013(asset('usageFormat-cavPL54A.js').replace('function g(e,t){','function x(e,t){')),/drift/);
});
test('0.1.13 limits navigation export targets the native preference store',{skip:!deps||!pristine},async()=>{
 const {attachLimitsNavigation013}=await import('../tools/source-cost-013-port.mjs');
 const source=asset('_chat.usage-BSWBO1eQ.js'),out=attachLimitsNavigation013(source);
 assert.match(out,/export function __t3SelectNativeLimits\(\)\{ur\(\{\.\.\.lr\(\),metric:"limits"\}\);\}/);
});
