// src/sprites.js — Tải asset, khử nền trắng và vẽ sprite theo vùng cắt.
(function () {
  const S = { images: {}, ready: {} };

  function load(key, path, removeWhite) {
    const img = new Image();
    function ready() {
      if (removeWhite) {
        const c = document.createElement('canvas');
        c.width = img.naturalWidth; c.height = img.naturalHeight;
        const cx = c.getContext('2d', { willReadFrequently: true });
        cx.drawImage(img, 0, 0);
        const frame = cx.getImageData(0, 0, c.width, c.height);
        const d = frame.data, w = c.width, h = c.height;
        const seen = new Uint8Array(w * h), queue = new Int32Array(w * h);
        let head = 0, tail = 0;
        function white(i) {
          const p = i * 4, r = d[p], g = d[p + 1], b = d[p + 2];
          return r > 232 && g > 232 && b > 232 &&
            Math.max(r, g, b) - Math.min(r, g, b) < 28;
        }
        function add(x, y) {
          const i = y * w + x;
          if (!seen[i] && white(i)) { seen[i] = 1; queue[tail++] = i; }
        }
        for (let x = 0; x < w; x++) { add(x, 0); add(x, h - 1); }
        for (let y = 1; y < h - 1; y++) { add(0, y); add(w - 1, y); }
        while (head < tail) {
          const i = queue[head++], x = i % w, y = (i / w) | 0;
          d[i * 4 + 3] = 0;
          if (x > 0) add(x - 1, y);
          if (x + 1 < w) add(x + 1, y);
          if (y > 0) add(x, y - 1);
          if (y + 1 < h) add(x, y + 1);
        }
        cx.putImageData(frame, 0, 0);
        S.images[key] = c;
      } else S.images[key] = img;
      S.ready[key] = true;
    }
    img.onload = ready;
    img.onerror = function () { console.warn('Không tải được asset:', path); };

    // Một số file mang đuôi .png nhưng dữ liệu thực tế là WebP; tự nhận dạng MIME.
    fetch(path).then(function (res) {
      if (!res.ok) throw new Error('HTTP ' + res.status);
      return res.arrayBuffer();
    }).then(function (buffer) {
      const b = new Uint8Array(buffer);
      const webp = b[0] === 82 && b[1] === 73 && b[2] === 70 && b[3] === 70;
      const type = webp ? 'image/webp' : 'image/png';
      const url = URL.createObjectURL(new Blob([buffer], { type }));
      img.onload = function () { URL.revokeObjectURL(url); ready(); };
      img.onerror = function () {
        URL.revokeObjectURL(url);
        img.onload = ready;
        img.onerror = function () { console.warn('Không tải được asset:', path); };
        img.src = path;
      };
      img.src = url;
    }).catch(function () {
      // Fallback cho trường hợp mở trực tiếp index.html bằng file://.
      img.src = path;
    });
  }

  S.draw = function (ctx, key, sx, sy, sw, sh, dx, dy, dw, dh, angle) {
    const img = S.images[key];
    if (!img) return false;
    ctx.save();
    if (angle) {
      ctx.translate(dx + dw / 2, dy + dh / 2);
      ctx.rotate(angle);
      ctx.drawImage(img, sx, sy, sw, sh, -dw / 2, -dh / 2, dw, dh);
    } else ctx.drawImage(img, sx, sy, sw, sh, dx, dy, dw, dh);
    ctx.restore();
    return true;
  };

  S.drawMap = function (ctx) {
    const img = S.images.map;
    if (!img) return false;
    ctx.drawImage(img, 0, 0, Game.CONFIG.MAP_W * Game.CONFIG.TILE,
      Game.CONFIG.MAP_H * Game.CONFIG.TILE);
    return true;
  };

  S.drawPlayer = function (ctx, x, y, w, h, sitting) {
    const dw = sitting ? 28 : 32, dh = sitting ? 30 : 40;
    return S.draw(ctx, 'sheet', 18, 8, 140, 190,
      x + w / 2 - dw / 2, y + h - dh + 2, dw, dh);
  };

  S.drawSword = function (ctx, x, y, angle) {
    return S.draw(ctx, 'sheet', 450, 0, 250, 185, x - 19, y - 10, 38, 20, angle);
  };

  S.drawWolf = function (ctx, x, y, w, h) {
    return S.draw(ctx, 'sheet', 230, 575, 245, 205,
      x + w / 2 - 18, y + h / 2 - 15, 40, 30);
  };

  S.drawHerb = function (ctx, x, y) {
    return S.draw(ctx, 'sheet', 565, 585, 185, 185, x + 1, y - 1, 30, 30);
  };

  S.drawOrb = function (ctx, x, y) {
    return S.draw(ctx, 'sheet', 590, 775, 140, 140, x - 2, y - 2, 20, 20);
  };

  S.drawNpc = function (ctx, index, x, y) {
    const sy = index * 341;
    return S.draw(ctx, 'npcs', 0, sy, 210, 341, x - 16, y - 38, 32, 42);
  };

  load('map', 'assets/map1.png', false);
  load('npcs', 'assets/npcs.png', true);
  load('sheet', 'assets/spritesheet.png', true);
  Game.Sprites = S;
})();
