// src/map.js — Map 1: Thanh Vân Sơn Cốc (30x25), va chạm, Tụ Khí Thảo, vẽ tạm bằng hình khối.
(function () {
  const C = Game.CONFIG, T = C.TILES, TS = C.TILE;
  const M = { tiles: [], herbs: [], wolfSpawns: [], cushion: { tx: 15, ty: 12 } };

  // ---------- Truy vấn ô ----------
  M.tileAt = (tx, ty) =>
    (tx < 0 || ty < 0 || tx >= C.MAP_W || ty >= C.MAP_H) ? T.WALL : M.tiles[ty][tx];
  M.isSolid = (tx, ty) => C.SOLID.includes(M.tileAt(tx, ty));
  M.tileAtPixel = (px, py) => M.tileAt(Math.floor(px / TS), Math.floor(py / TS));

  // Hình chữ nhật (px) có chạm ô đặc (tường/đá) không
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
    for (let ty = 0; ty < C.MAP_H; ty++)
      for (let tx = 0; tx < C.MAP_W; tx++)
        if (M.tiles[ty][tx] === type) list.push({ tx, ty });
    return list[Math.floor(Math.random() * list.length)];
  };

  // ---------- Dựng map ----------
  function build() {
    M.tiles = [];
    for (let y = 0; y < C.MAP_H; y++) {
      const row = [];
      for (let x = 0; x < C.MAP_W; x++) {
        let t = T.GRASS;
        if (x === 0 || y === 0 || x === C.MAP_W - 1 || y === C.MAP_H - 1) t = T.WALL;
        else if (x >= 19 && x <= 28 && y >= 2 && y <= 17) t = T.FOREST; // Khu Đông
        else if (y >= 18 || x <= 8) t = T.DARK;                          // Khu Nam & Tây
        row.push(t);
      }
      M.tiles.push(row);
    }
    [[12, 8], [13, 8], [17, 15], [18, 15], [10, 16], [9, 3], [10, 3], [22, 20], [4, 10], [5, 10]]
      .forEach(([x, y]) => { M.tiles[y][x] = T.ROCK; });
    M.tiles[M.cushion.ty][M.cushion.tx] = T.CUSHION;

    // Điểm sinh Hỏa Lang (tâm ô, px) — enemy.js sẽ đọc mảng này
    M.wolfSpawns = [[4, 6], [5, 19], [12, 21], [24, 21]]
      .map(([x, y]) => ({ x: x * TS + TS / 2, y: y * TS + TS / 2 }));
  }

  // ---------- Tụ Khí Thảo ----------
  function spawnHerb(h) {
    const used = M.herbs.filter(o => o.alive).map(o => o.tx + ',' + o.ty);
    for (let i = 0; i < 30; i++) {
      const p = M.randomTile(T.FOREST);
      if (p && !used.includes(p.tx + ',' + p.ty)) { h.tx = p.tx; h.ty = p.ty; h.alive = true; return; }
    }
    h.timer = 1; // thử lại sau
  }

  // Trả về số cây đã hái (chạm hộp người chơi)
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
    build();
    M.herbs = [];
    for (let i = 0; i < C.HERB.MAX; i++) {
      const h = { alive: false, timer: 0, tx: 0, ty: 0 };
      M.herbs.push(h);
      spawnHerb(h);
    }
  };

  // ---------- Vẽ tạm ----------
  M.draw = function (ctx, cam, time) {
    const x0 = Math.max(0, Math.floor(cam.x / TS)), x1 = Math.min(C.MAP_W - 1, Math.floor((cam.x + C.VIEW_W) / TS));
    const y0 = Math.max(0, Math.floor(cam.y / TS)), y1 = Math.min(C.MAP_H - 1, Math.floor((cam.y + C.VIEW_H) / TS));

    for (let ty = y0; ty <= y1; ty++) {
      for (let tx = x0; tx <= x1; tx++) {
        const t = M.tiles[ty][tx], px = tx * TS, py = ty * TS, hs = (tx * 73 + ty * 151) % 7;
        ctx.fillStyle = C.TILE_COLORS[t];
        ctx.fillRect(px, py, TS, TS);
        if (t === T.GRASS || t === T.FOREST) {
          ctx.fillStyle = 'rgba(255,255,255,0.07)';
          ctx.fillRect(px + 4 + hs * 3, py + 6 + hs * 2, 4, 4);
        } else if (t === T.DARK) {
          ctx.fillStyle = 'rgba(0,0,0,0.3)';
          ctx.fillRect(px + 3 + hs * 3, py + 5 + hs * 2, 5, 5);
        } else if (t === T.WALL) {
          ctx.fillStyle = '#1c1c24';
          ctx.fillRect(px, py + 15, TS, 2);
          ctx.fillRect(px + (hs % 2 ? 8 : 20), py, 2, 15);
        } else if (t === T.ROCK) {
          ctx.fillStyle = '#6f6f7a'; ctx.fillRect(px + 3, py + 6, 26, 22);
          ctx.fillStyle = '#9a9aa6'; ctx.fillRect(px + 5, py + 8, 10, 6);
        }
      }
    }

    // Bồ Đoàn Tụ Linh (phát sáng nhấp nháy)
    const cx = M.cushion.tx * TS, cy = M.cushion.ty * TS, pulse = 0.5 + 0.5 * Math.sin(time * 3);
    ctx.fillStyle = 'rgba(255,225,130,' + (0.15 + 0.2 * pulse) + ')';
    ctx.fillRect(cx - 10, cy - 10, TS + 20, TS + 20);
    ctx.fillStyle = '#b8412e'; ctx.fillRect(cx + 3, cy + 8, 26, 18);
    ctx.fillStyle = '#e8c36a'; ctx.fillRect(cx + 6, cy + 10, 20, 7);

    // Tụ Khí Thảo
    for (const o of M.herbs) {
      if (!o.alive) continue;
      const px = o.tx * TS, py = o.ty * TS;
      ctx.fillStyle = '#9be07a';
      ctx.fillRect(px + 14, py + 14, 4, 12);
      ctx.fillRect(px + 8, py + 12, 6, 4);
      ctx.fillRect(px + 18, py + 10, 6, 4);
      ctx.fillStyle = 'rgba(127,227,255,' + (0.6 + 0.4 * pulse) + ')';
      ctx.fillRect(px + 13, py + 5, 6, 6);
    }

    // Điểm sinh Hỏa Lang (ô vuông đỏ tạm, chờ enemy.js)
    for (const p of M.wolfSpawns) {
      ctx.fillStyle = 'rgba(255,80,60,0.35)'; ctx.fillRect(p.x - 8, p.y - 8, 16, 16);
      ctx.strokeStyle = 'rgba(255,80,60,0.8)'; ctx.strokeRect(p.x - 8, p.y - 8, 16, 16);
    }
  };

  Game.Map = M;
})();
