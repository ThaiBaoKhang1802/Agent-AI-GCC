// src/map.js — Map 1: nền ảnh 960x800, lưới va chạm độc lập, Tụ Khí Thảo.
(function () {
  const C = Game.CONFIG, T = C.TILES, TS = C.TILE;
  const M = { tiles: [], herbs: [], wolfSpawns: [], cushion: { tx: 15, ty: 12 },
    npcs: [{ x: 13 * TS + 16, y: 11 * TS + 16 },
      { x: 17 * TS + 16, y: 11 * TS + 16 },
      { x: 15 * TS + 16, y: 9 * TS + 16 }] };

  M.tileAt = (tx, ty) =>
    (tx < 0 || ty < 0 || tx >= C.MAP_W || ty >= C.MAP_H) ? T.WALL : M.tiles[ty][tx];
  M.isSolid = (tx, ty) => C.SOLID.includes(M.tileAt(tx, ty));
  M.tileAtPixel = (px, py) => M.tileAt(Math.floor(px / TS), Math.floor(py / TS));

  M.rectBlocked = function (x, y, w, h) {
    const x0 = Math.floor(x / TS), x1 = Math.floor((x + w - 0.01) / TS);
    const y0 = Math.floor(y / TS), y1 = Math.floor((y + h - 0.01) / TS);
    for (let ty = y0; ty <= y1; ty++)
      for (let tx = x0; tx <= x1; tx++)
        if (M.isSolid(tx, ty)) return true;
    return false;
  };

  M.randomTile = function (type) {
    const list = [];
    for (let y = 0; y < C.MAP_H; y++)
      for (let x = 0; x < C.MAP_W; x++)
        if (M.tiles[y][x] === type) list.push({ tx: x, ty: y });
    return list[Math.floor(Math.random() * list.length)];
  };

  function build() {
    M.tiles = [];
    for (let y = 0; y < C.MAP_H; y++) {
      const row = [];
      for (let x = 0; x < C.MAP_W; x++) {
        let t = T.GRASS;
        if (x === 0 || y === 0 || x === C.MAP_W - 1 || y === C.MAP_H - 1) t = T.WALL;
        else if (x >= 19 && x <= 28 && y >= 2 && y <= 17) t = T.FOREST;
        else if (y >= 18 || x <= 8) t = T.DARK;
        row.push(t);
      }
      M.tiles.push(row);
    }
    [[12, 8], [13, 8], [17, 15], [18, 15], [10, 16], [9, 3], [10, 3],
      [22, 20], [4, 10], [5, 10]].forEach(([x, y]) => { M.tiles[y][x] = T.ROCK; });
    M.tiles[M.cushion.ty][M.cushion.tx] = T.CUSHION;
    M.wolfSpawns = [[4, 6], [5, 19], [12, 21], [24, 21]]
      .map(([x, y]) => ({ x: x * TS + TS / 2, y: y * TS + TS / 2 }));
  }

  function spawnHerb(h) {
    const used = M.herbs.filter(o => o.alive).map(o => o.tx + ',' + o.ty);
    for (let i = 0; i < 30; i++) {
      const p = M.randomTile(T.FOREST);
      if (p && !used.includes(p.tx + ',' + p.ty)) {
        h.tx = p.tx; h.ty = p.ty; h.alive = true; return;
      }
    }
    h.timer = 1;
  }

  M.collectHerbs = function (x, y, w, h) {
    let n = 0;
    for (const o of M.herbs) {
      if (!o.alive) continue;
      const hx = o.tx * TS + 4, hy = o.ty * TS + 4;
      if (x < hx + 24 && x + w > hx && y < hy + 24 && y + h > hy) {
        o.alive = false; o.timer = C.HERB.RESPAWN; n++;
      }
    }
    return n;
  };

  M.update = function (dt) {
    for (const o of M.herbs) {
      if (o.alive) continue;
      o.timer -= dt;
      if (o.timer <= 0) spawnHerb(o);
    }
  };

  M.init = function () {
    build(); M.herbs = [];
    for (let i = 0; i < C.HERB.MAX; i++) {
      const h = { alive: false, timer: 0, tx: 0, ty: 0 };
      M.herbs.push(h); spawnHerb(h);
    }
  };

  M.draw = function (ctx, cam, time) {
    // Ảnh nền được kéo đúng 960x800; tiles chỉ còn làm dữ liệu va chạm.
    if (!Game.Sprites.drawMap(ctx)) {
      ctx.fillStyle = '#3f7d3a';
      ctx.fillRect(0, 0, C.MAP_W * TS, C.MAP_H * TS);
    }

    const cx = M.cushion.tx * TS, cy = M.cushion.ty * TS;
    const pulse = 0.5 + 0.5 * Math.sin(time * 3);
    ctx.fillStyle = 'rgba(255,225,130,' + (0.15 + 0.2 * pulse) + ')';
    ctx.fillRect(cx - 10, cy - 10, TS + 20, TS + 20);
    ctx.fillStyle = '#b8412e'; ctx.fillRect(cx + 3, cy + 8, 26, 18);
    ctx.fillStyle = '#e8c36a'; ctx.fillRect(cx + 6, cy + 10, 20, 7);

    for (const npc of M.npcs) {
      const i = M.npcs.indexOf(npc);
      if (!Game.Sprites.drawNpc(ctx, i, npc.x, npc.y)) {
        ctx.fillStyle = '#e8d4a8'; ctx.fillRect(npc.x - 7, npc.y - 14, 14, 22);
      }
    }
    for (const o of M.herbs) {
      if (!o.alive) continue;
      const x = o.tx * TS, y = o.ty * TS;
      if (!Game.Sprites.drawHerb(ctx, x, y)) {
        ctx.fillStyle = '#9be07a'; ctx.fillRect(x + 14, y + 14, 4, 12);
        ctx.fillRect(x + 8, y + 12, 6, 4); ctx.fillRect(x + 18, y + 10, 6, 4);
      }
    }
    for (const p of M.wolfSpawns) {
      ctx.fillStyle = 'rgba(255,80,60,0.18)';
      ctx.fillRect(p.x - 5, p.y - 5, 10, 10);
    }
  };

  Game.Map = M;
})();
