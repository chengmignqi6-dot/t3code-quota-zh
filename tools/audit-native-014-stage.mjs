// Offline 0.1.14 candidate audit. No installation or release writes.
import fs from 'node:fs';import path from 'node:path';import {createRequire}from'node:module';import {isDeepStrictEqual}from'node:util';import {sha256,parseAsar,repack,assertDiff,integrity}from'./asar.mjs';
const require=createRequire(import.meta.url),ts=require('../work/source-build-deps/node_modules/typescript');
export const NATIVE014_ORIGINAL='c4f39ab47fbef6984e504ccddbdeb40d85e00d9b3464bb0d9265e172df6b2836';
export const NATIVE014_TARGETS=Object.freeze(['index.html',...['t3-original-telemetry.js','t3-original-runtime.js','ThreadRouteView-DndkhCBu.js','ProviderModelPicker-D5PQscdk.js','_chat.usage-BYQR0xZi.js','issuePresentation-B5GmOMfm.js','t3-original-source.css'].map(n=>'assets/'+n)]);
export function auditNative014(original,{stage='work/source-port/native-stage-0.1.14',pristine='work/pristine-0.1.14/apps/server/dist/client'}={}){
 if(sha256(original)!==NATIVE014_ORIGINAL)throw Error('Exact original 0.1.14 required');
 const provenance=JSON.parse(fs.readFileSync(path.join(stage,'provenance.json'),'utf8'));
 if(provenance.nativeVersion!=='0.1.14'||provenance.nativeCommit!=='c0eed7328db2'||provenance.files.length!==7)throw Error('Invalid stage profile');
 const expected=new Map([...provenance.files.map(f=>['assets/'+f.name,f.sha256]),['index.html',provenance.index.sha256]]);
 if(expected.size!==8||[...expected.keys()].some(p=>!NATIVE014_TARGETS.includes(p)))throw Error('Unexpected stage targets');
 const changes=new Map(),checkedImports=[];
 for(const [name,hash]of expected){
  const bytes=fs.readFileSync(path.join(stage,name));if(sha256(bytes)!==hash)throw Error('Stage hash mismatch: '+name);
  changes.set('apps/server/dist/client/'+name,bytes);
  if(!name.endsWith('.js'))continue;
  const sf=ts.createSourceFile(name,bytes.toString(),99,true,1);if(sf.parseDiagnostics.length)throw Error('Syntax: '+name);
  for(const s of sf.statements){
   if(!ts.isImportDeclaration(s))continue;
   const spec=s.moduleSpecifier.text;if(!spec.startsWith('./'))throw Error('Unexpected external import: '+spec);
   const relative=path.posix.join(path.posix.dirname(name),spec);
   const file=path.join(expected.has(relative)?stage:pristine,relative);
   if(!fs.existsSync(file))throw Error('Missing native import '+spec+' from '+name);
   const target=ts.createSourceFile(spec,fs.readFileSync(file,'utf8'),99,true,1),exports=new Set();
   for(const e of target.statements){
    if(ts.isExportDeclaration(e))for(const n of e.exportClause?.elements??[])exports.add(n.name.text);
    if(e.modifiers?.some(m=>m.kind===ts.SyntaxKind.ExportKeyword)){if(e.name)exports.add(e.name.text);if(ts.isVariableStatement(e))for(const n of e.declarationList.declarations)exports.add(n.name.getText(target));}
   }
   for(const n of s.importClause?.namedBindings?.elements??[]){const wanted=n.propertyName?.text??n.name.text;if(!exports.has(wanted))throw Error('Unbound native export: '+spec+' '+wanted+' from '+name);}
   checkedImports.push({from:name,to:spec});
  }
 }
 const candidate=repack(original,changes);assertDiff(original,candidate,changes);
 const before=parseAsar(original),after=parseAsar(candidate);
 function directories(h){const rows=new Map();function visit(n,p){if(!n.files)return;const{files,...meta}=n;rows.set(p,meta);for(const[k,v]of Object.entries(files))visit(v,p+'/'+k)}visit(h,'');return rows}
 const a=directories(before.header),b=directories(after.header);
 for(const[p,m]of a)if(!b.has(p)||!isDeepStrictEqual(m,b.get(p)))throw Error('Directory metadata changed');
 for(const[p,m]of b)if(!a.has(p)&&Object.keys(m).length)throw Error('New directory metadata');
 for(const[p,data]of changes){const n=after.entries.get(p);if(!isDeepStrictEqual(n.integrity,integrity(data,n.integrity.blockSize)))throw Error('Invalid candidate integrity');}
 return {candidate,changes,report:{version:'0.1.14',commit:'c0eed7328db2',original:sha256(original),candidate:sha256(candidate),frontendFiles:changes.size,backendBytes:'unchanged',metadata:'unchanged',integrity:'verified',nativeImports:checkedImports,installed:false,visualVerification:false}};
}
