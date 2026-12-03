// 0.1.13 usage-page currency port: reuse the pinned upstream transform, rebind 0.1.13 anchors.
import vm from 'node:vm';
import {pinnedCostSource,buildCostHelpers} from './source-cost-port.mjs';
export function portNativeCost013(original){
 if(original.includes('__T3UsageRootWrapper'))throw Error('Pristine input required');
 const upstream=pinnedCostSource().getText();
 const start=upstream.indexOf('// 2. Inject Currency'),end=upstream.indexOf('// 4. Chart Hover Tooltip:');
 if(start<0||end<=start)throw Error('0.1.13 cost transform boundary changed');
 const transform=new vm.Script('(function(src){let out=src;'+upstream.slice(start,end)+'return out;})').runInNewContext({},{timeout:2000});
 let output=transform(original);
 for(const marker of ['__t3RenderToolbarToggles','t3-usage-yaxis','t3-usage-xaxis'])if(!output.includes(marker))throw Error('0.1.13 cost transform missed: '+marker);
 // 0.1.13 keeps the selected breakdown in [v,y] slots.
 const breakdown=/\[(\w+),(\w+)\]=\(0,\w+\.useState\)\(`model`\)/.exec(output);
 if(!breakdown)throw Error('0.1.13 breakdown state drift');
 output=output.replace(breakdown[0],`[${breakdown[1]},${breakdown[2]}]=__t3UseSavedBreakdown()`);
 // Compact (footer-positioned) toolbar variant when the native class is a hoisted constant.
 if(!output.includes('__t3RenderToolbarToggles(!0)')){
  const toolbar=/__t3RenderToolbarToggles\(!1\)/.exec(output);
  if(!toolbar)throw Error('0.1.13 toolbar insertion drift');
  output=output.slice(0,toolbar.index)+'__t3RenderToolbarToggles(!0)'+output.slice(toolbar.index+'__t3RenderToolbarToggles(!1)'.length);
 }
 const footer='var Wr=xr;export{Wr as component};';
 if(output.split(footer).length!==2)throw Error('0.1.13 usage root export drift');
 const wrapper=`${buildCostHelpers({reactNs:'Z',jsxNs:'$',toggleGroupIdent:'We',toggleItemIdent:'Ge'})}
function __T3UsageRootWrapper(props){
 const [snap,setSnap]=(0,Z.useState)(()=>[__t3UsageCny(),__t3UsageRate()].join(":"));
 (0,Z.useEffect)(()=>globalThis.__t3QuotaUi?.subscribe(()=>setSnap([__t3UsageCny(),__t3UsageRate()].join(":"))),[]);
 return (0,$.jsx)(xr,{...props},snap);
}
var Wr=__T3UsageRootWrapper;export{Wr as component};`;
 output=output.replace(footer,wrapper);
 for(const token of ['setLang','__langSeg','__t3UsageZh','openCacheCleaner','__t3UseSavedEnvIds'])if(output.includes(token))throw Error('Excluded feature present: '+token);
 return output;
}
export function attachLimitsNavigation013(source){
 for(const a of ['t3code:usage-page-preferences:v1','function lr(){','function ur(e){'])if(!source.includes(a))throw Error('0.1.13 usage preferences drift: '+a);
 if(source.includes('__t3SelectNativeLimits'))return source;
 return source+'\nexport function __t3SelectNativeLimits(){ur({...lr(),metric:"limits"});}\n';
}
