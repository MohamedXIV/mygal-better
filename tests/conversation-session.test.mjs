import test from 'node:test';
import assert from 'node:assert/strict';
import { createConversation, appendTurn, queueTurn, readyTurn, pauseConversation, resumeConversation, readConversation, restoreConversations } from '../src/narrative/conversation-session.js';

const group={id:'living.1',channel:'in_person',topic:'afternoon',participants:['milo','roxy','lumi'],owner:'roxy'};
const first={id:'welcome',actor:'roxy',addressee:'lumi',contentId:'roxy.welcome', en:'Hi, Lumi.',ar:'أهلا يا لومي.',at:510};
const plan={id:'welcome.back',after:'welcome',notBefore:515};

test('retains distinct addressed listener and full room audience; outsiders see no transcript',()=>{
  const session=createConversation(group);
  assert.ok(session);
  assert.equal(appendTurn(session,first,'lumi'),true);
  assert.equal(readConversation(session,'mira'),null);
  const view=readConversation(session,'milo');
  assert.equal(view.history[0].addressee,'lumi');
  assert.deepEqual(view.history[0].audience,['milo','lumi']);
  view.history[0].audience.length=0;
  assert.equal(session.history[0].audience.length,2);
  assert.equal(appendTurn(session,{...first,id:'bad'},'milo'),false);
  assert.equal(createConversation({...group,channel:'sms'}),null);
  assert.equal(createConversation({...group,channel:'knock'}),null);
});

test('pending turn survives v3 serialization and an interruption, rechecking availability and audience',()=>{
  const a=createConversation(group);
  assert.equal(appendTurn(a,first,'lumi'),true);
  assert.equal(queueTurn(a,plan),true);
  assert.equal(pauseConversation(a),true);
  const [b]=restoreConversations(JSON.parse(JSON.stringify([a])));
  assert.deepEqual(b,a);
  assert.equal(readyTurn(b,{at:520,audience:['roxy','milo'],available:true}),null);
  assert.equal(resumeConversation(b),true);
  for(const opts of [{at:514},{available:false},{audience:['roxy','milo','mira']},{audience:['roxy']}]) {
    assert.equal(readyTurn(b,{at:515,audience:['roxy','milo'],available:true,...opts}),null);
  }
  assert.deepEqual(readyTurn(b,{at:515,audience:['roxy','milo'],available:true}),plan);
  const answer={id:plan.id,actor:'lumi',addressee:'roxy',contentId:'lumi.hello',en:'Hello!',ar:'أهلا!',at:515};
  assert.equal(appendTurn(b,{...answer,at:514},null),false);
  assert.equal(appendTurn(b,answer,null),true);
  assert.equal(b.pending,null);
  assert.equal(b.owner,null);
  assert.equal(appendTurn(b,answer,null),false);
});

test('rejects corrupted session transcripts and drops invalid pending turns without inventing witnesses',()=>{
  const s=createConversation(group);
  appendTurn(s,first,'lumi');
  const wrong=structuredClone(s);
  wrong.history[0].audience=['mira'];
  assert.deepEqual(restoreConversations([wrong]),[]);
  const [restored]=restoreConversations([{...s,pending:{...plan,after:'fake'}},s]);
  assert.equal(restored.pending,null);
  assert.deepEqual(restored.history,s.history);
});
