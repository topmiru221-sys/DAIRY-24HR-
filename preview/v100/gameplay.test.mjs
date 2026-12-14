// DAIRY 24HR V1.0 — real V3.1 story 44-stage regression smoke.
import assert from 'node:assert/strict';
import {SCENES,CHAPTERS,RANDOM_EVENTS,MILK_VARIANTS,ENDINGS} from './story.mjs';
import {newGame,currentScene,choose,next,evaluateEnding,eventForNow,resolveEvent,progress,restore,serialize} from './engine.mjs';
assert.equal(CHAPTERS.length,10);
assert.equal(SCENES.length,44);
assert.equal(new Set(SCENES.map(x=>x.id)).size,44);
assert.equal(RANDOM_EVENTS.length,24);
assert.equal(MILK_VARIANTS.length,4);
assert.equal(ENDINGS.length,5);
assert(SCENES.filter(x=>x.decision).length>=18);
for(const mode of ['standard','challenge','expert']){
 const state=newGame(mode,1234);
 for(let i=0;i<SCENES.length;i++){
  const scene=currentScene(state);
  const event=eventForNow(state);
  if(event){assert(resolveEvent(state,'log').ok);}
  if(scene.decision)assert(choose(state,0).ok,'safe branch at '+scene.id);
  assert(next(state),'next scene '+scene.id);
 }
 assert(state.ended);
 assert.equal(state.cleared.length,44);
 assert.equal(state.ending,'E01');
 assert.equal(progress(state).done,44);
 const loaded=restore(serialize(state));assert(loaded);
 assert.equal(loaded.ending,'E01');
}
const bad=newGame('challenge',123);
while(!bad.ended){
 const sc=currentScene(bad);
 if(eventForNow(bad))resolveEvent(bad,'log');
 if(sc.decision){
  if(sc.id==='CH01-S04'){assert.equal(choose(bad,1).blocked,true);assert(choose(bad,0).ok);}
  else assert(choose(bad,0).ok);
 }
 assert(next(bad));
}
assert.equal(bad.ending,'E04','safety redline must override high scores');
assert.equal(evaluateEnding(bad).id,'E04');
console.log('PASS 44 original V3.1 scenes; 19 decisions; 24 incident cards; 4 milk variants; all 3 modes; five endings; safety priority');
