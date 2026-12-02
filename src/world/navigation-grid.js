// Four-neighbor A* on the existing 640-space grid. null means unreachable; [] means same walkable cell.
export function createNavigationGrid(canStandAt) {
  return {
    CELL: 16, COLS: 40, ROWS: 22, cache: {},
    getGrid(roomId) {
      if (this.cache[roomId]) return this.cache[roomId];
      const grid = new Uint8Array(this.COLS * this.ROWS);
      for (let r = 0; r < this.ROWS; r++) {
        for (let c = 0; c < this.COLS; c++) {
          const wx = c * this.CELL + 8, wy = r * this.CELL + 8;
          grid[r * this.COLS + c] = canStandAt(roomId, wx, wy) ? 0 : 1;
        }
      }
      this.cache[roomId] = grid;
      return grid;
    },
    invalidate(roomId) { delete this.cache[roomId]; },
    nearestWalkable(grid, c, r) {
      c = Math.max(0, Math.min(this.COLS - 1, c)); r = Math.max(0, Math.min(this.ROWS - 1, r));
      if (grid[r * this.COLS + c] === 0) return { c, r };
      for (let rad = 1; rad <= 5; rad++) {
        for (let dr = -rad; dr <= rad; dr++) {
          for (let dc = -rad; dc <= rad; dc++) {
            const nc = c + dc, nr = r + dr;
            if (nc >= 0 && nc < this.COLS && nr >= 0 && nr < this.ROWS && grid[nr * this.COLS + nc] === 0) return { c: nc, r: nr };
          }
        }
      }
      return null;
    },
    findPath(roomId, sx, sy, gx, gy) {
      const grid = this.getGrid(roomId);
      const start = this.nearestWalkable(grid, Math.floor(sx / this.CELL), Math.floor(sy / this.CELL));
      const goal = this.nearestWalkable(grid, Math.floor(gx / this.CELL), Math.floor(gy / this.CELL));
      if (!start || !goal) return null;
      if (start.c === goal.c && start.r === goal.r) return [];
      const key = (c, r) => r * this.COLS + c;
      const open = [start], came = {}, gScore = {}, fScore = {};
      const sk = key(start.c, start.r), gk = key(goal.c, goal.r);
      gScore[sk] = 0; fScore[sk] = Math.abs(goal.c - start.c) + Math.abs(goal.r - start.r);
      const dirs = [[1,0],[-1,0],[0,1],[0,-1]];
      let iter = 0;
      while (open.length && iter++ < 600) {
        let bi = 0;
        for (let i = 1; i < open.length; i++) if ((fScore[key(open[i].c, open[i].r)] ?? 1e9) < (fScore[key(open[bi].c, open[bi].r)] ?? 1e9)) bi = i;
        const cur = open.splice(bi, 1)[0], ck = key(cur.c, cur.r);
        if (ck === gk) {
          const pts = []; let k = ck;
          while (k !== sk && came[k] !== undefined) {
            const rr = Math.floor(k / this.COLS), cc = k % this.COLS;
            pts.unshift({ x: cc * this.CELL + 8, y: rr * this.CELL + 8 });
            k = came[k];
          }
          return pts;
        }
        for (const [dc, dr] of dirs) {
          const nc = cur.c + dc, nr = cur.r + dr;
          if (nc < 0 || nc >= this.COLS || nr < 0 || nr >= this.ROWS) continue;
          const nk = key(nc, nr); if (grid[nk] === 1) continue;
          const tg = (gScore[ck] ?? 1e9) + 1;
          if (tg < (gScore[nk] ?? 1e9)) {
            came[nk] = ck; gScore[nk] = tg; fScore[nk] = tg + Math.abs(goal.c - nc) + Math.abs(goal.r - nr);
            if (!open.some((n) => n.c === nc && n.r === nr)) open.push({ c: nc, r: nr });
          }
        }
      }
      return null;
    },
  };
}

