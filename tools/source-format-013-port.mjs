// 0.1.13 currency formatter: the native bundle resolves a formatter per locale, so wrap it.
export function adaptNativeCurrencyFormatter013(original){
 if(original.includes('__t3CnyFmt'))return original;
 const fn=/(^|[\n;])function g\(([\w$]+),([\w$]+)\)\{/.exec(original);
 if(!fn)throw Error('0.1.13 locale formatter drift');
 let out=original.replace(fn[0],`${fn[1]}function __t3G0(${fn[2]},${fn[3]}){`);
 out+=`
var __t3CnyFmt=new Intl.NumberFormat(\`zh-CN\`,{style:\`currency\`,currency:\`CNY\`,minimumFractionDigits:2,maximumFractionDigits:2});
function __t3Cny(){return globalThis.__t3QuotaUi?globalThis.__t3QuotaUi.isCny():!1}
function __t3Rate(){return globalThis.__t3QuotaUi?globalThis.__t3QuotaUi.getRate():7.25}
function g(${fn[2]},${fn[3]}){
 if(${fn[3]}&&__t3Cny())return {format:(v)=>__t3CnyFmt.format((Number.isFinite(v)?v:0)*__t3Rate())};
 return __t3G0(${fn[2]},${fn[3]});
}
`;
 return out;
}
