// src/player.js — Di chuyển, đả tọa, Tu Vi, đột phá, phóng phi kiếm (Claude phụ trách).
(function () {
  const C = Game.CONFIG, P = {};

  P.stats = () => C.REALMS[P.realm];
  P.need = () => C.REALMS[P.realm].need;
  P.cx = () => P.x + P.w / 2;
  P.cy = () => P.y + P.h / 2;
  P.say = (t) => { P.msg = t; P.msgT = 2.5; };

  P.init = function () {
    const s = C.REALMS[0], sz = C.PLAYER.SIZE, o = (C.TILE - sz) / 2;
    Object.assign(P, {
      w: sz, h: sz, x: 15 * C.TILE + o, y: 14 * C.TILE + o,
      realm: 0, hp: s.hp, mp: s.mp, tuVi: 0,
      meditating: false, onCushion: false, facing: { x: 0, y: 1 },
      swordCd: 0, swords: [], flash: 0, msg: '', msgT: 0
    });
  };

  P.addTuVi = function (n) {
    const need = P.need();
    P.tuVi = need ? Math.min(need, P.tuVi + n) : P.tuVi + n;
  };

  P.canBreakthrough = () => !!P.need() && P.tuVi >= P.need();

  P.breakthrough = function () {
    if (!P.need()) return P.say('Đã đạt cảnh giới tối đa của bản test');
    if (!P.canBreakthrough()) return P.say('Tu Vi chưa đủ để đột phá');
    P.realm++; P.tuVi = 0;
    const s = P.stats(); P.hp = s.hp; P.mp = s.mp; P.flash = 0.8;
    P.say('Đột phá thành công: ' + s.name + '!');
  };

  // dx, dy: vector hướng bắn (px). Phi kiếm giữ sát thương theo cảnh giới lúc bắn.
  P.shoot = function (dx, dy) {
    if (P.meditating || P.swordCd > 0 || P.mp < C.SWORD.MP_COST) return;
    const len = Math.hypot(dx, dy) || 1;
    P.swords.push({
      x: P.cx(), y: P.cy(), vx: dx / len * C.SWORD.SPEED, vy: dy / len * C.SWORD.SPEED,
      dist: 0, dmg: P.stats().dmg
    });
    P.mp -= C.SWORD.MP_COST;
    P.swordCd = C.SWORD.COOLDOWN;
  };

  P.update = function (dt, input) {
    const k = input.keys, s = P.stats(), Map = Game.Map;
    P.swordCd = Math.max(0, P.swordCd - dt);
    P.flash = Math.max(0, P.flash - dt);
    P.msgT = Math.max(0, P.msgT - dt);

    P.meditating = !!k.KeyC;
    P.onCushion = Map.tileAtPixel(P.cx(), P.cy()) === C.TILES.CUSHION;

    if (P.meditating) {
      const m = C.MEDITATE, mult = P.onCushion ? m.CUSHION_MULT : 1;
      P.addTuVi((P.onCushion ? m.TU_VI_CUSHION : m.TU_VI) * dt);
      P.hp = Math.min(s.hp, P.hp + m.HP_REGEN * mult * dt);
      P.mp = Math.min(s.mp, P.mp + m.MP_REGEN * mult * dt);
    } else {
      let dx = ((k.KeyD || k.ArrowRight) ? 1 : 0) - ((k.KeyA || k.ArrowLeft) ? 1 : 0);
      let dy = ((k.KeyS || k.ArrowDown) ? 1 : 0) - ((k.KeyW || k.ArrowUp) ? 1 : 0);
      if (dx || dy) {
        const l = Math.hypot(dx, dy); dx /= l; dy /= l;
        P.facing = { x: dx, y: dy };
        const step = C.PLAYER.SPEED * dt;
        if (!Map.rectBlocked(P.x + dx * step, P.y, P.w, P.h)) P.x += dx * step; // trục X, Y tách riêng để trượt dọc tường
        if (!Map.rectBlocked(P.x, P.y + dy * step, P.w, P.h)) P.y += dy * step;
      }
      if (input.mouse.down) P.shoot(input.mouseWorld.x - P.cx(), input.mouseWorld.y - P.cy());
      else if (k.KeyJ) P.shoot(P.facing.x, P.facing.y);
    }

    // Hái Tụ Khí Thảo
    const n = Map.collectHerbs(P.x, P.y, P.w, P.h);
    if (n) {
      P.addTuVi(n * C.HERB.TU_VI);
      P.mp = Math.min(s.mp, P.mp + n * C.HERB.MP);
      P.say('+' + n * C.HERB.TU_VI + ' Tu Vi, +' + n * C.HERB.MP + ' MP');
    }

    if (input.pressed.KeyB) P.breakthrough();

    // Phi kiếm bay
    for (let i = P.swords.length - 1; i >= 0; i--) {
      const w = P.swords[i], sx = w.vx * dt, sy = w.vy * dt;
      w.x += sx; w.y += sy; w.dist += Math.hypot(sx, sy);
      if (w.dist > C.SWORD.RANGE || Map.isSolid(Math.floor(w.x / C.TILE), Math.floor(w.y / C.TILE)))
        P.swords.splice(i, 1);
    }
  };

  P.draw = function (ctx, time) {
    const x = Math.round(P.x), y = Math.round(P.y), s = P.stats(), sit = P.meditating;

    ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.fillRect(x + 1, y + P.h - 3, P.w - 2, 5);

    if (sit) { // hào quang đả tọa
      ctx.globalAlpha = 0.3; ctx.fillStyle = s.aura || '#9ad1ff';
      ctx.beginPath(); ctx.arc(P.cx(), P.cy(), 26 + Math.sin(time * 4) * 3, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = 1;
    } else if (s.aura) { // vòng hào quang mảnh theo cảnh giới
      ctx.globalAlpha = 0.5; ctx.strokeStyle = s.aura; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(P.cx(), P.cy(), 18, 0, Math.PI * 2); ctx.stroke();
      ctx.globalAlpha = 1;
    }

    ctx.fillStyle = '#4a6fd8'; ctx.fillRect(x + 3, y + (sit ? 10 : 8), 14, sit ? 10 : 12); // áo
    ctx.fillStyle = '#f0c9a0'; ctx.fillRect(x + 5, y + (sit ? 2 : 0), 10, 8);               // mặt
    ctx.fillStyle = '#222';    ctx.fillRect(x + 5, y + (sit ? 2 : 0), 10, 3);               // tóc
    ctx.fillStyle = '#fff';    // chấm chỉ hướng nhìn
    ctx.fillRect(Math.round(P.cx() + P.facing.x * 12) - 1, Math.round(P.cy() + P.facing.y * 12) - 1, 3, 3);

    for (const w of P.swords) {
      ctx.save(); ctx.translate(Math.round(w.x), Math.round(w.y)); ctx.rotate(Math.atan2(w.vy, w.vx));
      ctx.fillStyle = '#bfefff'; ctx.fillRect(-8, -2, 16, 4);
      ctx.fillStyle = '#ffffff'; ctx.fillRect(4, -1, 6, 2);
      ctx.fillStyle = '#8a5a2b'; ctx.fillRect(-11, -3, 3, 6);
      ctx.restore();
    }
  };

  Game.Player = P;
})();
