// DAIRY 24HR V1.0 — original 24-hour narrative state machine, independent of legacy versions.
// Based on the user's V3.1 source story, not on RE:BORN's unrelated daily market loop.
import {SCENES,RANDOM_EVENTS,MILK_VARIANTS,ENDINGS,CHAPTERS} from './story.mjs';
export function newGame(mode='standard',seed=Date.now()){
 const intSeed=Math.abs(Math.floor(seed))||17;
 const variant=MILK_VARIANTS[intSeed%MILK_VARIANTS.length];
 const shuffle=(arr,k)=>arr.map((v,i)=>({v,score:(Math.imul(intSeed+i*19889,k)+1013904223)>>>0})).sort((a,b)=>a.score-b.score).map(x=>x.v);
 const big=["R09","R12","R15","R17","R18","R19","R21"];
 const main=shuffle(RANDOM_EVENTS.filter(e=>big.includes(e.id)),1009)[0];
 const minors=shuffle(RANDOM_EVENTS.filter(e=>!big.includes(e.id)&&e.id!=="R24"),7531).slice(0,2);
 const events=[main,...minors];
 const eventAt=[SCENES.findIndex(x=>x.id==='CH03-S06'),SCENES.findIndex(x=>x.id==='CH04-S03'),SCENES.findIndex(x=>x.id==='CH08-S03')];
 return {schema:1,mode,seed:intSeed,variant:variant.id,index:0,day:1,metres:{quality:55,cow:58,trust:54,stamina:86},
 record:0,coordination:0,riskControlled:0,unsafeAttempts:0,hardRedline:false,
 choices:{},notes:[],dialogueRead:{},cleared:[],events:events.map((e,i)=>({...e,at:eventAt[i],seen:false})),
 checkpoints:[],eventActive:null,ended:false,ending:null,lastAction:null,startedAt:new Date().toISOString()};
}
export function currentScene(state){return SCENES[Math.max(0,Math.min(SCENES.length-1,state.index))]}
export function currentChapter(state){return CHAPTERS[currentScene(state).chapter]}
export function modeLabel(mode){return {standard:'寫實標準日',challenge:'崩潰值班日',expert:'專業挑戰日'}[mode]||'寫實標準日'}
export function gameClock(state){return currentScene(state)?.time||'04:00'}
export function getVariant(state){return MILK_VARIANTS.find(x=>x.id===state.variant)||MILK_VARIANTS[3]}
export function choose(state,option=0){
 if(state.ended||state.eventActive)return {ok:false,message:'這個階段不能作答'};
 const scene=currentScene(state);if(!scene?.decision)return {ok:false,message:'這個場景不需要選擇'};
 const list=scene.decision.choices;const entry=list[option];
 if(!entry)return {ok:false,message:'無效選項'};
 const [text,kind,points]=entry;
 state.choices[scene.id]={option,text,kind,points};
 if(option===0){
  state.record++;
  state.metres.trust=Math.min(100,state.metres.trust+Math.max(1,points));
  if(['evidence','handover','milk'].includes(kind))state.metres.quality=Math.min(100,state.metres.quality+3);
  if(['cow','care','feed'].includes(kind))state.metres.cow=Math.min(100,state.metres.cow+3);
  if(['riskControl','milk'].includes(kind))state.riskControlled++;
  if(['handover','people'].includes(kind))state.coordination++;
  if(kind==='people'||kind==='care'||kind==='fatigue')state.metres.stamina=Math.min(100,state.metres.stamina+4);
  return {ok:true,blocked:false,message:'已記錄。關鍵是留下事實、責任人與後續追蹤，不是把事情假裝一次解決。'};
 }
 state.unsafeAttempts++;
 state.metres.stamina=Math.max(12,state.metres.stamina-3);
 state.metres.trust=Math.max(10,state.metres.trust-5);
 if(kind==='hardRisk'||kind==='risk'){
  state.riskControlled=Math.max(0,state.riskControlled-1);
  if(kind==='hardRisk')state.hardRedline=true;
 }
 state.notes.push({scene:scene.id,type:'correction',text:'錯誤處置已被系統阻止：'+text});
 return {ok:false,blocked:true,message:kind==='hardRisk'?'🛑 高風險操作已被阻止，不能自行處置。請回頭採取有授權、可追溯的做法。':'這樣可能造成紀錄或交班缺漏。可以回頭重新選擇，不必把猜測當成結論。'};
}
export function eventForNow(state){
 if(state.ended)return null;
 if(state.eventActive)return state.eventActive;
 const e=state.events.find(x=>!x.seen&&x.at===state.index);
 if(e){state.eventActive=e.id;return e.id;}
 return null;
}
export function resolveEvent(state,resolution){
 const e=state.events.find(x=>x.id===state.eventActive);
 if(!e)return {ok:false,message:'目前沒有待處理事件'};
 const safe=resolution!=='ignore';
 e.seen=true;e.choice=safe?'log':'ignore';
 if(safe){state.riskControlled++;state.record++;state.metres.trust=Math.min(100,state.metres.trust+3)}
 else {state.unsafeAttempts++;state.metres.trust=Math.max(5,state.metres.trust-4);}
 state.notes.push({scene:currentScene(state).id,type:e.id,text:e.title+"："+(safe?"已留下可追溯紀錄與責任人":"需補正後才能交班")});
 state.eventActive=null;
 return {ok:true,message:safe?'事件已完成分流及記錄；專業處置仍由授權人員接手。':'已列入待補清單，避免把未知當成已解決。'};
}
export function next(state){
 if(state.ended)return false;
 const scene=currentScene(state);
 if(scene.decision&&!state.choices[scene.id])return false;
 if(state.eventActive)return false;
 if(!state.cleared.includes(scene.id))state.cleared.push(scene.id);
 if(state.index>=SCENES.length-1){state.ended=true;state.ending=evaluateEnding(state).id;return true;}
 state.index++;
 state.metres.stamina=Math.max(32,state.metres.stamina-(state.index%4===0?2:0));
 if(state.index===SCENES.findIndex(x=>x.id==='CH07-S01'))state.metres.stamina=Math.min(100,state.metres.stamina+24);
 if(state.index===SCENES.findIndex(x=>x.id==='CH08-S01'))state.metres.stamina=Math.min(100,state.metres.stamina+20);
 return true;
}
export function evaluateEnding(state){
 if(state.hardRedline||state.unsafeAttempts>=5)return ENDINGS[3];
 if(state.record<=5||state.unsafeAttempts>=3)return ENDINGS[2];
 if(state.record>=15&&state.coordination>=2&&state.riskControlled>=3)return ENDINGS[0];
 if(state.unsafeAttempts===0&&state.record>=9&&state.events.filter(e=>e.seen).length===0)return ENDINGS[4];
 return ENDINGS[1];
}
export function progress(state){return {done:state.cleared.length,total:SCENES.length,percent:Math.round(state.cleared.length/SCENES.length*100)}}
export function sceneTask(scene){
 const map={home:'查看生活提醒',gate:'確認進場動線',office:'翻閱交班與任務紀錄',parlor:'觀察擠乳流程',
  lactating:'巡視牛群',fresh:'記錄 Fresh 牛狀態',closeup:'安靜觀察待產區',calf:'核對犢牛照護卡',
  feed:'核對飼料批次及 TMR',water:'觀察飲水區',environment:'觀察風與牛群反應',tank:'核對冷卻與乳品紀錄',
  cip:'檢視 CIP 紀錄',manure:'巡視環保設施外圍'};
 return map[scene.station]||'與同事一起確認';
}
export function serialize(state){return JSON.stringify(state)}
export function restore(json){try{const s=JSON.parse(json);if(s?.schema===1&&Array.isArray(s?.cleared)&&s.index>=0&&s.index<SCENES.length)return s;}catch{}return null;}
