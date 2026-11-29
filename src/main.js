// src/main.js — Vòng lặp chính, camera, input, HUD tạm (ChatGPT sẽ thay bằng ui.js).
(function () {
  const C = Game.CONFIG, canvas = document.getElementById('gameCanvas'), ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = false;

  const input = { keys: {}, pressed: {}, mouse: { x: 0, y: 0, down: false }, mouseWorld: { x: 0, y: 0 } };
  const cam = { x: 0, y: 0 };
  const BLOCK_KEYS = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'];

  // ---------- Input ----------
  window.addEventListener('keydown', (e) => {
    if (BLOCK_KEYS.includes(e.code)) e.preventDefault();
    if (!e.repeat) input.pressed[e.code] = true;
    input.keys[e.code] = true;
  });
  window.addEventListener('keyup', (e) => { input.keys[e.code] = false; });
  window.addEventListener('blur', () => { input.keys = {}; input.mouse.down = false; });

  function setMouse(e) {
    const r = canvas.getBoundingClientRect(); // canvas có thể bị co theo cửa sổ
    input.mouse.x = (e.clientX - r.left) * canvas.width / r.width;
    input.mouse.y = (e.clientY - r.top) * canvas.height / r.height;
  }
  canvas.addEventListener('mousemove', setMouse);
  canvas.addEventListener('mousedown', (e) => { if (e.button === 0) { setMouse(e); input.mouse.down = true; } });
  window.addEventListener('mouseup', (e) => { if (e.button === 0) input.mouse.down = false; });
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());

  // ---------- Camera ----------
  function updateCamera() {
    const P = Game.Player, maxX = C.MAP_W * C.TILE - C.VIEW_W, maxY = C.MAP_H * C.TILE - C.VIEW_H;
    cam.x = Math.max(0, Math.min(maxX, P.cx() - C.VIEW_W / 2));
    cam.y = Math.max(0, Math.min(maxY, P.cy() - C.VIEW_H / 2));
  }

  // ---------- HUD tạm ----------
  function bar(x, y, w, h, frac, color, label) {
    ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(x - 2, y - 2, w + 4, h + 4);
    ctx.fillStyle = color; ctx.fillRect(x, y, Math.round(w * Math.max(0, Math.min(1, frac))), h);
    ctx.fillStyle = '#fff'; ctx.font = '11px monospace'; ctx.textAlign = 'left';
    ctx.fillText(label, x + 4, y + h - 3);
  }

  function drawHUD(time) {
    const P = Game.Player, s = P.stats(), need = P.need();
    bar(14, 14, 220, 16, P.hp / s.hp, '#d9433b', 'HP ' + Math.ceil(P.hp) + '/' + s.hp);
    bar(14, 38, 220, 16, P.mp / s.mp, '#3b82d9', 'MP ' + Math.floor(P.mp) + '/' + s.mp);
    bar(14, 62, 220, 16, need ? P.tuVi / need : 1, '#e0b43a',
      need ? 'Tu Vi ' + Math.floor(P.tuVi) + '/' + need : 'Tu Vi — Tối đa');

    ctx.fillStyle = s.aura || '#e8e8f0'; ctx.font = 'bold 14px monospace'; ctx.textAlign = 'left';
    ctx.fillText('Cảnh giới: ' + s.name + (P.onCushion && P.meditating ? '  (Bồ Đoàn x2)' : ''), 14, 100);

    ctx.textAlign = 'center';
    if (P.canBreakthrough() && Math.floor(time * 3) % 2 === 0) {
      ctx.fillStyle = '#ffe27a'; ctx.font = 'bold 18px monospace';
      ctx.fillText('Tu Vi đã đầy — nhấn [B] để đột phá!', C.VIEW_W / 2, 60);
    }
    if (P.msgT > 0) {
      ctx.globalAlpha = Math.min(1, P.msgT); ctx.fillStyle = '#fff'; ctx.font = '15px monospace';
      ctx.fillText(P.msg, C.VIEW_W / 2, 90); ctx.globalAlpha = 1;
    }
    ctx.fillStyle = 'rgba(255,255,255,0.7)'; ctx.font = '12px monospace';
    ctx.fillText('WASD/Mũi tên: đi | Chuột trái/J: phi kiếm | C: đả tọa | B: đột phá', C.VIEW_W / 2, C.VIEW_H - 12);
  }

  // ---------- Vòng lặp ----------
  Game.Map.init();
  Game.Player.init();
  let last = performance.now();

  function frame(now) {
    const dt = Math.min((now - last) / 1000, 0.05), time = now / 1000;
    last = now;

    input.mouseWorld.x = input.mouse.x + cam.x;
    input.mouseWorld.y = input.mouse.y + cam.y;
    Game.Player.update(dt, input);
    Game.Map.update(dt);
    input.pressed = {};
    updateCamera();

    ctx.fillStyle = '#000'; ctx.fillRect(0, 0, C.VIEW_W, C.VIEW_H);
    ctx.save();
    ctx.translate(-Math.round(cam.x), -Math.round(cam.y));
    Game.Map.draw(ctx, cam, time);
    Game.Player.draw(ctx, time);
    ctx.restore();

    if (Game.Player.flash > 0) { // lóe sáng khi đột phá
      ctx.fillStyle = 'rgba(255,255,255,' + Game.Player.flash * 0.9 + ')';
      ctx.fillRect(0, 0, C.VIEW_W, C.VIEW_H);
    }
    drawHUD(time);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  Game.input = input; // để enemy.js / ui.js dùng chung sau này
  Game.camera = cam;
})();
