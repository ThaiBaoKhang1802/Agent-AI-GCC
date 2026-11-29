// src/sprites.js — Tải asset, nhận dạng PNG/WebP và khử nền trắng.
(function () {
  const S = { images: {}, ready: {}, errors: {} };

  function removeWhiteBackground(source, width, height) {
    const c = document.createElement('canvas');
    c.width = width; c.height = height;
    const cx = c.getContext('2d', { willReadFrequently: true });
    cx.drawImage(source, 0, 0);
    const frame = cx.getImageData(0, 0, width, height);
    const d = frame.data, seen = new Uint8Array(width * height);
    const queue = new Int32Array(width * height);
    let head = 0, tail = 0;

    function isWhite(i) {
      const p = i * 4, r = d[p], g = d[p + 1], b = d[p + 2];
      return r > 232 && g > 232 && b > 232 &&
        Math.max(r, g, b) - Math.min(r, g, b) < 28;
    }
    function add(x, y) {
      const i = y * width + x;
      if (!seen[i] && isWhite(i)) { seen[i] = 1; queue[tail++] = i; }
    }
    for (let x = 0; x < width; x++) { add(x, 0); add(x, height - 1); }
    for (let y = 1; y < height - 1; y++) { add(0, y); add(width - 1, y); }
    while (head < tail) {
      const i = queue[head++], x = i % width, y = (i / width) | 0;
      d[i * 4 + 3] = 0;
      if (x) add(x - 1, y);
      if (x + 1 < width) add(x + 1, y);
      if (y) add(x, y - 1);
      if (y + 1 < height) add(x, y + 1);
    }
    cx.putImageData(frame, 0, 0);
    return c;
  }

  function setImage(key, source, removeWhite) {
    const width = source.width || source.naturalWidth;
    const height = source.height || source.naturalHeight;
    if (!width || !height) throw new Error('Ảnh không có kích thước hợp lệ');
    if (removeWhite) {
      S.images[key] = removeWhiteBackground(source, width, height);
    } else {
      const copy = document.createElement('canvas');
      copy.width = width; copy.height = height;
      copy.getContext('2d').drawImage(source, 0, 0);
      S.images[key] = copy;
    }
    S.ready[key] = true;
    S.errors[key] = null;
  }

  async function load(key, path, removeWhite) {
    try {
      const response = await fetch(path, { cache: 'no-cache' });
      if (!response.ok) throw new Error('HTTP ' + response.status);
      const buffer = await response.arrayBuffer();
      const bytes = new Uint8Array(buffer);
      const isWebP = bytes[0] === 82 && bytes[1] === 73 &&
        bytes[2] === 70 && bytes[3] === 70;
      const isPng = bytes[0] === 137 && bytes[1] === 80 &&
        bytes[2] === 78 && bytes[3] === 71;
      if (!isWebP && !isPng) throw new Error('Định dạng ảnh không hợp lệ');
      const blob = new Blob([buffer], {
        type: isWebP ? 'image/webp' : 'image/png'
      });
      if (typeof createImageBitmap === 'function') {
        const bitmap = await createImageBitmap(blob);
        setImage(key, bitmap, removeWhite);
        bitmap.close && bitmap.close();
        return;
      }
      const url = URL.createObjectURL(blob);
      const img = new Image();
      img.onload = function () {
        URL.revokeObjectURL(url);
        try { setImage(key, img, removeWhite); }
        catch (error) { S.errors[key] = error.message; console.error(error); }
      };
      img.onerror = function () {
        URL.revokeObjectURL(url);
        S.errors[key] = 'Trình duyệt không giải mã được ' + path;
        console.error(S.errors[key]);
      };
      img.src = url;
    } catch (error) {
      // Fallback cho file:// hoặc trình duyệt chặn fetch.
      const img = new Image();
      img.onload = function () {
        try { setImage(key, img, removeWhite); }
        catch (err) { S.errors[key] = err.message; console.error(err); }
      };
      img.onerror = function () {
        S.errors[key] = 'Không tải được ' + path + ': ' + error.message;
        console.error(S.errors[key]);
      };
      img.src = path;
    }
  }

  S.draw = function (ctx, key, sx, sy, sw, sh, dx, dy, dw, dh, angle) {
    const img = S.images[key];
    if (!img) return false;
    const iw = img.width || img.naturalWidth, ih = img.height || img.naturalHeight;
    if (sx < 0 || sy < 0 || sx + sw > iw || sy + sh > ih) return false;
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
