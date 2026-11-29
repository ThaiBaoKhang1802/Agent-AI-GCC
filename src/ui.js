// src/ui.js — HUD, thông báo và chữ nổi trong thế giới.
(function () {
  const C = Game.CONFIG, P = Game.Player;
  const U = { texts: [] };

  U.floatText = function (x, y, text, color) {
    U.texts.push({ x, y, text: String(text), color: color || '#fff', life: 1, max: 1 });
  };

  U.drawWorld = function (ctx) {
    const now = performance.now() / 1000;
    for (let i = U.texts.length - 1; i >= 0; i--) {
      const t = U.texts[i], age = 1 - t.life;
      t.life -= 1 / 60;
      if (t.life <= 0) { U.texts.splice(i, 1); continue; }
      ctx.save();
      ctx.globalAlpha = Math.min(1, t.life * 2);
      ctx.fillStyle = 'rgba(0,0,0,0.55)';
      ctx.font = 'bold 12px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(t.text, t.x, t.y - age * 24 + 2);
      ctx.fillStyle = t.color;
      ctx.fillText(t.text, t.x, t.y - age * 24);
      ctx.restore();
    }
  };

  function bar(ctx, x, y, w, h, frac, color, label) {
    ctx.fillStyle = 'rgba(0,0,0,0.68)'; ctx.fillRect(x - 2, y - 2, w + 4, h + 4);
    ctx.fillStyle = '#24242d'; ctx.fillRect(x, y, w, h);
    ctx.fillStyle = color; ctx.fillRect(x, y, Math.round(w * Math.max(0, Math.min(1, frac))), h);
    ctx.fillStyle = '#fff'; ctx.font = '11px monospace'; ctx.textAlign = 'left';
    ctx.fillText(label, x + 4, y + h - 3);
  }

  U.draw = function (ctx, time) {
    const s = P.stats(), need = P.need();
    bar(ctx, 14, 14, 220, 16, P.hp / s.hp, '#d9433b', 'HP ' + Math.ceil(P.hp) + '/' + s.hp);
    bar(ctx, 14, 38, 220, 16, P.mp / s.mp, '#3b82d9', 'MP ' + Math.floor(P.mp) + '/' + s.mp);
    bar(ctx, 14, 62, 220, 16, need ? P.tuVi / need : 1, '#e0b43a',
      need ? 'Tu Vi ' + Math.floor(P.tuVi) + '/' + need : 'Tu Vi — Tối đa');

    ctx.fillStyle = s.aura || '#e8e8f0';
    ctx.font = 'bold 14px monospace'; ctx.textAlign = 'left';
    ctx.fillText('Cảnh giới: ' + s.name + (P.onCushion && P.meditating ? ' (Bồ Đoàn)' : ''), 14, 100);

    ctx.textAlign = 'center';
    if (P.canBreakthrough() && Math.floor(time * 3) % 2 === 0) {
      ctx.fillStyle = '#ffe27a'; ctx.font = 'bold 18px monospace';
      ctx.fillText('Tu Vi đã đầy — nhấn [B] để đột phá!', C.VIEW_W / 2, 60);
    }
    if (P.msgT > 0) {
      ctx.globalAlpha = Math.min(1, P.msgT);
      ctx.fillStyle = '#fff'; ctx.font = '15px monospace';
      ctx.fillText(P.msg, C.VIEW_W / 2, 90); ctx.globalAlpha = 1;
    }
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.font = '12px monospace';
    ctx.fillText('WASD/Mũi tên: đi | Chuột trái/J: phi kiếm | C: đả tọa | B: đột phá',
      C.VIEW_W / 2, C.VIEW_H - 12);
  };
  Game.UI = U;
})();
