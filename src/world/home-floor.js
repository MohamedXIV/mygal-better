// The first live scene owns physical coordinates. The adapter to the existing
// 640-space simulation keeps authored story positions and current saves usable.
export const HOME_LIVING = 'apartment_living';
const SCALE = 64;
const ORIGIN = { x: 320, y: 52 };
const CLEARANCE = .16;
export const HOME_ANCHORS = {
  sofa: [-2.23, 1.23],
  tv: [-.60, 2.91],
  kitchen: [2.34, 1.22],
  window: [.49, .59],
  bookshelf: [-2.93, .94],
  stairs_up: [-3.26, 2.01],
  door_bath: [3.22, 3.88],
  door_hall: [0, 4.24],
  lamp: [1.11, .89],
  kitchen_light: [2.64, 1.63],
};

export function toFloor(x, y) {
  return { x: (x - ORIGIN.x) / SCALE, depth: (y - ORIGIN.y) / SCALE };
}

export function fromFloor(x, depth) {
  return { x: ORIGIN.x + x * SCALE, y: ORIGIN.y + depth * SCALE };
}

export function floorZone(x, depth) {
  return x >= 1.25 && depth < 3.76 ? 'kitchenette' : 'living';
}

export function createHomeFloor({ bounds, colliders }) {
  const [left, right, back, front] = bounds;
  function canStand(x, y) {
    const { x: u, depth: v } = toFloor(x, y);
    return u >= left + CLEARANCE && u <= right - CLEARANCE &&
      v >= back + CLEARANCE && v <= front - CLEARANCE &&
      !colliders.some(([a, b, c, d]) =>
        u > a - CLEARANCE && u < b + CLEARANCE && v > c - CLEARANCE && v < d + CLEARANCE);
  }

  const walkable = [];
  for (let v = back + .2; v < front; v += .1) {
    for (let u = left + .2; u < right; u += .1) {
      const point = fromFloor(u, v);
      if (canStand(point.x, point.y)) walkable.push(point);
    }
  }
  function safePoint(x, y) {
    if (canStand(x, y)) return { x, y };
    let best = walkable[0], bestDistance = Infinity;
    for (const point of walkable) {
      const distance = (point.x - x) ** 2 + (point.y - y) ** 2;
      if (distance < bestDistance) {
        best = point;
        bestDistance = distance;
      }
    }
    return { ...best };
  }
  function clearPath(ax, ay, bx, by) {
    const steps = Math.ceil(Math.hypot(bx - ax, by - ay) / 4);
    for (let i = 1; i <= steps; i++) {
      if (!canStand(ax + (bx - ax) * i / steps, ay + (by - ay) * i / steps)) return false;
    }
    return true;
  }
  const anchors = Object.fromEntries(Object.entries(HOME_ANCHORS).map(([id, [x, depth]]) => {
    const point = fromFloor(x, depth);
    return [id, safePoint(point.x, point.y)];
  }));
  return { anchors, canStand, safePoint, clearPath };
}
