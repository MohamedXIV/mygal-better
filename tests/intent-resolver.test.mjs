import test from 'node:test';
import assert from 'node:assert/strict';
import { buildDialogueContext, resolveIntent, validateIntentCatalog } from '../src/narrative/intent-resolver.js';
import { createSocialMemory, recordEvent, rememberAssertion } from '../src/narrative/social-memory.js';

const base = {id:'answer', act:'answer', speakers:['roxy'], channels:['sms','in_person'], continuity:{topic:'work', after:'player_work'}, weight:1, lines:{en:'Okay, Milo.',ar:'ماشي يا ميلو.'}};
const make = (id, fields={}) => ({ ...base, id, ...fields });
const choice = (candidates, context, seed='home') => resolveIntent(candidates, context, seed);
const state = () => ({socialMemory:createSocialMemory(), clock:{day:3,minutes:50}, npcNeeds:{roxy:{social:15}}, needs:{}, lumi:{state:'light'}});
const ctx = (s, fields={}) => buildDialogueContext(s, {speaker:'roxy', listeners:['milo'], channel:'sms', topic:'work', previousId:'player_work', turn:2, history:[], ...fields});
function memory(s, {id='event', witnesses=['roxy','milo'], value=true, mode='observation', day=1, observers=witnesses}={}) {
  assert.equal(recordEvent(s.socialMemory, {id, kind:'test', location:'apartment', actor:'milo', participants:['milo','roxy'], witnesses, day, minute:3, assertion:{key:'worked',value,mode}}), true);
  for (const observer of observers) assert.equal(rememberAssertion(s.socialMemory, observer, id, 95), true);
}
const fact = {key:'worked',value:true,mode:'observation'};
const reject = (r,id,reason) => assert.ok(r.trace.some(t=>t.id===id&&t.reasons?.includes(reason)));

test('requires observation, not a claim, and does not place private values in trace', () => {
  const s=state(); memory(s,{mode:'claim'});
  const r=choice([make('fact',{knowledge:fact, weight:1000}), make('plain')], ctx(s));
  assert.equal(r.selected.id, 'plain'); reject(r,'fact','knowledge');
  assert.equal('score' in r.trace.find(t=>t.id==='fact'), false);
  const hedged=make('hedged',{act:'express_doubt', knowledge:{...fact,mode:'claim'}});
  assert.equal(choice([hedged],ctx(s)).selected.id,'hedged');
  assert.equal(choice([make('unhedged',{knowledge:{...fact,mode:'claim'}})],ctx(s)).selected,null);
});

test('every recipient must have witnessed the same evidence as the speaker', () => {
  const s=state(); memory(s);
  const c=make('fact',{knowledge:fact});
  assert.equal(choice([c],ctx(s)).selected.id,'fact');
  const other=choice([c],ctx(s,{listeners:['milo','mira'],channel:'in_person'}));
  assert.equal(other.selected,null); reject(other,'fact','privacy');
  assert.equal(JSON.stringify(ctx(s,{listeners:['milo','mira'],channel:'in_person'})).includes('worked'),false);
  memory(s,{id:'separate', witnesses:['mira'], observers:['mira'],day:2});
  reject(choice([c],ctx(s,{listeners:['milo','mira'],channel:'in_person'})),'fact','privacy');
});

test('contradictory newer observations supersede older assertions, and ties fail closed', () => {
  const s=state(); memory(s); memory(s,{id:'later',day:2,value:false});
  const c=make('fact',{knowledge:fact});
  reject(choice([c],ctx(s)),'fact','knowledge');
  memory(s,{id:'same_time',day:2,value:true});
  reject(choice([c],ctx(s)),'fact','knowledge');
});

test('checks channel, participant capability, continuity, audience, and cooldown before ranking', () => {
  const s=state();
  const c=make('line',{cooldown:3, audience:['milo']});
  assert.equal(choice([c],ctx(s,{turn:7,history:[{id:'line',turn:4}]})).selected.id,'line');
  for (const [f,reason] of [
    [{channel:'knock'},'channel'], [{listeners:['lumi']},'channel'],
    [{listeners:['milo','mira'],channel:'in_person'},'audience'],
    [{listeners:[]},'participants'], [{previousId:'player_home'},'continuity'],
    [{turn:7,history:[{id:'line',turn:5}]},'cooldown'],
  ]) reject(choice([c],ctx(s,f)),'line',reason);
});

test('near-top seeded choice is replayable, stable under catalog reorder and includes ranking trace', () => {
  const s=state(), before=structuredClone(s), context=ctx(s);
  const a=make('a',{preferGoal:'seek-company'}), b=make('b'), c=make('c',{weight:20, continuity:undefined});
  const pool=[a,b,c], frozen=structuredClone(pool);
  const r=choice(pool,context,'turn-22');
  assert.deepEqual(r,choice([c,b,a],context,'turn-22'));
  assert.equal(r.trace.find(t=>t.id==='a').components.urgency>0,true);
  assert.equal(r.trace.find(t=>t.id==='c').chance,0);
  assert.deepEqual(new Set(Array.from({length:100},(_,i)=>choice(pool,context,'seed-'+i).selected.id)),new Set(['a','b']));
  assert.deepEqual(s,before); assert.deepEqual(pool,frozen);
  assert.ok(Object.isFrozen(context));
});

test('validates paired language IDs and declared slots and renders both languages', () => {
  const valid=make('template',{
    lines:{en:'See you at {place}, {name}!',ar:'يا {name}، أشوفك في {place}!'},
    slots:{place:{en:'home',ar:'البيت'},name:{en:'Milo',ar:'ميلو'}}
  });
  assert.deepEqual(validateIntentCatalog([valid]),[]);
  assert.deepEqual(choice([valid],ctx(state())).selected.lines,{en:'See you at home, Milo!',ar:'يا ميلو، أشوفك في البيت!'});
  const wrong=make('template',{...valid, lines:{en:'{place}',ar:'{secret}'}});
  assert.ok(validateIntentCatalog([valid,wrong]).some(e=>e.code==='duplicate-id'));
  assert.ok(validateIntentCatalog([wrong]).some(e=>e.code==='locale-slots'));
  assert.ok(validateIntentCatalog([make('missing',{lines:{en:'No Arabic'}})]).some(e=>e.code==='locale-line'));
  assert.equal(choice([valid,wrong],ctx(state())).selected,null);
});

test('future events cannot inform a turn during replay or rollback', () => {
  const s=state(); memory(s,{day:3});
  s.clock={day:2,minutes:100};
  reject(choice([make('fact',{knowledge:fact})],ctx(s)),'fact','knowledge');
  s.clock={day:3,minutes:3};
  assert.equal(choice([make('fact',{knowledge:fact})],ctx(s)).selected.id,'fact');
});

test('Lumi facets are validated and enforced before ranking, not just a score preference', () => {
  const s=state(); s.lumi.state='fire';
  const c=make('lumi.light',{speakers:['lumi'],channels:['in_person'],facets:['light'],weight:1000});
  const f=make('lumi.fire',{speakers:['lumi'],channels:['in_person'],facets:['fire']});
  const context=ctx(s,{speaker:'lumi',channel:'in_person'});
  const r=choice([c,f],context);
  reject(r,c.id,'facet'); assert.equal(r.selected.id,f.id);
  assert.ok(validateIntentCatalog([make('wrong',{facets:['fire']})]).some(e=>e.code==='facet-metadata'));
  assert.ok(validateIntentCatalog([{...f,facets:['unknown']}]).some(e=>e.code==='facet-metadata'));
  assert.ok(validateIntentCatalog([{...f,facets:[]}]).some(e=>e.code==='facet-metadata'));
  s.lumi.state='light';
  assert.equal(choice([c,f],ctx(s,{speaker:'lumi',channel:'in_person'})).selected.id,c.id);
  assert.equal(context.facet,'fire'); // prior immutable snapshot
});
