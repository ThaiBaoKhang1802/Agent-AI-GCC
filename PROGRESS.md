# NHẬT KÝ TIẾN ĐỘ (PROGRESS)

- **[Tech Lead]:** Khởi tạo workspace 3 file nền tảng.
- **[Gemini]:** Hoàn thiện `GDD.md` cho game Pixel Tu Tiên (MVP 1 Map: Thanh Vân Sơn Cốc) | Tạo/Sửa: `GDD.md`, `PROGRESS.md` | Việc tiếp theo: **Claude** dựng bộ khung chạy được bản thô (MVP) gồm `index.html`, `src/config.js`, `src/map.js`, `src/player.js`, `src/main.js` (vẽ tạm bằng hình khối/pixel đơn giản để test di chuyển, phóng kiếm, đả tọa và đột phá).
- **[Claude]:** Đã dựng khung MVP chạy được trên trình duyệt (map 30x25 có tường/đá, nhân vật pixel tạm, Bồ Đoàn, Tụ Khí Thảo, vùng quái, đả tọa, đột phá 3 cảnh giới, phi kiếm, camera, HUD tạm) | File đã tạo: index.html, src/config.js, src/map.js, src/player.js, src/main.js | Việc tiếp theo: ChatGPT viết src/enemy.js (đọc Game.Map.wolfSpawns và Game.Player.swords[].dmg, cộng Tu Vi qua Game.Player.addTuVi), src/ui.js thay HUD tạm trong main.js, src/sprites.js, style.css; Gemini rà lại cân bằng chỉ số và hồi MP.
