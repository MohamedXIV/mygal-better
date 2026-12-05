import {test} from 'node:test';
import assert from 'node:assert/strict';
import {worldFrame} from '../src/presentation/world-frame.js';
const state={world:{room:'apartment_living',activePov:'mira',miloX:320,miloY:290,miloFacing:'left'},beliefs:{secret:true}};
const agents=[{id:'lumi',sprite:'lumi_light',x:140,y:150,facing:'up',mode:'walking',animTick:6,bubble:'?',privateMemory:'secret'},{id:'roxy',sprite:'roxy',x:240,y:300,facing:'down',mode:'idle',animTick:2}];
test('read-only renderer frame preserves POV, order, sprite cells and story marker',()=>{
 const before=JSON.stringify({state,agents});
 const result=worldFrame(state,agents,'day',5,{room:'apartment_living',triggerNpc:'lumi'});
 assert.deepEqual(result.actors.map(a=>[a.id,a.sprite,a.frame,a.marker]),[['lumi','lumi_light',14,'!'],['player','mira',5,''],['roxy','roxy',0,'']]);
 assert.equal(JSON.stringify({state,agents}),before);
 assert.ok(!JSON.stringify(result).includes('secret'));
 result.actors[0].x=0;assert.equal(agents[0].x,140);
});
test('markers cannot cross rooms and idle frames stop',()=>{
 const result=worldFrame(state,agents,'night',0,{room:'park',triggerNpc:'lumi'});
 assert.equal(result.actors[0].marker,'?');assert.equal(result.lighting,'night');assert.equal(result.actors[2].frame,0);
});
