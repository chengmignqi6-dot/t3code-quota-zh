// Stage the upstream telemetry UI into the pinned 0.1.13 native frontend. No install/archive writes.
import fs from 'node:fs';import path from 'node:path';import crypto from 'node:crypto';import {createRequire} from 'node:module';
import {buildNativeSourceCss} from './source-native-css.mjs';
import {originalSummaryModule,attachOriginalSummary} from './source-summary-port.mjs';
import {originalTopbarPopover} from './source-topbar-port.mjs';
import {adaptComposer013 as adaptNativeComposer,adaptModelBadges013 as adaptNativeModelBadges} from './source-0.1.13-port.mjs';
import {portNativeCost013 as portNativeCost,attachLimitsNavigation013 as attachNativeLimitsPreferenceExport} from './source-cost-013-port.mjs';
import {adaptNativeCurrencyFormatter013 as adaptNativeCurrencyFormatter} from './source-format-013-port.mjs';
import {selectPinnedFrontendTransform} from './probe-upstream.mjs';
import {adaptQuotaWindowLabel} from './source-quota-window-label.mjs';
import {adaptConciseQuotaChinese} from './source-quota-locale-port.mjs';
import {adaptContextChinese,adaptContextSummaryChinese} from './source-context-locale-port.mjs';
import {originalBurnModule,originalQuotaModule} from './source-runtime-parts.mjs';
import {selectDeclarations} from './select-source.mjs';import {omitUnmeteredUi} from './source-ui-exclusions.mjs';
const require=createRequire(path.resolve('work/source-build-deps/package.json')),esbuild=require('esbuild');
const root=path.resolve('work/source-port'),dir=path.join(root,'native-modules-0.1.13'),out=path.join(root,'native-stage-0.1.13/assets');fs.mkdirSync(dir,{recursive:true});fs.mkdirSync(out,{recursive:true});
const client='work/pristine-0.1.13/apps/server/dist/client',assets=client+'/assets';
const sha=b=>crypto.createHash('sha256').update(b).digest('hex'),manifest=JSON.parse(fs.readFileSync(path.join(root,'manifest.json'),'utf8'));
for(const m of manifest.modules)if(sha(fs.readFileSync(path.join(root,m.output)))!==m.sha256)throw Error('Compiled original source mismatch: '+m.output);
for(const input of JSON.parse(fs.readFileSync('tools/native-013-input-pins.json','utf8'))){const bytes=fs.readFileSync(path.join(client,input.path));if(bytes.length!==input.size||sha(bytes)!==input.sha256)throw Error('Native 0.1.13 input drift: '+input.path);}
const NATIVE={composer:'ThreadRouteView-CBonv_3i.js',picker:'ProviderModelPicker-l8c5zbMp.js',usage:'_chat.usage-BSWBO1eQ.js',limits:'UsageLimits-Dc1W_G1R.js',format:'usageFormat-cavPL54A.js',shared:'runtime-BWxaqwn7.js',network:'network-DUK9MIbu.js',css:'main-Bls2-oNF.css'};
const read=n=>fs.readFileSync(path.join(assets,n),'utf8');
const preview=JSON.parse(fs.readFileSync(path.join(root,'preview/provenance.json'),'utf8'));
for(const s of preview.selections){let code=fs.readFileSync(path.join(root,s.source),'utf8');if(s.name==='cards')code=attachOriginalSummary(omitUnmeteredUi(adaptContextChinese(adaptConciseQuotaChinese(code).code).code));if(s.name==='metrics')code=adaptQuotaWindowLabel(code).code;fs.writeFileSync(path.join(dir,s.name+'.js'),selectDeclarations(code,s.roots,{fileName:s.source}).code);}
fs.writeFileSync(path.join(dir,'cn.js'),selectDeclarations(fs.readFileSync(path.join(root,'upstream-utils.js'),'utf8'),['cn']).code+'\nexport {isMacPlatform} from "./keybinding-matching.js";\n');
fs.writeFileSync(path.join(dir,'keybinding-matching.js'),selectDeclarations(fs.readFileSync(path.join(root,'upstream-keybinding-matching.js'),'utf8'),['isMacPlatform']).code);
fs.writeFileSync(path.join(dir,'utils.js'),'export {isMacPlatform} from "./keybinding-matching.js";\n');
fs.writeFileSync(path.join(dir,'window-controls.js'),selectDeclarations(fs.readFileSync(path.join(root,'upstream-window-controls.js'),'utf8'),['useNativeTitlebarHeight']).code);
fs.writeFileSync(path.join(dir,'env.js'),'export const isElectron=typeof document!=="undefined"&&document.documentElement.classList.contains("electron");\n');
for(const name of ['react','react-dom','jsx-runtime']){let bridge=fs.readFileSync(path.join(root,'preview-modules',name+'.js'),'utf8').replaceAll('../runtime/','./');if(name==='react-dom')bridge=bridge.replace('t as factory','r as factory').replace('react-dom-BEKrT875.js','with-selector-ehz1dnGQ.js');if(name==='jsx-runtime')bridge=bridge.replace('t as factory','i as factory').replace('jsx-runtime-BQExFN_X.js','with-selector-ehz1dnGQ.js');fs.writeFileSync(path.join(dir,name+'.js'),bridge);}
// 0.1.13 keeps the DateTime ISO helper unexported; UTC epoch milliseconds are the contract.
const nativeIso=/([\w$]+)=([\w$]+)=>([\w$]+)\(\2\)\.toISOString\(\)/.exec(read(NATIVE.network));
if(!nativeIso)throw Error('0.1.13 native DateTime drift');
fs.writeFileSync(path.join(dir,'date-time.js'),`export function formatIso(value){if(value&&typeof value==="object"&&"epochMilliseconds"in value){if(!Number.isFinite(value.epochMilliseconds))throw Error("Invalid time value");return new Date(value.epochMilliseconds).toISOString();}if(typeof value==="string"){if(Number.isNaN(Date.parse(value)))throw Error("Invalid time value");return value;}throw Error("Invalid time value");}\nexport function toEpochMillis(value){return Date.parse(formatIso(value));}\nexport function makeUnsafe(epochMilliseconds){if(typeof epochMilliseconds!=="number"||!Number.isFinite(epochMilliseconds))throw Error("Invalid epoch milliseconds");return {epochMilliseconds};}\n`);
fs.writeFileSync(path.join(dir,'burn.js'),originalBurnModule());
fs.writeFileSync(path.join(dir,'summary.js'),adaptContextSummaryChinese(originalSummaryModule()).code);
fs.writeFileSync(path.join(dir,'quota-math.js'),originalQuotaModule());
fs.writeFileSync(path.join(dir,'topbar-popover.js'),originalTopbarPopover());
fs.writeFileSync(path.join(dir,'quota-locale.js'),fs.readFileSync('src/quota-locale-zh.mjs','utf8'));
fs.writeFileSync(path.join(dir,'context-locale.js'),fs.readFileSync('src/context-locale-zh.mjs','utf8'));
const aliases=new Map(Object.entries({'@source/context-locale':'context-locale','@source/quota-locale':'quota-locale','@source/topbar-popover':'topbar-popover','@source/quota-math':'quota-math','@source/summary':'summary','@source/burn':'burn','react':'react','react/jsx-runtime':'jsx-runtime','react-dom':'react-dom','@source/cards':'cards','@source/metrics':'metrics','@t3tools/shared/usageLimits':'shared','../../lib/contextWindow':'context-format','../../lib/utils':'cn','~/lib/utils':'cn','../ui/button':'button','../ui/tooltip':'tooltip','./compaction.logic':'compaction','./turnTelemetry':'metrics','~/lib/windowControlsOverlay':'window-controls','~/env':'env','../ui/popover':'popover','./closing-positioner':'closing-positioner','./ComposerSurface':'composer-surface','../../hooks/useNowMinute':'now-minute','effect/DateTime':'date-time','@t3tools/contracts':'provider-availability','@t3tools/client-runtime/clock':'clock'}));
const externals=new Set(['./react-BP46yLMB.js','./with-selector-ehz1dnGQ.js','./network-DUK9MIbu.js','./useNavigate-C3WU9Yd7.js','./_chat.usage-BSWBO1eQ.js']);
const options={entryPoints:[path.resolve('src/original-composer-013-entry.jsx')],bundle:true,write:false,format:'esm',target:'chrome130',jsx:'automatic',nodePaths:[path.resolve('work/source-build-deps/node_modules')],define:{'process.env.NODE_ENV':'"production"'},metafile:true,plugins:[{name:'native-source-bridges',setup(build){build.onResolve({filter:/.*/},args=>externals.has(args.path)?{path:args.path,external:true}:aliases.has(args.path)?{path:path.join(dir,aliases.get(args.path)+'.js')}:undefined);}}]};
const result=await esbuild.build(options),runtime=await esbuild.build({...options,entryPoints:[path.resolve('src/original-runtime-entry.mjs')]});
if(runtime.warnings.length||Object.keys(runtime.metafile.inputs).some(x=>x.includes('node_modules/')))throw Error('Original display runtime unexpectedly depends on packages');
if(result.warnings.length)throw Error('Native source build warnings');const inputs=Object.keys(result.metafile.inputs);if(inputs.some(x=>/node_modules\/(react|react-dom)\//.test(x)))throw Error('Duplicate React runtime');
const imports=result.metafile.outputs[Object.keys(result.metafile.outputs)[0]].imports;if(imports.some(x=>!externals.has(x.path)))throw Error('Unexpected native import');
const composer=adaptNativeComposer(read(NATIVE.composer));
const picker=adaptNativeModelBadges(read(NATIVE.picker));
const usage=attachNativeLimitsPreferenceExport(portNativeCost(read(NATIVE.usage)));
const shared=selectPinnedFrontendTransform('patchUsageLimitsShared','if (out.includes("__t3LimSharedZh")) return out;')(read(NATIVE.shared));
if(!shared.includes('splitAccount:')||!shared.includes('poolKey:')||!shared.includes('splitTotal:'))throw Error('0.1.13 shared quota transform incomplete');
const limitsView=selectPinnedFrontendTransform('patchUsageLimitsView','if (out.includes("__t3LimViewZh")) return out;')(read(NATIVE.limits));
if(!limitsView.includes('t3-quota-sections')||!limitsView.includes('__T3BurnBadge'))throw Error('0.1.13 quota view transform incomplete');
const formatter=adaptNativeCurrencyFormatter(read(NATIVE.format));
const runtimePrefix='import "./t3-original-runtime.js";';
const staged=new Map([
 ['t3-original-telemetry.js',result.outputFiles[0].contents],
 ['t3-original-runtime.js',runtime.outputFiles[0].contents],
 [NATIVE.composer,runtimePrefix+composer.code],
 [NATIVE.picker,runtimePrefix+picker.code],
 [NATIVE.usage,runtimePrefix+usage],
 [NATIVE.shared,runtimePrefix+shared],
 [NATIVE.limits,runtimePrefix+limitsView],
 [NATIVE.format,runtimePrefix+formatter]
]);
const stylesheet=await buildNativeSourceCss({quietQuota:true,nativeCssPath:assets+'/'+NATIVE.css});staged.set('t3-original-source.css',stylesheet.css);
const originalIndex=fs.readFileSync(client+'/index.html','utf8');if(originalIndex.split('</head>').length!==2)throw Error('Native stylesheet entry drift');
const index=originalIndex.replace('</head>','<link rel="stylesheet" href="/assets/t3-original-source.css" data-t3-original-source>\n</head>');
fs.writeFileSync(path.join(root,'native-stage-0.1.13/index.html'),index);
for(const [name,code] of staged)fs.writeFileSync(path.join(out,name),code);
fs.writeFileSync(path.join(root,'native-stage-0.1.13/provenance.json'),JSON.stringify({nativeVersion:'0.1.13',nativeCommit:'bc0f04da94f6',patchCommit:manifest.patchCommit,telemetryCommit:manifest.telemetryCommit,files:[...staged].map(([name,data])=>({name,sha256:sha(Buffer.from(data))})),index:{path:'index.html',sha256:sha(Buffer.from(index))}},null,2)+'\n');
console.log('Staged 0.1.13 telemetry into the native Shell; no installation touched.');
