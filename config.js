// src/config.js — Hằng số toàn game (Claude khởi tạo). Mọi số liệu cân bằng sửa tại đây.
window.Game = window.Game || {};

Game.CONFIG = {
  TILE: 32,
  MAP_W: 30,
  MAP_H: 25,
  VIEW_W: 800,
  VIEW_H: 600,

  // Mã loại ô bản đồ
  TILES: { GRASS: 0, WALL: 1, ROCK: 2, DARK: 3, CUSHION: 4, FOREST: 5 },
  SOLID: [1, 2], // WALL, ROCK chặn đường
  TILE_COLORS: { 0: '#3f7d3a', 1: '#2b2b36', 2: '#3f7d3a', 3: '#3a2a2e', 4: '#3f7d3a', 5: '#2f6b34' },

  PLAYER: { SIZE: 20, SPEED: 140 }, // px/giây

  // 3 cảnh giới theo GDD (need = Tu Vi cần để đột phá, null = cảnh giới tối đa)
  REALMS: [
    { name: 'Phàm Nhân',    hp: 100, mp: 50,  dmg: 15, need: 100,  aura: null },
    { name: 'Luyện Khí Kỳ', hp: 200, mp: 120, dmg: 35, need: 250,  aura: '#4ade80' },
    { name: 'Trúc Cơ Kỳ',   hp: 450, mp: 300, dmg: 80, need: null, aura: '#facc15' }
  ],

  // Đả tọa (phím C): Tu Vi/giây, và hồi HP/MP mỗi giây (nhân CUSHION_MULT khi ở trên Bồ Đoàn)
  MEDITATE: { TU_VI: 5, TU_VI_CUSHION: 10, HP_REGEN: 4, MP_REGEN: 6, CUSHION_MULT: 3 },

  // Ngự Kiếm Thuật
  SWORD: { MP_COST: 5, COOLDOWN: 0.4, SPEED: 420, RANGE: 320 },

  // Tụ Khí Thảo (Khu Đông)
  HERB: { MAX: 5, RESPAWN: 10, TU_VI: 15, MP: 20 },

  // Hỏa Lang (dành cho enemy.js của ChatGPT)
  WOLF: { MAX: 4, TU_VI_DROP: 30 }
};
