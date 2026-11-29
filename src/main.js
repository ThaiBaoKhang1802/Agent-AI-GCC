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

  // ---------- Vòng lặp ----------
  Game.Map.init();
  Game.Player.init();
  Game.Enemy.init();
  let last = performance.now();

  function frame(now) {
    const dt = Math.min((now - last) / 1000, 0.05), time = now / 1000;
    last = now;

    input.mouseWorld.x = input.mouse.x + cam.x;
    input.mouseWorld.y = input.mouse.y + cam.y;
    Game.Player.update(dt, input);
    Game.Map.update(dt);
    Game.Enemy.update(dt);
    input.pressed = {};
    updateCamera();

    ctx.fillStyle = '#000'; ctx.fillRect(0, 0, C.VIEW_W, C.VIEW_H);
    ctx.save();
    ctx.translate(-Math.round(cam.x), -Math.round(cam.y));
    Game.Map.draw(ctx, cam, time);
    Game.Enemy.draw(ctx, time);
    Game.Player.draw(ctx, time);
    Game.UI.drawWorld(ctx);
    ctx.restore();

    if (Game.Player.flash > 0) { // lóe sáng khi đột phá
      ctx.fillStyle = 'rgba(255,255,255,' + Game.Player.flash * 0.9 + ')';
      ctx.fillRect(0, 0, C.VIEW_W, C.VIEW_H);
    }
    Game.UI.draw(ctx, time);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  Game.input = input; // để enemy.js / ui.js dùng chung sau này
  Game.camera = cam;
})();
