import test from 'node:test';
import assert from 'node:assert/strict';
import { runRelationshipSlice } from '../src/dev/relationship-lab.js';

test('relationship lab replays the runtime lifecycle, reloads and exposes scoped receipts',()=>{
  const result=runRelationshipSlice();
  assert.deepEqual(result,runRelationshipSlice());
  assert.equal(result.phase,'kept');
  assert.deepEqual(result.trace.map(x=>x.topic),['quiet-company','n3-space',null,'n3-release','n3-offer','n3-check-in']);
  assert.equal(result.trace[2].policy,'active-boundary');
  assert.equal(result.trace[2].held,true);
  assert.equal(result.trace[2].delivered,false);
  assert.equal(result.trace[3].held,false);
  assert.deepEqual(result.relationships,[{from:'roxy',to:'lumi',dimension:'comfort',value:53}]);
  assert.equal(result.trace.filter(x=>x.receipt&&x.receipt.before!==x.receipt.after).length,1);
  assert.ok(result.trace.flatMap(x=>x.turns).every(t=>t.en&&t.ar));
});
test('relationship lab exercises held, declined, cancelled and quarantined alternatives',()=>{
  for(const outcome of ['held','declined','cancelled','quarantined']){
    const r=runRelationshipSlice({outcome});
    assert.equal(r.held,['held','quarantined'].includes(outcome));
    assert.equal(r.phase,outcome==='held'?'space':outcome==='quarantined'?'unknown':outcome);
    assert.equal(r.status,outcome==='quarantined'?'quarantined':'ok');
    assert.equal(r.relationships.length,outcome==='quarantined'?0:1);
  }
});
test('relationship lab never grants absent actors private dialogue, event receipts or relationships',()=>{
  for(const observer of ['milo','mira']){
    const r=runRelationshipSlice({observer});
    assert.deepEqual(r.relationships,[]);assert.deepEqual(r.events,[]);
    assert.ok(r.trace.every(x=>x.turns.length===0&&x.receipt===null));
  }
  const r=runRelationshipSlice({observer:'lumi'});
  assert.deepEqual(r.relationships,[]);assert.ok(r.events.length>0);
  assert.ok(r.trace.every(x=>x.receipt===null));
  assert.ok(r.trace.some(x=>x.turns.length===2));
});
test('relationship lab resolves actual facet-specific lines and rejects unsupported configuration',()=>{
  for(const facet of ['light','flicker','fire']){
    const r=runRelationshipSlice({facet});
    assert.equal(r.trace[1].turns[1].contentId,'n3.lumi.n3-space.'+facet);
  }
  assert.deepEqual(runRelationshipSlice({outcome:'invalid',facet:'invalid',observer:'invalid'}),runRelationshipSlice());
});
