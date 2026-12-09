// 0.1.15 wrapper: same pinned telemetry UI, current native router, no backend mutations.
import {useMemo,useCallback,useEffect} from 'react';
import {oS as useNativeNavigate} from './collapsible-DDFZ63O2.js';
import {ComposerTelemetryStrip} from '@source/cards';
import {__T3TelemetryPill} from '@source/summary';
import {originalSummaryProps} from './original-summary-props.mjs';
import {deriveTurnTelemetryIndex,lookupTurnTelemetry,countThreadToolCalls} from '@source/metrics';
import {createNativeTelemetryReader} from './native-telemetry-bridge.mjs';
const readTelemetry=createNativeTelemetryReader({deriveTurnTelemetryIndex,lookupTurnTelemetry,countThreadToolCalls});
export function NativeComposerTelemetry({projection,contextWindow,isWorking,activeRunId,providerInstanceId,activeModel,providers,sources}){
 const data=useMemo(()=>readTelemetry({projection,contextWindow,isWorking,activeRunId}),[projection,contextWindow,isWorking,activeRunId]);
 useEffect(()=>{globalThis.__t3QuotaUi?.setQuotaContext?.(providers,sources)},[providers,sources]);
 const navigate=useNativeNavigate();
 const openLimits=useCallback(async()=>{try{document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}))}catch{}const page=await import('./_chat.usage-C6-RD2EI.js');page.__t3SelectNativeLimits();void navigate({to:'/usage'});},[navigate]);
 const summary=originalSummaryProps(data);
 return <ComposerTelemetryStrip {...data} summary={summary?<__T3TelemetryPill {...summary}/>:null} providerInstanceId={providerInstanceId} activeModel={activeModel} providers={providers} sources={sources} onOpenUsageLimits={openLimits}/>;
}
