// src/enemy.js — Hỏa Lang, chiến đấu, rơi và nhặt Yêu Đan.
(function () {
  const C = Game.CONFIG, M = Game.Map, P = Game.Player;
  const E = { wolves: [], drops: [] };
  const SIZE = 22, MAX_HP = 60, SPEED = 68, SIGHT = 210;
  const RANGE = 30, COOLDOWN = 1.15, DAMAGE = 12, RESPAWN = 3;

  function spawn(point) {
    return { x: point.x - SIZE / 2, y: point.y - SIZE / 2, w: SIZE, h: SIZE,
      hp: MAX_HP, alive: true, timer: 0, attackCd: 0, dir: Math.random() * Math.PI * 2,
      patrol: 0.8 + Math.random() * 1.8, hit: 0 };
  }
  function blocked(w, x, y) { return M.rectBlocked(x, y, w.w, w.h); }
  function move(w, dx, dy) {
    if (!blocked(w, w.x + dx, w.y)) w.x += dx;
    if (!blocked(w, w.x, w.y + dy)) w.y += dy;
  }
  function overlap(a, b) {
    return a.x < b.x + b.w && a.x + a.w > b.x &&
      a.y < b.y + b.h && a.y + a.h > b.y;
  }
  function kill(w) {
    w.alive = false; w.timer = RESPAWN;
    E.drops.push({ x: w.x + w.w / 2 - 7, y: w.y + w.h / 2 - 7, w: 14, h: 14, alive: true });
    P.say('Hỏa Lang bị tiêu diệt! Yêu Đan đã rơi.');
    Game.UI && Game.UI.floatText(w.x, w.y - 8, '+ Yêu Đan', '#ffd66b');
  }

  E.init = function () {
    E.wolves = (M.wolfSpawns || []).slice(0, C.WOLF.MAX).map(spawn);
    E.drops = [];
  };

  E.update = function (dt) {
    for (const w of E.wolves) {
      if (!w.alive) {
        w.timer -= dt;
        if (w.timer <= 0) Object.assign(w, spawn(M.wolfSpawns[E.wolves.indexOf(w)]));
        continue;
      }
      w.attackCd = Math.max(0, w.attackCd - dt);
      w.hit = Math.max(0, w.hit - dt);
      const dx = P.cx() - (w.x + w.w / 2), dy = P.cy() - (w.y + w.h / 2);
      const dist = Math.hypot(dx, dy);
      if (dist < SIGHT && dist > RANGE) {
        move(w, dx / dist * SPEED * dt, dy / dist * SPEED * dt);
      } else if (dist <= RANGE && w.attackCd <= 0) {
        P.hp -= DAMAGE;
        w.attackCd = COOLDOWN;
        P.say('Hỏa Lang cắn trúng! -' + DAMAGE + ' HP');
        Game.UI && Game.UI.floatText(P.cx(), P.y - 10, '-' + DAMAGE, '#ff7777');
        if (P.hp <= 0) {
          P.hp = P.stats().hp;
          P.mp = P.stats().mp;
          P.x = 15 * C.TILE + (C.TILE - P.w) / 2;
          P.y = 14 * C.TILE + (C.TILE - P.h) / 2;
          P.swords.length = 0;
          P.say('Ngươi đã trọng thương và được đưa về giữa bản đồ. HP đã hồi đầy!');
        }
      } else if (dist >= SIGHT) {
        w.patrol -= dt;
        if (w.patrol <= 0) { w.dir += (Math.random() - 0.5) * 2.4; w.patrol = 1 + Math.random() * 2; }
        const px = Math.cos(w.dir) * SPEED * 0.35 * dt, py = Math.sin(w.dir) * SPEED * 0.35 * dt;
        const ox = w.x, oy = w.y;
        move(w, px, py);
        if (ox === w.x && oy === w.y) w.dir += Math.PI * (0.5 + Math.random());
      }

      for (let i = P.swords.length - 1; i >= 0; i--) {
        const s = P.swords[i];
        if (s.x >= w.x - 4 && s.x <= w.x + w.w + 4 && s.y >= w.y - 4 && s.y <= w.y + w.h + 4) {
          w.hp -= s.dmg; w.hit = 0.12; P.swords.splice(i, 1);
          Game.UI && Game.UI.floatText(w.x + w.w / 2, w.y - 5, '-' + s.dmg, '#fff1a6');
          if (w.hp <= 0) kill(w);
          break;
        }
      }
    }

    for (const d of E.drops) {
      if (d.alive && overlap(d, { x: P.x, y: P.y, w: P.w, h: P.h })) {
        d.alive = false;
        P.addTuVi(C.WOLF.TU_VI_DROP);
        P.say('Nhặt Yêu Đan: +' + C.WOLF.TU_VI_DROP + ' Tu Vi');
        Game.UI && Game.UI.floatText(d.x, d.y - 8, '+' + C.WOLF.TU_VI_DROP + ' Tu Vi', '#8fffc1');
      }
    }
    E.drops = E.drops.filter(d => d.alive);
  };

  E.draw = function (ctx) {
    for (const w of E.wolves) {
      if (!w.alive) continue;
      ctx.fillStyle = w.hit > 0 ? '#fff' : '#a9342d';
      ctx.fillRect(w.x + 2, w.y + 6, 18, 13);
      ctx.fillStyle = '#d95b43'; ctx.fillRect(w.x + 5, w.y + 1, 13, 10);
      ctx.fillStyle = '#ffe08a'; ctx.fillRect(w.x + 7, w.y + 5, 3, 3);
      ctx.fillRect(w.x + 15, w.y + 5, 3, 3);
      ctx.fillStyle = '#222'; ctx.fillRect(w.x + 4, w.y + 17, 5, 5); ctx.fillRect(w.x + 15, w.y + 17, 5, 5);
      ctx.fillStyle = '#311'; ctx.fillRect(w.x, w.y + 8, 4, 4);
      ctx.fillStyle = '#321'; ctx.fillRect(w.x + 18, w.y + 8, 4, 4);
      ctx.fillStyle = '#321'; ctx.fillRect(w.x + 2, w.y - 5, 18, 3);
      ctx.fillStyle = '#e74b42'; ctx.fillRect(w.x + 2, w.y - 5, 18 * Math.max(0, w.hp / MAX_HP), 3);
    }
    for (const d of E.drops) {
      ctx.fillStyle = 'rgba(255,214,90,0.25)';
      ctx.fillRect(d.x - 4, d.y - 4, 22, 22);
      ctx.fillStyle = '#f5c94d'; ctx.fillRect(d.x + 3, d.y, 8, 8);
      ctx.fillStyle = '#fff1a6'; ctx.fillRect(d.x + 5, d.y + 2, 3, 3);
    }
  };
  Game.Enemy = E;
})();
