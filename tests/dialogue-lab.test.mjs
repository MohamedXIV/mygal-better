import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { compileInkSources } from '../tools/compile_ink.mjs';
import { createInkAdapter } from '../src/narrative/ink-adapter.js';
import { inspectDialogue, runDialogueSlice, validateLabContent } from '../src/dev/dialogue-lab.js';
const require=createRequire(import.meta.url);
const {Story}=require('../node_modules/inkjs/dist/ink-full.js');
const compiled=compileInkSources();
const ink=()=>createInkAdapter({Story,payload:compiled});

test('seeded selection repeats deterministically and explores authored alternatives',()=>{
  const config={seed:'apartment-7',mode:'sms',evidence:'read'};
  assert.deepEqual(inspectDialogue(config),inspectDialogue(config));
  const variants=new Set();
  for(let i=0;i<64;i++){
    const x=inspectDialogue({...config,seed:'seed-'+i});
    variants.add(x.selected.id);
    assert.ok(x.selected.lines.en && x.selected.lines.ar);
  }
  assert.equal(variants.size,2);
});

test('private evidence is never promoted to public knowledge, and no digital Lumi candidate works',()=>{
  const run=(evidence,presence)=>inspectDialogue({seed:'A',mode:'recall',evidence,presence});
  assert.equal(run('read','pair').selected.id,'knock.roxy.work');
  assert.equal(run('unread','pair').selected,null);
  assert.ok(run('unread','pair').trace[0].reasons.includes('knowledge'));
  assert.equal(run('read','mira').selected,null);
  assert.equal(run('read','lumi').selected,null);
  assert.ok(run('read','lumi').trace[0].reasons.includes('channel'));
});

test('runs the real SMS, Knock, paused group and localized Ink route without using game storage',()=>{
  const options={ink,groupChoice:'group.silent',ending:0};
  for (const seed of ['afternoon','rain','tea']){
    const x=runDialogueSlice({...options,seed});
    assert.ok(x.timeline.some(e=>e.id==='knock.first'));
    assert.ok(x.timeline.some(e=>e.id==='group.paused'));
    assert.ok(x.timeline.some(e=>e.id==='storylet.complete'));
    assert.equal(x.comfortChange,2);
    assert.equal(x.ink.en.choices.length,2);
    assert.equal(x.ink.ar.choices.length,2);
    assert.equal(x.turns.filter(t=>t.channel==='knock').length,4);
    assert.equal(x.turns.filter(t=>t.channel==='in_person').length,4);
    assert.equal(x.lumiSawPrivateClaim,false);
  }
  assert.equal(runDialogueSlice({...options,ending:1}).comfortChange,0);
  assert.equal(runDialogueSlice({...options,facet:'fire'}).ink,null);
});

test('checks all authored catalogs and Ink references, including bilingual branches',()=>{
  const sources=Object.fromEntries(['en','ar'].map(lang=>[lang,readFileSync(new URL('../story/'+lang+'/mygal.ink',import.meta.url),'utf8')]));
  assert.deepEqual(validateLabContent(sources),[]);
  assert.ok(validateLabContent({...sources,ar:sources.ar.replace('=== storylet_dusk_window ===','=== renamed ===')}).some(e=>e.includes('storylet_dusk_window')));
});

test('Lab independently previews the group facet and the later storylet facet',()=>{
  const fire=runDialogueSlice({ink,groupFacet:'fire',facet:'fire'});
  assert.ok(fire.turns.some(t=>t.contentId==='group.lumi.window.fire'));
  assert.ok(fire.turns.some(t=>t.contentId==='group.lumi.accept.fire'));
  assert.equal(fire.ink,null);
  const flicker=runDialogueSlice({ink,groupFacet:'flicker',facet:'light'});
  assert.ok(flicker.turns.some(t=>t.contentId==='group.lumi.window.flicker'));
  assert.ok(flicker.ink);
  assert.equal(flicker.lumiSawPrivateClaim,false);
});
