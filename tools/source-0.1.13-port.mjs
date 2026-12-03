// Exact 0.1.13 frontend bindings. Structural anchors only; never executes the upstream patcher.
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url),ts=require('../work/source-build-deps/node_modules/typescript');
const parse=s=>ts.createSourceFile('native.js',s,ts.ScriptTarget.Latest,true,ts.ScriptKind.JS);
function once(s,a,b){if(s.split(a).length!==2)throw Error('0.1.13 anchor drift: '+a.slice(0,90));return s.replace(a,b);}
let BADGE=null;
function badgeSource(reactNs,jsxNs){
 return `
function __T3MpQuotaBadge({entry,modelSlug}){
 const[,setTick]=(0,${reactNs}.useState)(0);
 (0,${reactNs}.useEffect)(()=>{if(!globalThis.__t3QuotaUi?.subscribe)return;return globalThis.__t3QuotaUi.subscribe(()=>setTick(x=>x+1))},[]);
 const q=globalThis.__t3QuotaUi?.getProviderQuota?.(entry,modelSlug,Date.now());
 if(!q)return null;
 return(0,${jsxNs}.jsx)("span",{className:"t3-mp-quota-badge t3-mp-quota-"+q.tone,title:q.tooltip,children:q.remaining+"%"});
}
`;
}
export function adaptComposer013(source){
 const shell=/\(0,(\$?)\.jsxs\)\((\w+)\.Shell,\{contextRow:(\w+),children:\[(\w+),(\w+)\]\}\)/.exec(source);
 if(!shell)throw Error('0.1.13 composer Shell call drift');
 const [,jsxNs,surface,contextRow,first,second]=shell;
 const bodyStart=(()=>{const re=/function\s+[\w$]+\s*\(/g;let m,last=0;while((m=re.exec(source))&&m.index<shell.index)last=m.index;return last;})();
 let depth=0,bodyEnd=source.length,opened=false;
 for(let i=source.indexOf('{',bodyStart);i<source.length;i++){const ch=source[i];if(ch==='{'){depth++;opened=true;}else if(ch==='}'){depth--;if(opened&&depth===0){bodyEnd=i;break;}}}
 const body=source.slice(bodyStart,bodyEnd);
 const near=(re)=>{let m,last=null;while((m=re.exec(body)))last=m;return last;};
 const usage=near(/\{providerInstanceId:(\w+),model:(\w+),providers:(\w+),sources:([^,{}]+),contextWindow:(\w+)\}/g);
 if(!usage)throw Error('0.1.13 composer usage object drift');
 const [,instanceVar,modelVar,providersVar,sourcesExpr,contextVar]=usage;
 const projectionMatch=near(/t\[\d+\]!==(\w+)\?\.runs/g);
 const workingMatch=near(/isWorking:(\w+)/g);
 const activeRunMatch=near(/activeRunId:(\w+)\?\.activeRunId/g);
 if(!projectionMatch||!workingMatch||!activeRunMatch)throw Error('0.1.13 working/active-run drift');
 const projectionVar=projectionMatch[1],working=workingMatch[1],activeRun=activeRunMatch[1];
 const cache=/\(0,([\w$]+\.c)\)\(831\)/.exec(source);
 if(!cache)throw Error('0.1.13 compiler cache drift');
 const condition=`t[714]!==${contextRow}||t[715]!==${surface}.Shell||t[716]!==${first}||t[717]!==${second}`;
 const truth=`t[714]=${contextRow},t[715]=${surface}.Shell,t[716]=${first},t[717]=${second},t[718]=qv`;
 if(!source.includes(condition))throw Error('0.1.13 Shell memo condition drift');
 if(!source.includes(truth))throw Error('0.1.13 Shell memo assignment drift');
 const dependencies=[projectionVar,contextVar,working,`${activeRun}?.activeRunId??null`,instanceVar,modelVar,providersVar,sourcesExpr];
 const component=`(0,${jsxNs}.jsx)(__T3OriginalTelemetry,{projection:${projectionVar},contextWindow:${contextVar},isWorking:${working},activeRunId:${activeRun}?.activeRunId??null,providerInstanceId:${instanceVar},activeModel:${modelVar},providers:${providersVar},sources:${sourcesExpr}})`;
 const edits=[
  [cache.index,cache.index+cache[0].length,'(0,'+cache[1]+')(839)'],
  [shell.index,shell.index+shell[0].length,shell[0].replace(`children:[${first},${second}]`,`children:[${first},${component},${second}]`)],
  [source.indexOf(condition),source.indexOf(condition)+condition.length,condition+dependencies.map((v,i)=>`||t[${831+i}]!==(${v})`).join('')],
  [source.indexOf(truth),source.indexOf(truth)+truth.length,truth+dependencies.map((v,i)=>`,t[${831+i}]=(${v})`).join('')]
 ];
 let code=source;for(const [a,b,v]of edits.sort((x,y)=>y[0]-x[0]))code=code.slice(0,a)+v+code.slice(b);
 code='import{NativeComposerTelemetry as __T3OriginalTelemetry}from"./t3-original-telemetry.js";'+code;
 if(parse(code).parseDiagnostics.length)throw Error('Invalid 0.1.13 adapted composer');
 return {code,report:{nativeSurface:surface,nativeShellChildren:[first,second],cacheBefore:831,cacheAfter:839,dependencies,modelIdentity:`${instanceVar}/${modelVar}`,projection:projectionVar,context:contextVar,working,position:'native Shell children, between card and bottom row'}};
}
export function adaptModelBadges013(source){
 const reactNs=(/\(0,([\w$]+)\.memo\)\(function/.exec(source)||[])[1];
 const jsxNs=(/\(0,([\w$]+)\.jsx\)\(`span`/.exec(source)||[])[1];
 if(!reactNs||!jsxNs)throw Error('0.1.13 picker namespace drift');
 let code=once(source,'var at=(0,X.memo)(function(e){let t=(0,Z.c)(99)','var at=(0,X.memo)(function(e){let t=(0,Z.c)(101)');
 code=once(code,'t[82]!==L||t[83]!==z?(B=(0,Q.jsxs)(`div`,{className:`flex shrink-0 items-center gap-1.5`,children:[L,z]}),t[82]=L,t[83]=z,t[84]=B):B=t[84]',
  't[82]!==L||t[83]!==z||t[99]!==e.quotaEntry||t[100]!==e.slug?(B=(0,Q.jsxs)(`div`,{className:`flex shrink-0 items-center gap-1.5`,children:[(0,Q.jsx)(__T3MpQuotaBadge,{entry:e.quotaEntry,modelSlug:e.slug}),L,z]}),t[82]=L,t[83]=z,t[99]=e.quotaEntry,t[100]=e.slug,t[84]=B):B=t[84]');
 code=once(code,'fn={badgedInstanceIds:dn,favoritesSet:U,modelJumpLabelByKey:Wt,activeModelKey:j,selectedModelKeySet:P}','fn={quotaEntries:ut,badgedInstanceIds:dn,favoritesSet:U,modelJumpLabelByKey:Wt,activeModelKey:j,selectedModelKeySet:P}');
 code=once(code,'(0,Q.jsx)(at,{index:r,slug:a.slug,name:a.name,subProvider:a.subProvider,instanceId:a.instanceId,','(0,Q.jsx)(at,{index:r,slug:a.slug,name:a.name,subProvider:a.subProvider,instanceId:a.instanceId,quotaEntry:fn.quotaEntries?.find(__x=>__x.instanceId===a.instanceId)??null,');
 code+=badgeSource(reactNs,jsxNs);
 if(parse(code).parseDiagnostics.length)throw Error('Invalid 0.1.13 adapted picker');
 return {code,report:{nativeRow:'at',nativeListExtraData:'fn',cacheBefore:99,cacheAfter:101,quotaEntry:'instance entries from extraData, matched by instanceId'}};
}
