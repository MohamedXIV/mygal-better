import test from 'node:test';
import assert from 'node:assert/strict';
import { createNavigationGrid } from '../src/world/navigation-grid.js';

test('A* follows shortest four-neighbor route around a blocked cell', () => {
  const grid=createNavigationGrid((_,x,y)=>!(x===24&&y===8));
  const path=grid.findPath('room',8,8,40,8);
  assert.equal(path.length,4);
  assert.deepEqual(path.at(-1),{x:40,y:8});
  assert.ok(path.every(p=>!(p.x===24&&p.y===8)));
});
test('navigation distinguishes same tile from unreachable goal and blocked grid', () => {
  const grid=createNavigationGrid((_,x)=>x!==24);
  assert.deepEqual(grid.findPath('room',8,8,8,8),[]);
  assert.equal(grid.findPath('room',8,8,40,8),null);
  assert.equal(createNavigationGrid(()=>false).findPath('room',8,8,40,8),null);
});
test('walkability cache is room-scoped and explicitly invalidated', () => {
  let calls=0,blocked=false;
  const grid=createNavigationGrid(()=>{calls++;return !blocked;});
  const first=grid.getGrid('a'); assert.equal(calls,880);
  assert.equal(grid.getGrid('a'),first); assert.equal(calls,880);
  grid.getGrid('b');assert.equal(calls,1760);
  blocked=true;grid.invalidate('a');
  assert.equal(grid.getGrid('a')[0],1);assert.equal(grid.getGrid('b')[0],0);
});
