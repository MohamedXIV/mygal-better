// Read-only projection from the existing simulation into renderer coordinates.
// A renderer never receives the mutable world or conversation state.
const ROW = Object.freeze({down:0,left:1,right:2,up:3});
const frame = (facing, tick) => (ROW[facing] ?? 0)*4 + (Math.max(0,Math.floor(tick))%4);
export function worldFrame(state, agents, lighting, playerTick, beat) {
  const {world} = state;
  const actors = agents.map(a=>({
    id:a.id, sprite:a.sprite, x:a.x, y:a.y,
    frame:frame(a.facing, a.mode==='walking'||a.mode==='approaching' ? a.animTick : 0),
    marker:beat?.room===world.room&&beat.triggerNpc===a.id ? '!' : (a.bubble||'')
  }));
  actors.push({id:'player',sprite:world.activePov==='mira'?'mira':'milo',x:world.miloX,y:world.miloY,frame:frame(world.miloFacing,playerTick),marker:''});
  actors.sort((a,b)=>a.y-b.y || a.id.localeCompare(b.id));
  return {
    room: world.room,
    lighting,
    minutes: state.clock?.minutes,
    lampOn: world.lampOn !== false,
    kitchenLightOn: world.kitchenLightOn !== false,
    actors,
  };
}
