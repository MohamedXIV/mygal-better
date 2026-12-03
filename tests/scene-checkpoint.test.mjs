import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { compileInkSources } from '../tools/compile_ink.mjs';
import { createInkAdapter } from '../src/narrative/ink-adapter.js';
import { makeSceneCheckpoint, restoreSceneCheckpoint } from '../src/narrative/scene-checkpoint.js';
import { createSaveRepository } from '../src/persistence/save-repository.js';
import { createInitialState } from '../src/simulation/state.js';
import { applyStoryEffect } from '../src/simulation/effects.js';

const { Story } = createRequire(import.meta.url)('../node_modules/inkjs/dist/ink-full.js');
const payload = compileInkSources();
const make = () => createInkAdapter({ Story, payload });
const storage = () => {
  const map = new Map();
  return { map, repo: createSaveRepository(() => ({getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v)}), ()=>'fixed') };
};

function stepToChoice(adapter) {
  for (let i=0;i<30;i++) {
    const step=adapter.nextStep();
    if (step.choices?.length) return step;
  }
  throw new Error('No choices reached');
}

test('optional scene is saved in one envelope with migrated state and old slots remain readable', () => {
  const {repo,map}=storage();
  const state=createInitialState(), adapter=make();
  adapter.start('en','a1_1_ordinary_day',state);
  const step=adapter.nextStep();
  const scene=makeSceneCheckpoint(adapter,{currentSpeaker:'narrator',currentExpr:'neutral',fullText:step.text,pendingChoices:[]});
  assert.equal(repo.saveSlot('auto',state,scene),true);
  assert.deepEqual(JSON.parse(map.get('mygal_save_v2_auto')),{savedAt:'fixed',state,scene});
  assert.deepEqual(repo.readGame('auto'),{state,scene});
  assert.equal(repo.saveSlot('1',state),true);
  assert.equal(repo.readGame('1').scene,null);
  assert.equal(repo.saveSlot('auto',state),true);
  assert.equal(Object.hasOwn(JSON.parse(map.get('mygal_save_v2_auto')),'scene'),false);
});

test('both languages restore choices and already-consumed relationship effects without replay', () => {
  for(const lang of ['en','ar']) {
    const {repo}=storage();
    const state=createInitialState(), adapter=make();
    adapter.start(lang,'a1_1_ordinary_day',state);
    const choice=stepToChoice(adapter);
    const presenter={currentSpeaker:'roxy',currentExpr:'teasing',fullText:'previous line',pendingChoices:choice.choices};
    const scene=makeSceneCheckpoint(adapter,presenter);
    repo.saveSlot('auto',state,scene);
    const resumed=make(), loaded=repo.readGame('auto');
    const restored=restoreSceneCheckpoint(resumed,loaded.scene);
    assert.deepEqual(restored.choices,choice.choices);
    resumed.choose(0);
    let applied=0, line;
    for(let i=0;i<20;i++){
      line=resumed.nextStep();
      for(const tag of line.tags||[]) if(tag.startsWith('effect:')){
        applyStoryEffect(loaded.state,{unlockedEndings:[]},tag.slice(7));
        applied++;
      }
      if(applied>=2) break;
    }
    assert.equal(loaded.state.relationships.roxy.affection,71);
    assert.equal(loaded.state.relationships.roxy.trust,64);
    loaded.state.narrative.backlog.push({speaker:'Milo',text:line.text});
    const after=makeSceneCheckpoint(resumed,{currentSpeaker:'milo',currentExpr:'smiling',fullText:line.text,pendingChoices:[]});
    repo.saveSlot('auto',loaded.state,after);
    const fresh=make(), saved=repo.readGame('auto');
    assert.equal(restoreSceneCheckpoint(fresh,saved.scene).text,line.text);
    assert.deepEqual(saved.state,loaded.state);
    assert.deepEqual(fresh.nextStep(),resumed.nextStep());
    assert.equal(saved.state.narrative.backlog.length,1);
    assert.equal(saved.state.relationships.roxy.affection,71);
  }
});

test('invalid revision, presenter or fabricated pending choices fail before replacing active Ink', () => {
  const adapter=make(); adapter.start('en','a1_1_ordinary_day',createInitialState());
  const step=stepToChoice(adapter);
  const saved=makeSceneCheckpoint(adapter,{currentSpeaker:'roxy',currentExpr:'teasing',fullText:'line',pendingChoices:step.choices});
  for (const bad of [
    {...saved,ink:{...saved.ink,revision:'invalid'}},
    {...saved,presenter:{...saved.presenter,speaker:'unknown'}},
    {...saved,presenter:{...saved.presenter,choices:[{index:0,text:'fake'}]}},
  ]) {
    assert.throws(()=>restoreSceneCheckpoint(adapter,bad));
    assert.deepEqual(adapter.nextStep(),step);
  }
});
