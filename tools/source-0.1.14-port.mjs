// Exact 0.1.14 frontend bindings. Structural anchors only; never executes the upstream patcher.
const escapeRe=s=>String(s).replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
function enclosingText(source,index){
 const re=/function\s+([A-Za-z0-9_$]+)\s*\(/g;const starts=[];let m;
 while((m=re.exec(source))&&m.index<index)starts.push(m.index);
 for(let i=starts.length-1;i>=0;i--){
  const start=starts[i];let depth=0;
  for(let k=source.indexOf('{',start);k<source.length;k++){const c=source[k];if(c==='{')depth++;else if(c==='}'){depth--;if(!depth){if(start<=index&&index<=k)return {start,end:k,text:source.slice(start,k+1)};break;}}}
 }
 return null;
}
export function adaptComposer014(source){
 const shell=/\(0,(\$?)\.jsxs\)\((\w+)\.Shell,\{contextRow:(\w+),children:\[(\w+),(\w+)\]\}\)/.exec(source);
 if(!shell)throw Error('0.1.14 composer Shell call drift');
 const [,jsxNs,surface,contextRow,first,second]=shell;
 const owner=enclosingText(source,shell.index);
 if(!owner)throw Error('0.1.14 composer owner drift');
 const body=owner.text;
 const decl=/let (\w+)=\(0,(\w+)\.c\)\((\d+)\)/.exec(body);
 if(!decl)throw Error('0.1.14 composer compiler cache drift');
 const [,cacheVar,compilerNs,countText]=decl;
 const count=Number(countText);
 const maxSlot=Math.max(...[...body.matchAll(new RegExp(escapeRe(cacheVar)+'\\[(\\d+)\\]','g'))].map(x=>Number(x[1])));
 if(maxSlot+1!==count)throw Error('0.1.14 composer cache slot drift '+maxSlot+'/'+count);
 const usage=/\{providerInstanceId:(\w+),model:(\w+),providers:(\w+),sources:([^,{}]+),contextWindow:(\w+)\}/.exec(body);
 if(!usage)throw Error('0.1.14 composer usage object drift');
 const [,instanceVar,modelVar,providersVar,sourcesExpr,contextVar]=usage;
 const near=re=>{const all=[...body.matchAll(re)];return all.length?all[all.length-1]:null;};
 const projection=near(new RegExp('t\\[\\d+\\]!==(\\w+)\\?\\.runs','g'));
 const working=near(/isWorking:(\w+)/g);
 const activeRun=near(/activeRunId:(\w+)\?\.activeRunId/g);
 if(!projection||!working||!activeRun)throw Error('0.1.14 composer identity locals drift');
 const deps=[projection[1],contextVar,working[1],`${activeRun[1]}?.activeRunId??null`,instanceVar,modelVar,providersVar,sourcesExpr];
 const component=`(0,${jsxNs}.jsx)(__T3OriginalTelemetry,{projection:${projection[1]},contextWindow:${contextVar},isWorking:${working[1]},activeRunId:${activeRun[1]}?.activeRunId??null,providerInstanceId:${instanceVar},activeModel:${modelVar},providers:${providersVar},sources:${sourcesExpr}})`;
 const condRe=new RegExp(escapeRe(cacheVar)+'\\[\\d+\\]!==('+escapeRe(contextRow)+')\\|\\|'+escapeRe(cacheVar)+'\\[\\d+\\]!==('+escapeRe(surface)+')\\.Shell\\|\\|'+escapeRe(cacheVar)+'\\[\\d+\\]!==('+escapeRe(first)+')\\|\\|'+escapeRe(cacheVar)+'\\[\\d+\\]!==('+escapeRe(second)+')(?=\\?)');
 const cond=condRe.exec(body);
 if(!cond)throw Error('0.1.14 composer memo condition drift');
 const assignRe=new RegExp(escapeRe(cacheVar)+'\\[\\d+\\]='+escapeRe(contextRow)+','+escapeRe(cacheVar)+'\\[\\d+\\]='+escapeRe(surface)+'\\.Shell,'+escapeRe(cacheVar)+'\\[\\d+\\]='+escapeRe(first)+','+escapeRe(cacheVar)+'\\[\\d+\\]='+escapeRe(second)+','+escapeRe(cacheVar)+'\\[\\d+\\]=(\\w+)');
 const assign=assignRe.exec(body);
 if(!assign)throw Error('0.1.14 composer memo assignment drift');
 const condAbs=owner.start+cond.index+cond[0].length;
 const assignAbs=owner.start+assign.index+assign[0].length;
 const edits=[
  [owner.start+decl.index+`let ${cacheVar}=(0,${compilerNs}.c)(`.length,owner.start+decl.index+`let ${cacheVar}=(0,${compilerNs}.c)(`.length+countText.length,String(count+deps.length)],
  [shell.index,shell.index+shell[0].length,shell[0].replace(`children:[${first},${second}]`,`children:[${first},${component},${second}]`)],
  [condAbs,condAbs,deps.map((d,i)=>`||${cacheVar}[${count+i}]!==(${d})`).join('')],
  [assignAbs,assignAbs,deps.map((d,i)=>`,${cacheVar}[${count+i}]=(${d})`).join('')]
 ];
 let code=source;
 for(const [a,b,repl] of edits.sort((x,y)=>y[0]-x[0]))code=code.slice(0,a)+repl+code.slice(b);
 code='import{NativeComposerTelemetry as __T3OriginalTelemetry}from"./t3-original-telemetry.js";'+code;
 return {code,report:{surface,jsxNs,contextRow,children:[first,second],cacheBefore:count,cacheAfter:count+deps.length,deps,projection:projection[1],context:contextVar,working:working[1],instance:instanceVar,model:modelVar,providers:providersVar,sources:sourcesExpr}};
}

export function adaptModelBadges014(source){
 const memoRe=/var (\w+)=\(0,(\w+)\.memo\)\(function\(e\)\{let (\w+)=\(0,(\w+)\.c\)\((\d+)\)/g;
 let m,row=null;
 while((m=memoRe.exec(source))){
  const start=m.index;let depth=0,end=-1;
  for(let k=source.indexOf('{',start);k<source.length;k++){const c=source[k];if(c==='{')depth++;else if(c==='}'){depth--;if(!depth){end=k;break;}}}
  const body=source.slice(start,end+1);
  if(body.includes('jumpLabel')&&body.includes('flex shrink-0 items-center gap-1.5')){row={name:m[1],react:m[2],cacheVar:m[3],compiler:m[4],count:Number(m[5]),start,body};break;}
 }
 if(!row)throw Error('0.1.14 picker row component drift');
 const group=/(\w+)=\(0,(\w+)\.jsxs\)\(`div`,\{className:`flex shrink-0 items-center gap-1\.5`,children:\[(\w+),(\w+)\]\}\)/.exec(row.body);
 if(!group)throw Error('0.1.14 picker row trailing group drift');
 const [groupText,groupVar,jsxNs,first,second]=group;
 const maxSlot=Math.max(...[...row.body.matchAll(new RegExp(escapeRe(row.cacheVar)+'\\[(\\d+)\\]','g'))].map(x=>Number(x[1])));
 if(maxSlot+1!==row.count)throw Error('0.1.14 picker row cache drift '+maxSlot+'/'+row.count);
 const condRe=new RegExp(escapeRe(row.cacheVar)+'\\[\\d+\\]!==('+escapeRe(first)+')\\|\\|'+escapeRe(row.cacheVar)+'\\[\\d+\\]!==('+escapeRe(second)+')(?=\\?\\(('+escapeRe(groupVar)+')=)');
 const cond=condRe.exec(row.body);
 if(!cond)throw Error('0.1.14 picker row memory condition drift');
 const assignRe=new RegExp(','+escapeRe(row.cacheVar)+'\\[\\d+\\]='+escapeRe(first)+','+escapeRe(row.cacheVar)+'\\[\\d+\\]='+escapeRe(second)+','+escapeRe(row.cacheVar)+'\\[\\d+\\]='+escapeRe(groupVar)+'\\)');
 const assign=assignRe.exec(row.body);
 if(!assign)throw Error('0.1.14 picker row memory assignment drift');
 const extraData=/(\w+)=\{badgedInstanceIds:(\w+),favoritesSet:(\w+),modelJumpLabelByKey:(\w+),activeModelKey:(\w+),selectedModelKeySet:(\w+)\}/.exec(source);
 if(!extraData)throw Error('0.1.14 picker extraData drift');
 const [extraText,extraVar,badgedSet,favSet,jumpMap,activeKey,selectedSet]=extraData;
 const propsIdx=source.lastIndexOf('instanceEntries:',extraData.index);
 if(propsIdx<0)throw Error('0.1.14 picker instanceEntries drift');
 const entriesMatch=/instanceEntries:(\w+)/.exec(source.slice(propsIdx,propsIdx+40));
 if(!entriesMatch)throw Error('0.1.14 picker instanceEntries parse drift');
 const entriesVar=entriesMatch[1];
 const rowPropsRe=new RegExp('\\(0,('+escapeRe(jsxNs)+')\\.jsx\\)\\('+escapeRe(row.name)+',\\{index:r,slug:a\\.slug,name:a\\.name,subProvider:a\\.subProvider,instanceId:a\\.instanceId,');
 const rowProps=rowPropsRe.exec(source);
 if(!rowProps)throw Error('0.1.14 picker row render props drift');
 const condEnd=row.start+cond.index+cond[0].length;
 const assignEnd=row.start+assign.index+assign[0].length-1;
 const headerPrefix=`var ${row.name}=(0,${row.react}.memo)(function(e){let ${row.cacheVar}=(0,${row.compiler}.c)(`;
 const countStart=row.start+headerPrefix.length;
 const edits=[
  [countStart,countStart+String(row.count).length,String(row.count+2)],
  [row.start+group.index,row.start+group.index+groupText.length,groupText.replace(`children:[${first},${second}]`,`children:[(0,${jsxNs}.jsx)(__T3MpQuotaBadge,{entry:e.quotaEntry,modelSlug:e.slug}),${first},${second}]`)],
  [condEnd,condEnd,`||${row.cacheVar}[${row.count}]!==e.quotaEntry||${row.cacheVar}[${row.count+1}]!==e.slug`],
  [assignEnd,assignEnd,`,${row.cacheVar}[${row.count}]=e.quotaEntry,${row.cacheVar}[${row.count+1}]=e.slug`],
  [extraData.index,extraData.index+extraText.length,`${extraVar}={quotaEntries:${entriesVar},badgedInstanceIds:${badgedSet},favoritesSet:${favSet},modelJumpLabelByKey:${jumpMap},activeModelKey:${activeKey},selectedModelKeySet:${selectedSet}}`],
  [rowProps.index,rowProps.index+rowProps[0].length,rowProps[0]+`quotaEntry:${extraVar}.quotaEntries?.find(__x=>__x.instanceId===a.instanceId)??null,`]
 ];
 let code=source;
 for(const [a,b,repl] of edits.sort((x,y)=>y[0]-x[0]))code=code.slice(0,a)+repl+code.slice(b);
 code+=`\nfunction __T3MpQuotaBadge({entry,modelSlug}){\n const[,setTick]=(0,${row.react}.useState)(0);\n (0,${row.react}.useEffect)(()=>{if(!globalThis.__t3QuotaUi?.subscribe)return;return globalThis.__t3QuotaUi.subscribe(()=>setTick(x=>x+1))},[]);\n const q=globalThis.__t3QuotaUi?.getProviderQuota?.(entry,modelSlug,Date.now());\n if(!q)return null;\n return(0,${jsxNs}.jsx)("span",{className:"t3-mp-quota-badge t3-mp-quota-"+q.tone,title:q.tooltip,children:q.remaining+"%"});\n}\n`;
 return {code,report:{row:row.name,react:row.react,compiler:row.compiler,jsx:jsxNs,cacheBefore:row.count,cacheAfter:row.count+2,extraData:extraVar,entriesVar}};
}

export function adaptUsage014(source){
 const reactNs=/(0,(\w+)\.useState)\)/.exec(source)?.[2];
 const jsxNs=/(0,(\$)\.jsx\)\(`)/.exec(source)?.[2];
 if(!reactNs||!jsxNs)throw Error('0.1.14 usage namespace drift');
 const group=/(\w+)=\(0,\$\.jsxs\)\(`div`,\{className:`ms-auto hidden shrink-0 items-center justify-end gap-2 @4xl\/usage-header:flex`,children:\[(\w+),(\w+),(\w+)\]\}\)/.exec(source);
 if(!group)throw Error('0.1.14 usage header group drift');
 const [groupText,groupVar,periodVar,metricVar,refreshVar]=group;
 const toggleRe=new RegExp('(\\w+)=\\(0,\\$\\.jsx\\)\\((\\w+),\\{\"aria-label\":(\\w+),variant:`segmented`,value:(\\w+),onValueChange:(\\w+),children:(\\w+)\\}\\)','g');
 let toggle=null,tm;
 while((tm=toggleRe.exec(source)))if(tm[1]===metricVar)toggle=tm;
 if(!toggle)throw Error('0.1.14 usage metric toggle drift');
 const [,toggleVar,toggleGroupComp,toggleAria,toggleValue,toggleOnChange,toggleChildren]=toggle;
 const items=/\(0,\$\.jsx\)\((\w+),\{value:e\.value,title:m\(e\),children:f\(e\.label\)\}/.exec(source);
 if(!items)throw Error('0.1.14 usage segmented item drift');
 const itemsComp=items[1];
 const root=/export\{(\w+) as component\};/.exec(source);
 if(!root)throw Error('0.1.14 usage root export drift');
 const rootName=root[1];
 const prefs=/var (\w+)=`t3code:usage-page-preferences:v1`/.exec(source);
 if(!prefs)throw Error('0.1.14 usage preferences drift');
 const prefsVar=prefs[1];
 const readFn=new RegExp('function (\\w+)\\(\\)\\{try\\{return \\w+\\('+escapeRe(prefsVar)+',').exec(source);
 const saveFn=new RegExp('function (\\w+)\\(e\\)\\{try\\{\\w+\\('+escapeRe(prefsVar)+',e,').exec(source);
 if(!readFn||!saveFn)throw Error('0.1.14 usage preferences accessor drift');
 const currencyChild=`(0,${jsxNs}.jsx)(__T3CurrencyToggle,{})`;
 const edits=[
  [group.index,group.index+groupText.length,groupText.replace(`children:[${periodVar},${metricVar},${refreshVar}]`,`children:[${periodVar},${metricVar},${currencyChild},${refreshVar}]`)],
 ];
 let code=source;
 for(const [a,b,repl] of edits.sort((x,y)=>y[0]-x[0]))code=code.slice(0,a)+repl+code.slice(b);
 code+=`
function __T3CurrencyToggle(){
 const store=globalThis.__t3QuotaUi;
 const[,tick]=(0,${reactNs}.useState)(0);
 (0,${reactNs}.useEffect)(()=>{if(!store?.subscribe)return;return store.subscribe(()=>tick(x=>x+1))},[]);
 const cur=typeof store?.isCny==='function'&&store.isCny()?'CNY':'USD';
 const button=(value,label,title,active)=>(0,${jsxNs}.jsx)('button',{type:'button','aria-pressed':active,'aria-label':label,title,className:'inline-flex h-6 min-w-7 items-center justify-center rounded-md px-1.5 text-xs font-medium '+(active?'bg-background text-foreground shadow-xs':'text-muted-foreground hover:text-foreground'),onClick:()=>{if(store)store.setCurrency(value);try{setTimeout(()=>location.reload(),60)}catch{}},children:label},value);
 return (0,${jsxNs}.jsxs)('div',{role:'group','aria-label':'显示货币',className:'flex shrink-0 items-center gap-0.5 rounded-lg bg-muted/70 p-0.5',children:[button('CNY','\u00a5','人民币（按参考汇率换算）',cur==='CNY'),button('USD','$','美元（官方原值）',cur==='USD')]});
}
export function __t3SelectNativeLimits(){${saveFn[1]}({...${readFn[1]}(),metric:"limits"});}\n`;
 return {code,report:{reactNs,jsxNs,headerGroup:groupVar,period:periodVar,metric:metricVar,refresh:refreshVar,toggleGroup:toggleGroupComp,item:itemsComp,root:rootName,prefs:prefsVar,read:readFn[1],save:saveFn[1]}};
}

export function adaptFormatter014(source){
 const usd=/(\w+)=new Intl\.NumberFormat\(`en-US`,\{style:`currency`,currency:`USD`,minimumFractionDigits:2,maximumFractionDigits:2\}\)/.exec(source);
 if(!usd)throw Error('0.1.14 USD formatter drift');
 const factory=new RegExp('function (\\w+)\\(e,t\\)\\{if\\(e===`en-US`\\)return t\\?'+escapeRe(usd[1])+':').exec(source);
 if(!factory)throw Error('0.1.14 formatter factory drift');
 const factoryName=factory[1];
 let code=source;
 code=code.replace(factory[0],`function __t3F0(e,t){if(e===\`en-US\`)return t?${usd[1]}:`);
 code+=`
var __t3CnyFmt=new Intl.NumberFormat(\`zh-CN\`,{style:\`currency\`,currency:\`CNY\`,minimumFractionDigits:2,maximumFractionDigits:2});
function __t3CnyOn(){return globalThis.__t3QuotaUi?.isCny?.()===true}
function __t3CnyRate(){const r=globalThis.__t3QuotaUi?.getRate?.();return Number.isFinite(r)&&r>0?r:7.25}
function ${factoryName}(e,t){
 if(t&&__t3CnyOn())return {format:(v)=>__t3CnyFmt.format((Number.isFinite(v)?v:0)*__t3CnyRate())};
 return __t3F0(e,t);
}
`;
 return {code,report:{usdFormatter:usd[1],factory:factoryName}};
}
