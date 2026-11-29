import { VIEW_W, VIEW_H, COLORS, TEAM, TIMING, DIFFICULTIES, SKINS, SKIN_POOL, SKIN_WEAPONS } from '../config.js';
import { VERSION, CHANGELOG, STUDIO } from '../version.js';
import { MAPS } from '../world/maps.js';
const CJK = '"Microsoft YaHei", sans-serif';

export function drawCoverBackground(g) {
  const bands = ['#20293f', '#2c3a57', '#4a4a68', '#8a5a62', '#c97a4a'];
  const bh = [40, 36, 34, 34, 30]; let y = 0;
  for (let i = 0; i < bands.length; i++) { g.rect(0, y, VIEW_W, bh[i], bands[i]); y += bh[i]; }
  g.circle(352, 64, 22, '#f2c069'); g.circle(352, 64, 16, '#f7d78a');
  g.rect(0, 150, VIEW_W, 20, '#6e4a3a');
  for (let x = 0; x < VIEW_W; x += 40) g.circle(x + 20, 152, 14, '#6e4a3a');
  g.rect(0, 168, VIEW_W, VIEW_H - 168, '#4a3628');
  g.rect(0, 168, VIEW_W, 3, '#5a4433');
  _soldier(g, 120, 150, '#2f5f8e', '#4f8fce', 1);
  _soldier(g, 352, 152, '#8e5f2f', '#cf8f4f', -1);
  for (let yy = 0; yy < VIEW_H; yy += 3) g.rect(0, yy, VIEW_W, 1, 'rgba(0,0,0,0.06)');
}
function _soldier(g, x, y, dark, base, dir) {
  g.rect(x - 5, y + 10, 4, 12, dark); g.rect(x + 1, y + 10, 4, 12, dark);
  g.rect(x - 6, y - 6, 12, 18, base); g.rect(x - 6, y - 6, 12, 4, dark);
  g.circle(x, y - 11, 5, dark); g.circle(x + dir, y - 11, 3, base);
  g.rect(dir > 0 ? x + 4 : x - 16, y - 2, 12, 3, '#26262a');
  g.rect(dir > 0 ? x + 14 : x - 18, y - 3, 4, 2, '#26262a');
}

const hover = (game, b) => game.input.mouse.x >= b.x && game.input.mouse.x <= b.x + b.w && game.input.mouse.y >= b.y && game.input.mouse.y <= b.y + b.h;
function button(g, game, b, label, size = 11, accent = false) {
  const h = hover(game, b);
  g.rect(b.x, b.y, b.w, b.h, h ? 'rgba(255,255,255,0.16)' : COLORS.panel);
  g.stroke(b.x, b.y, b.w, b.h, h || accent ? COLORS.player : COLORS.panelLine);
  g.text(label, b.x + b.w / 2, b.y + b.h / 2, { align: 'center', baseline: 'middle', color: COLORS.text, size, font: CJK });
}

export function mainMenuLayout() {
  const w = 180, h = 20, x = (VIEW_W - w) / 2;
  return [
    { id: 'start', label: '开始游戏', x, y: 112, w, h },
    { id: 'diff', label: '难度', x, y: 138, w, h },
    { id: 'skins', label: '皮肤背包', x, y: 164, w, h },
    { id: 'guide', label: '游戏指引', x, y: 190, w, h },
    { id: 'about', label: '关于游戏', x, y: 216, w, h },
    { id: 'exit', label: '退出游戏', x, y: 242, w, h },
  ];
}
export function drawTitle(g, game) {
  game.drawBackground(g);
  g.rect(0, 0, VIEW_W, VIEW_H, 'rgba(10,12,16,0.35)');
  g.text('CS RUSH', VIEW_W / 2, 46, { align: 'center', color: COLORS.text, size: 40, bold: true });
  g.text('轻量战术射击 · 维护时来一局', VIEW_W / 2, 88, { align: 'center', color: COLORS.player, size: 11, font: CJK });
  if (game.best && game.best.matches) g.text(`最佳战绩：单场 ${game.best.bestKills} 击杀 · ${game.best.bestDmg} 伤害 · 胜 ${game.best.wins}/${game.best.matches}`, VIEW_W / 2, 100, { align: 'center', color: COLORS.dim, size: 7, font: CJK });
  for (const b of mainMenuLayout()) button(g, game, b, b.id === 'diff' ? `难度：${DIFFICULTIES[game.difficulty].label}` : b.label, b.id === 'start' ? 11 : 10, b.id === 'start');
  button(g, game, titleGear(), '设置', 8);
  g.text(`v${VERSION} · ${STUDIO.event}`, VIEW_W / 2, 264, { align: 'center', color: COLORS.dim, size: 7, font: CJK });
}

export function titleGear() { return { x: 440, y: 10, w: 30, h: 14 }; }

export function pauseLayout() {
  return {
    resume: { x: 150, y: 96, w: 180, h: 20 },
    settings: { x: 150, y: 122, w: 180, h: 20 },
    quit: { x: 150, y: 148, w: 180, h: 20 },
  };
}
export function drawPause(g, game) {
  g.rect(0, 0, VIEW_W, VIEW_H, 'rgba(8,10,14,0.62)');
  g.rect(120, 70, 240, 110, COLORS.panel); g.stroke(120, 70, 240, 110, COLORS.panelLine);
  g.text('已暂停', VIEW_W / 2, 82, { align: 'center', color: COLORS.text, size: 14, font: CJK, bold: true });
  const L = pauseLayout();
  button(g, game, L.resume, '继续游戏', 11, true);
  button(g, game, L.settings, '设置', 10);
  button(g, game, L.quit, '回标题', 10);
  g.text('Esc 继续游戏', VIEW_W / 2, 176, { align: 'center', color: COLORS.dim, size: 7, font: CJK });
}

export function skinLayout(game) {
  const weapons = SKIN_WEAPONS.map((w, i) => ({ id: w.id, x: 58, y: 56 + i * 18, w: 128, h: 16 }));
  const skins = [{ id: 'none', x: 200, y: 56, w: 232, h: 16 }].concat(SKIN_POOL.map((s, i) => ({ id: s, x: 200, y: 78 + i * 28, w: 232, h: 26 })));
  return { weapons, skins, back: { x: 150, y: 228, w: 180, h: 16 } };
}
export function drawSkins(g, game) {
  game.drawBackground(g);
  g.rect(0, 0, VIEW_W, VIEW_H, 'rgba(10,12,16,0.66)');
  g.rect(48, 24, 400, 226, COLORS.panel); g.stroke(48, 24, 400, 226, COLORS.panelLine);
  g.text('皮肤背包', 248, 30, { align: 'center', color: COLORS.text, size: 13, bold: true, font: CJK });
  const L = skinLayout(game);
  for (const w of L.weapons) {
    const sel = game.skinSel === w.id; const h = hover(game, w);
    if (sel || h) g.rect(w.x, w.y, w.w, w.h, sel ? 'rgba(90,160,255,0.22)' : 'rgba(255,255,255,0.08)');
    const name = (SKIN_WEAPONS.find(x => x.id === w.id) || {}).name || w.id;
    g.text(name, w.x + 4, w.y + 2, { color: sel ? COLORS.player : COLORS.text, size: 8, font: CJK });
    const eq = game.skins.equipped[w.id];
    if (eq && SKINS[eq]) g.text(SKINS[eq].name, w.x + w.w - 4, w.y + 4, { align: 'right', color: SKINS[eq].rarCol, size: 6, font: CJK });
  }
  const selName = (SKIN_WEAPONS.find(x => x.id === game.skinSel) || {}).name || '';
  g.text(`${selName} · 可用皮肤`, 200, 44, { color: COLORS.dim, size: 8, font: CJK });
  for (const sb of L.skins) {
    const h = hover(game, sb);
    if (sb.id === 'none') {
      g.rect(sb.x, sb.y, sb.w, sb.h, h ? 'rgba(255,255,255,0.12)' : 'rgba(255,255,255,0.04)');
      g.text('原厂无皮（卸下）', sb.x + 6, sb.y + 2, { color: COLORS.text, size: 8, font: CJK });
      continue;
    }
    const sk = SKINS[sb.id]; const owned = game.skins.owned.includes(sb.id); const eq = game.skins.equipped[game.skinSel] === sb.id;
    g.rect(sb.x, sb.y, sb.w, sb.h, eq ? 'rgba(90,160,255,0.20)' : (h && owned ? 'rgba(255,255,255,0.10)' : 'rgba(255,255,255,0.04)'));
    g.stroke(sb.x, sb.y, sb.w, sb.h, eq ? COLORS.player : 'rgba(255,255,255,0.08)');
    g.rect(sb.x + 5, sb.y + 6, 14, 14, sk.pal.metal); g.rect(sb.x + 5, sb.y + 6, 14, 5, sk.pal.hi); g.rect(sb.x + 5, sb.y + 6, 14, 14, 'transparent');
    g.stroke(sb.x + 5, sb.y + 6, 14, 14, sk.rarCol);
    g.text(sk.name, sb.x + 26, sb.y + 4, { color: owned ? COLORS.text : COLORS.dim, size: 8, font: CJK });
    g.text(`${sk.rarity}${owned ? (eq ? ' · 已装备' : ' · 点击装备') : ' · 未拥有（赛后掉落）'}`, sb.x + 26, sb.y + 15, { color: owned ? sk.rarCol : COLORS.dim, size: 6, font: CJK });
  }
  button(g, game, L.back, '返回主菜单', 9);
}

export function settingsLayout() {  return {
    volBar: { x: 150, y: 66, w: 180, h: 10 },
    recoilBar: { x: 150, y: 88, w: 180, h: 10 },
    shake: { x: 150, y: 108, w: 50, h: 16 },
    spread: { x: 290, y: 108, w: 50, h: 16 },
    back: { x: 150, y: 176, w: 180, h: 18 },
  };
}
export function drawSettings(g, game) {
  g.rect(0, 0, VIEW_W, VIEW_H, 'rgba(8,10,14,0.6)');
  g.rect(70, 46, 340, 156, COLORS.panel); g.stroke(70, 46, 340, 156, COLORS.panelLine);
  g.text('设置', VIEW_W / 2, 58, { align: 'center', color: COLORS.text, size: 14, font: CJK, bold: true });
  const L = settingsLayout();
  g.text('主音量', 84, 71, { color: COLORS.text, size: 9, font: CJK });
  g.rect(L.volBar.x, L.volBar.y, L.volBar.w, L.volBar.h, 'rgba(0,0,0,0.5)');
  g.rect(L.volBar.x, L.volBar.y, L.volBar.w * game.settings.vol, L.volBar.h, COLORS.player);
  g.stroke(L.volBar.x, L.volBar.y, L.volBar.w, L.volBar.h, COLORS.panelLine);
  g.text(`${Math.round(game.settings.vol * 100)}%`, 338, 71, { color: COLORS.dim, size: 8 });
  g.text('后坐力', 84, 93, { color: COLORS.text, size: 9, font: CJK });
  g.rect(L.recoilBar.x, L.recoilBar.y, L.recoilBar.w, L.recoilBar.h, 'rgba(0,0,0,0.5)');
  g.rect(L.recoilBar.x, L.recoilBar.y, L.recoilBar.w * (game.settings.recoil / 2), L.recoilBar.h, COLORS.money);
  g.stroke(L.recoilBar.x, L.recoilBar.y, L.recoilBar.w, L.recoilBar.h, COLORS.panelLine);
  g.text(`${Math.round(game.settings.recoil * 100)}%`, 338, 93, { color: COLORS.dim, size: 8 });
  g.text('屏幕震动', 84, 116, { color: COLORS.text, size: 9, font: CJK });
  button(g, game, L.shake, game.settings.shake ? '开' : '关', 9, game.settings.shake);
  g.text('动态扩散', 224, 116, { color: COLORS.text, size: 9, font: CJK });
  button(g, game, L.spread, game.settings.spread ? '开' : '关', 9, game.settings.spread);
  g.text('WASD 移动 · C 蹲下 · 鼠标瞄准 / 左键射击 · R 换弹 · 1/2 切枪 · 3 蝴蝶刀（再按切电击枪）', 84, 136, { color: COLORS.dim, size: 7, font: CJK });
  g.text('4 切投掷物（左键蓄力投掷） · G 快速投掷 · H 换雷 · E 下包 / 拆包 / 阵亡接管队友', 84, 147, { color: COLORS.dim, size: 7, font: CJK });
  g.text('B 购买 · T 一键购买 · Tab 战绩 · M 静音 · Esc 暂停 / 返回 · 走上楼梯可上二楼', 84, 158, { color: COLORS.dim, size: 7, font: CJK });
  button(g, game, L.back, '返回', 10);
}

export function difficultyLayout() {
  return {
    options: [
      { id: 'easy', x: 104, y: 108, w: 88, h: 26 },
      { id: 'normal', x: 196, y: 108, w: 88, h: 26 },
      { id: 'hard', x: 288, y: 108, w: 88, h: 26 },
    ],
    back: { x: 150, y: 160, w: 180, h: 18 },
  };
}
export function drawDifficulty(g, game) {
  game.drawBackground(g);
  g.rect(0, 0, VIEW_W, VIEW_H, 'rgba(8,10,14,0.6)');
  g.rect(90, 70, 300, 120, COLORS.panel); g.stroke(90, 70, 300, 120, COLORS.panelLine);
  g.text('选择难度', VIEW_W / 2, 82, { align: 'center', color: COLORS.text, size: 14, font: CJK, bold: true });
  const L = difficultyLayout();
  for (const o of L.options) button(g, game, o, DIFFICULTIES[o.id].label, 11, o.id === game.difficulty);
  g.text(DIFFICULTIES[game.difficulty].desc, VIEW_W / 2, 142, { align: 'center', color: COLORS.dim, size: 8, font: CJK });
  button(g, game, L.back, '返回标题', 10);
}

export function mapSelectLayout() {
  return {
    cards: [
      { id: 'mirage', x: 10, y: 56, w: 108, h: 110 },
      { id: 'dust2', x: 125, y: 56, w: 108, h: 110 },
      { id: 'jungle', x: 240, y: 56, w: 108, h: 110 },
      { id: 'snow', x: 355, y: 56, w: 108, h: 110 },
    ],
    format: { x: 150, y: 176, w: 180, h: 18 },
    confirm: { x: 150, y: 198, w: 180, h: 20 },
    back: { x: 150, y: 222, w: 180, h: 16 },
  };
}
function drawMapThumb(g, def, x, y, w, h) {
  g.rect(x, y, w, h, '#2b303b');
  const sx = w / def.cols, sy = h / def.rows;
  g.rect(x + (def.cols / 2 - 3) * sx, y, 6 * sx, h, 'rgba(255,255,255,0.06)');
  const thumbCol = { A: 'rgba(184,86,63,0.55)', B: 'rgba(63,127,184,0.55)', C: 'rgba(127,206,127,0.55)' };
  for (const k of Object.keys(def.sites)) {
    const a = def.sites[k];
    g.rect(x + a[0] * sx, y + a[1] * sy, (a[2] - a[0] + 1) * sx, (a[3] - a[1] + 1) * sy, thumbCol[k]);
  }
  for (const t of ['T', 'CT']) {
    const a = def.spawns[t];
    g.rect(x + a[0] * sx, y + a[1] * sy, (a[2] - a[0] + 1) * sx, (a[3] - a[1] + 1) * sy, t === 'T' ? 'rgba(207,143,79,0.5)' : 'rgba(79,143,206,0.5)');
  }
  for (const u of (def.upper || [])) {
    g.stroke(x + u.rect[0] * sx, y + u.rect[1] * sy, (u.rect[2] - u.rect[0] + 1) * sx, (u.rect[3] - u.rect[1] + 1) * sy, 'rgba(255,255,255,0.45)');
    g.text('2F', x + (u.rect[0] + u.rect[2]) / 2 * sx, y + (u.rect[1] + u.rect[3]) / 2 * sy, { align: 'center', baseline: 'middle', color: 'rgba(255,255,255,0.7)', size: 6, bold: true });
  }
  g.stroke(x, y, w, h, COLORS.panelLine);
}
export function drawMapSelect(g, game) {
  game.drawBackground(g);
  g.rect(0, 0, VIEW_W, VIEW_H, 'rgba(10,12,16,0.62)');
  g.text('选择地图与赛制', VIEW_W / 2, 28, { align: 'center', color: COLORS.text, size: 16, bold: true, font: CJK });
  const L = mapSelectLayout();
  for (const c of L.cards) {
    const def = MAPS[c.id]; const sel = game.selMap === c.id; const h = hover(game, c);
    g.rect(c.x, c.y, c.w, c.h, COLORS.panel);
    g.stroke(c.x, c.y, c.w, c.h, sel ? COLORS.player : (h ? COLORS.panelLine : 'rgba(255,255,255,0.1)'));
    drawMapThumb(g, def, c.x + 8, c.y + 8, c.w - 16, 56);
    g.text(def.name, c.x + c.w / 2, c.y + 72, { align: 'center', color: sel ? COLORS.player : COLORS.text, size: 11, font: CJK, bold: true });
    g.text(def.subtitle, c.x + c.w / 2, c.y + 88, { align: 'center', color: COLORS.dim, size: 8, font: CJK });
  }
  button(g, game, L.format, `赛制：${game.selFormat.name}`, 9);
  button(g, game, L.confirm, '确认并开始', 10, true);
  button(g, game, L.back, '返回', 9);
}

export function drawLoading(g, game) {
  game.drawBackground(g);
  g.rect(0, 0, VIEW_W, VIEW_H, 'rgba(10,12,16,0.45)');
  g.text(MAPS[game.rematch ? game.mapId : game.selMap].name, VIEW_W / 2, 110, { align: 'center', color: COLORS.text, size: 20, bold: true, font: CJK });
  g.text('加载地图…', VIEW_W / 2, 140, { align: 'center', color: COLORS.dim, size: 9, font: CJK });
  const w = 240, x = (VIEW_W - w) / 2, y = 170;
  g.rect(x, y, w, 6, 'rgba(0,0,0,0.5)');
  g.rect(x, y, w * Math.min(1, game.loadT / TIMING.loading), 6, COLORS.player);
}

export function overtimeLayout() {
  return { yes: { x: 120, y: 152, w: 110, h: 24 }, no: { x: 250, y: 152, w: 110, h: 24 } };
}
export function drawOvertime(g, game) {
  g.rect(0, 0, VIEW_W, VIEW_H, 'rgba(10,12,16,0.72)');
  g.rect(90, 70, 300, 120, COLORS.panel); g.stroke(90, 70, 300, 120, COLORS.panelLine);
  g.text(`比分 CT ${game.scores.CT} : ${game.scores.T} T · 平局`, VIEW_W / 2, 84, { align: 'center', color: COLORS.text, size: 12, font: CJK, bold: true });
  g.text('是否进入加时赛？', VIEW_W / 2, 108, { align: 'center', color: COLORS.player, size: 14, font: CJK, bold: true });
  g.text('加时 $16000 · 攻防换边 · MR3', VIEW_W / 2, 130, { align: 'center', color: COLORS.dim, size: 8, font: CJK });
  const L = overtimeLayout();
  button(g, game, L.yes, '是 · 进入加时', 10, true);
  button(g, game, L.no, '否 · 结束比赛', 10);
}

export function matchEndLayout() {
  return { rematch: { x: 150, y: 196, w: 180, h: 20 }, exit: { x: 150, y: 220, w: 180, h: 20 } };
}
export function drawMatchEnd(g, game) {
  if (game.skinDrop && game.dropAnim < 1.8 && SKINS[game.skinDrop]) {
    const sk = SKINS[game.skinDrop];
    const t = Math.min(1, game.dropAnim / 0.45);
    const e = 1 - Math.pow(1 - t, 3);
    g.rect(0, 0, VIEW_W, VIEW_H, 'rgba(6,8,12,0.85)');
    const cx = VIEW_W / 2, cy = 118, cw = 170 * e, chh = 92 * e;
    if (e > 0.05) {
      const ctx = g.ctx; ctx.save(); ctx.globalAlpha = e;
      g.glow(cx, cy, 60, 'rgba(255,255,255,0.10)', 'rgba(255,255,255,0)');
      g.rect(cx - cw / 2, cy - chh / 2, cw, chh, 'rgba(16,18,24,0.96)');
      g.stroke(cx - cw / 2, cy - chh / 2, cw, chh, sk.rarCol, 1.5);
      g.rect(cx - cw / 2, cy - chh / 2, cw, 3, sk.rarCol);
      g.rect(cx - 24 * e, cy - 26 * e, 48 * e, 30 * e, sk.pal.metal);
      g.rect(cx - 24 * e, cy - 26 * e, 48 * e, 11 * e, sk.pal.hi);
      g.stroke(cx - 24 * e, cy - 26 * e, 48 * e, 30 * e, sk.rarCol, 1);
      if (t >= 1) {
        g.text('皮肤掉落！', cx, cy - 52, { align: 'center', color: COLORS.text, size: 12, bold: true, font: CJK });
        g.text(sk.name, cx, cy + 14, { align: 'center', color: sk.rarCol, size: 10, bold: true, font: CJK });
        g.text(sk.rarity, cx, cy + 26, { align: 'center', color: COLORS.dim, size: 8, font: CJK });
        if (game.dropAnim > 1.0) g.text('点击继续', cx, cy + 44, { align: 'center', color: `rgba(143,211,255,${(0.5 + 0.5 * Math.sin(game.time * 5)).toFixed(2)})`, size: 8, font: CJK });
      }
      ctx.restore();
    }
    return;
  }
  g.rect(0, 0, VIEW_W, VIEW_H, 'rgba(8,10,14,0.85)');
  const w = game.matchWinner;
  const title = !w ? '平局' : (w === game.playerSide ? '胜利！' : '失败');
  const col = !w ? COLORS.dim : (w === game.playerSide ? COLORS.good : COLORS.bad);
  g.text(title, VIEW_W / 2, 18, { align: 'center', color: col, size: 22, bold: true, font: CJK });
  g.text(`最终比分 CT ${game.scores.CT} : ${game.scores.T} T`, VIEW_W / 2, 44, { align: 'center', color: COLORS.text, size: 10, font: CJK });
  if (game.lastRating) {
    const gc = game.lastRating.grade === 'S' ? '#e8c060' : game.lastRating.grade === 'A' ? COLORS.good : game.lastRating.grade === 'B' ? COLORS.player : COLORS.dim;
    g.text(`本场评价 ${game.lastRating.grade} · ${game.lastRating.score} 分`, VIEW_W / 2, 56, { align: 'center', color: gc, size: 10, bold: true, font: CJK });
  }
  if (game.skinDrop && SKINS[game.skinDrop]) g.text(`掉落皮肤：${SKINS[game.skinDrop].name}（${SKINS[game.skinDrop].rarity}）· 去皮肤背包装备`, VIEW_W / 2, 188, { align: 'center', color: SKINS[game.skinDrop].rarCol, size: 7, font: CJK });
  const x = 70, y = 60, pw = 340, ph = 124;
  g.rect(x, y, pw, ph, 'rgba(12,14,18,0.92)'); g.stroke(x, y, pw, ph, 'rgba(255,255,255,0.15)');
  g.text('玩家', x + 24, y + 5, { color: COLORS.dim, size: 7, font: CJK });
  g.text('击杀', x + 142, y + 5, { align: 'center', color: COLORS.dim, size: 7, font: CJK });
  g.text('阵亡', x + 172, y + 5, { align: 'center', color: COLORS.dim, size: 7, font: CJK });
  g.text('伤害', x + 206, y + 5, { align: 'center', color: COLORS.dim, size: 7, font: CJK });
  g.text('爆头', x + 240, y + 5, { align: 'center', color: COLORS.dim, size: 7, font: CJK });
  g.text('下包', x + 268, y + 5, { align: 'center', color: COLORS.dim, size: 7, font: CJK });
  g.text('拆包', x + 296, y + 5, { align: 'center', color: COLORS.dim, size: 7, font: CJK });
  g.text('金钱', x + 326, y + 5, { align: 'center', color: COLORS.dim, size: 7, font: CJK });
  const rows = [...game.actors].sort((a, b) => (a.team === b.team ? b.kills - a.kills : (a.team === 'CT' ? -1 : 1)));
  rows.forEach((a, i) => {
    const ry = y + 16 + i * 11;
    if (a.isPlayer) g.rect(x + 2, ry - 2, pw - 4, 10, 'rgba(90,160,255,0.15)');
    g.rect(x + 10, ry + 2, 8, 8, a.team === TEAM.CT ? COLORS.ct : COLORS.t);
    g.text(a.isPlayer ? '你' : a.name, x + 24, ry, { color: a.isPlayer ? COLORS.player : COLORS.text, size: 8, font: CJK });
    g.text(`${a.kills}`, x + 142, ry, { align: 'center', color: COLORS.text, size: 8 });
    g.text(`${a.deaths}`, x + 172, ry, { align: 'center', color: COLORS.dim, size: 8 });
    g.text(`${Math.round(a.dmgDealt)}`, x + 206, ry, { align: 'center', color: COLORS.text, size: 8 });
    g.text(`${a.headshots}`, x + 240, ry, { align: 'center', color: COLORS.dim, size: 8 });
    g.text(`${a.plants}`, x + 268, ry, { align: 'center', color: COLORS.dim, size: 8 });
    g.text(`${a.defuses}`, x + 296, ry, { align: 'center', color: COLORS.dim, size: 8 });
    g.text(`$${a.money}`, x + 326, ry, { align: 'center', color: COLORS.money, size: 8 });
  });
  const L = matchEndLayout();
  button(g, game, L.rematch, '再来一局', 11, true);
  button(g, game, L.exit, '退出游戏', 11);
}

export function aboutBack() { return { x: 150, y: 236, w: 180, h: 18 }; }
const ABOUT_STEP = { staff: 11, head: 10, note: 9, gap: 3 };
function aboutContentHeight() {
  let h = 12 + STUDIO.staff.length * ABOUT_STEP.staff + 4 + 12;
  for (const c of CHANGELOG) h += ABOUT_STEP.head + c.notes.length * ABOUT_STEP.note + ABOUT_STEP.gap;
  return h;
}
export function aboutMaxScroll() { return Math.max(0, aboutContentHeight() - 144); }
export function drawAbout(g, game) {
  const x = 50, y = 22, w = 380, h = 206;
  g.rect(x, y, w, h, COLORS.panel); g.stroke(x, y, w, h, COLORS.panelLine);
  g.text('关于游戏', x + w / 2, y + 8, { align: 'center', color: COLORS.text, size: 14, bold: true, font: CJK });
  g.text(`当前版本 v${VERSION}`, x + w / 2, y + 26, { align: 'center', color: COLORS.player, size: 10, font: CJK });
  const top = y + 40, viewH = 144;
  const max = aboutMaxScroll();
  const scroll = Math.max(0, Math.min(max, game.aboutScroll || 0));
  game.aboutScroll = scroll;
  const ctx = g.ctx;
  ctx.save();
  ctx.beginPath(); ctx.rect(x + 1, top, w - 14, viewH); ctx.clip();
  ctx.translate(0, -scroll);
  let yy = top;
  g.text(`开发团队：${STUDIO.name}`, x + 12, yy, { color: COLORS.text, size: 8, font: CJK }); yy += 12;
  for (const s of STUDIO.staff) { g.text(`· ${s.role} — ${s.name}`, x + 16, yy, { color: COLORS.dim, size: 8, font: CJK }); yy += ABOUT_STEP.staff; }
  yy += 4;
  g.text('版本迭代', x + 12, yy, { color: COLORS.text, size: 9, font: CJK, bold: true }); yy += 12;
  for (const c of CHANGELOG) {
    g.text(`v${c.v}（${c.date}）`, x + 16, yy, { color: COLORS.player, size: 8, font: CJK }); yy += ABOUT_STEP.head;
    for (const n of c.notes) { g.text('· ' + n, x + 22, yy, { color: COLORS.dim, size: 7, font: CJK }); yy += ABOUT_STEP.note; }
    yy += ABOUT_STEP.gap;
  }
  ctx.restore();
  if (max > 0) {
    const trackH = viewH, thumbH = Math.max(12, trackH * viewH / (viewH + max));
    const thumbY = top + (trackH - thumbH) * (scroll / max);
    g.rect(x + w - 9, top, 3, trackH, 'rgba(255,255,255,0.10)');
    g.rect(x + w - 9, thumbY, 3, thumbH, 'rgba(143,211,255,0.55)');
    g.text('滚轮 / ↑↓ 浏览', x + w - 14, y + h - 12, { align: 'right', color: COLORS.dim, size: 7, font: CJK });
  }
  g.text(STUDIO.repo, x + 12, y + h - 12, { color: COLORS.dim, size: 7 });
  button(g, game, aboutBack(), '返回主菜单', 9);
}

export function guideBack() { return { x: 150, y: 232, w: 180, h: 16 }; }
const GUIDE_SECTIONS = [
  ['基础操作', COLORS.player, [
    'WASD 移动 · 鼠标瞄准 / 左键射击 · R 换弹',
    '1/2/3/4 切枪：主武器 / 手枪 / 宙斯(CT) / 军刀',
    'C 蹲下(更准更静) · Shift 慢走(无脚步声)',
    '4 切投掷物后左键蓄力投掷 · G 快速投掷 · H 换雷种',
    'B 购买菜单 · T 一键推荐购买 · Tab 战绩 · Esc 暂停',
  ]],
  ['回合流程', COLORS.good, [
    '每队 5 人 · 购买 15 秒 → 回合 115 秒 · 七分制(MR6)',
    'T：持包者到 A/B 点按住 E 下包(3.2s)，炸弹 40 秒引爆',
    'CT：按住 E 拆包 10 秒(拆弹器 5 秒)，别丢了拆弹器',
    '胜利条件：歼灭对方 / 炸弹引爆(T) / 拆除炸弹(CT) / 时间到(CT)',
    '6-6 平局时可选加时赛：$16000 · 换边 · MR3',
  ]],
  ['二楼与楼梯', COLORS.money, [
    '走到「楼梯」标记即上二楼，再走回楼梯即下楼',
    '二楼可俯视射击包点内的敌人，一楼打不到二楼的人',
    '迷城 apps/palace、丛林/雪地树屋都有二楼，dust2 为纯一楼双点图',
    '小地图右下角显示你在 1F 还是 2F，异层单位半透明',
  ]],
  ['道具效果', '#e07a6a', [
    '闪光弹：看到爆白的人失明 2 秒 · 高爆手雷：范围伤害',
    '烟雾弹：封住一片视线(半径 52) · 燃烧弹：火区持续掉血',
    '手雷够高可以翻越木箱，蓄力越满扔得越远',
    '机器人也会用道具：进点前闪、下包后火封你拆包路线',
  ]],
  ['经济与皮肤', '#b06adf', [
    '击杀/胜利/下包/拆包都有奖金 · 连败补偿递增(购买页有提示)',
    '买不起就 eco 存钱：购买页左上角显示经济档位标签',
    '每场比赛后 75% 概率掉落皮肤，主菜单「皮肤背包」装备',
    '皮肤会改变枪身颜色、弹道曳光和刀光特效',
  ]],
  ['对手情报', '#e8c060', [
    '机器人有视野锥：侧面和背后看不见你——绕后偷袭有收益',
    '军刀背后刺杀一击必杀($1500)，正面挥砍 50 伤害',
    '它们会点射、贴掩体、残血撤退、听到枪声来调查',
    '中近距离能看到飞来的子弹并侧身闪避(难度越高越灵活)',
  ]],
];
function guideContentHeight() {
  let h = 0;
  for (const s of GUIDE_SECTIONS) h += 16 + s[2].length * 11 + 8;
  return h;
}
export function guideMaxScroll() { return Math.max(0, guideContentHeight() - 176); }
export function drawGuide(g, game) {
  const x = 50, y = 20, w = 380, h = 228;
  g.rect(x, y, w, h, COLORS.panel); g.stroke(x, y, w, h, COLORS.panelLine);
  g.text('游戏指引', x + w / 2, y + 6, { align: 'center', color: COLORS.text, size: 13, bold: true, font: CJK });
  const top = y + 26, viewH = 176;
  const max = guideMaxScroll();
  const scroll = Math.max(0, Math.min(max, game.guideScroll || 0));
  game.guideScroll = scroll;
  const ctx = g.ctx;
  ctx.save();
  ctx.beginPath(); ctx.rect(x + 1, top, w - 14, viewH); ctx.clip();
  ctx.translate(0, -scroll);
  let yy = top;
  for (const [title, col, lines] of GUIDE_SECTIONS) {
    g.text('■ ' + title, x + 12, yy, { color: col, size: 9, bold: true, font: CJK }); yy += 15;
    for (const ln of lines) { g.text('· ' + ln, x + 18, yy, { color: COLORS.text, size: 7, font: CJK }); yy += 11; }
    yy += 8;
  }
  ctx.restore();
  if (max > 0) {
    const trackH = viewH, thumbH = Math.max(12, trackH * viewH / (viewH + max));
    const thumbY = top + (trackH - thumbH) * (scroll / max);
    g.rect(x + w - 9, top, 3, trackH, 'rgba(255,255,255,0.10)');
    g.rect(x + w - 9, thumbY, 3, thumbH, 'rgba(143,211,255,0.55)');
    g.text('滚轮 / ↑↓ 浏览', x + w - 14, y + h - 12, { align: 'right', color: COLORS.dim, size: 7, font: CJK });
  }
  button(g, game, guideBack(), '返回主菜单', 9);
}

export function exitBack() { return { x: 150, y: 180, w: 180, h: 22 }; }export function drawExit(g, game) {
  game.drawBackground(g);
  g.rect(0, 0, VIEW_W, VIEW_H, 'rgba(10,12,16,0.6)');
  g.text('感谢游玩 CS Rush', VIEW_W / 2, 90, { align: 'center', color: COLORS.text, size: 20, bold: true, font: CJK });
  g.text('浏览器不允许脚本关闭标签页，已为你停留在此。', VIEW_W / 2, 124, { align: 'center', color: COLORS.dim, size: 9, font: CJK });
  button(g, game, exitBack(), '返回主菜单', 10);
}

export function drawRoundEnd(g, game) {
  g.rect(0, 0, VIEW_W, VIEW_H, 'rgba(8,10,14,0.35)');
  const teamCol = game.roundWinner === TEAM.CT ? COLORS.ct : COLORS.t;
  const x = 90, y = 96, w = 300, h = 70;
  g.rect(x, y, w, h, 'rgba(12,14,18,0.92)');
  g.rect(x, y, 4, h, teamCol);
  g.stroke(x, y, w, h, 'rgba(255,255,255,0.15)');
  g.text(`${game.roundWinner === TEAM.CT ? '反恐精英' : '恐怖分子'} 获胜`, x + 16, y + 10, { color: teamCol, size: 16, bold: true, font: CJK });
  g.text(game.roundReason, x + 16, y + 32, { color: COLORS.text, size: 9, font: CJK });
  g.text(`比分 CT ${game.scores.CT} : ${game.scores.T} T`, x + w - 12, y + 12, { align: 'right', color: COLORS.dim, size: 9 });
  if (game.roundMvp) g.text(`★ MVP  ${game.roundMvp.name}  (${game.roundMvp.roundKills} 击杀 · ${Math.round(game.roundMvp.roundDmg)} 伤害)`, x + 16, y + 48, { color: '#e8c060', size: 8, font: CJK });
  g.text(`下一回合 ${Math.max(0, Math.ceil(game.stateT))}s`, x + w - 12, y + 60, { align: 'right', color: COLORS.dim, size: 7, font: CJK });
}

export function drawRoundOver(g, game) {
  const teamCol = game.roundWinner === TEAM.CT ? COLORS.ct : COLORS.t;
  const w = 300, x = (VIEW_W - w) / 2, y = 8;
  g.rect(x, y, w, 26, 'rgba(12,14,18,0.85)');
  g.rect(x, y, 3, 26, teamCol);
  g.text(`${game.roundWinner === TEAM.CT ? '反恐精英' : '恐怖分子'} 获胜 · ${game.roundReason}`, x + 12, y + 8, { color: teamCol, size: 10, bold: true, font: CJK });
  g.text(`收尾 ${Math.max(0, Math.ceil(game.stateT))}s · 可移动 / 射击 / 捡枪`, x + 12, y + 18, { color: COLORS.dim, size: 7, font: CJK });
}

export function drawScoreboard(g, game) {
  g.rect(0, 0, VIEW_W, VIEW_H, 'rgba(6,8,12,0.55)');
  const x = 30, y = 60, w = 420, h = 150;
  g.rect(x, y, w, h, 'rgba(12,14,18,0.95)');
  g.stroke(x, y, w, h, 'rgba(255,255,255,0.18)');
  g.text(`CT ${game.scores.CT} : ${game.scores.T} T`, x + w / 2, y + 12, { align: 'center', color: COLORS.text, size: 14, bold: true });
  g.text(`第 ${game.round} 回合`, x + w / 2, y + 24, { align: 'center', color: COLORS.dim, size: 7, font: CJK });
  [TEAM.CT, TEAM.T].forEach((team, ci) => {
    const cx = x + 10 + ci * 205;
    const col = team === TEAM.CT ? COLORS.ct : COLORS.t;
    g.text(team === TEAM.CT ? '反恐精英' : '恐怖分子', cx, y + 36, { color: col, size: 9, bold: true, font: CJK });
    g.text('K', cx + 90, y + 36, { align: 'right', color: COLORS.dim, size: 7 });
    g.text('D', cx + 115, y + 36, { align: 'right', color: COLORS.dim, size: 7 });
    g.text('伤害', cx + 150, y + 36, { align: 'right', color: COLORS.dim, size: 7, font: CJK });
    g.text('$', cx + 190, y + 36, { align: 'right', color: COLORS.dim, size: 7 });
    const rows = game.actors.filter(a => a.team === team).sort((a, b) => b.kills - a.kills || b.dmgDealt - a.dmgDealt);
    rows.forEach((a, i) => {
      const ry = y + 50 + i * 16;
      if (a.isPlayer) g.rect(cx - 4, ry - 8, 198, 14, 'rgba(143,211,255,0.15)');
      g.circle(cx + 2, ry - 3, 2, a.alive ? col : 'rgba(120,120,120,0.5)');
      g.text(a.name, cx + 8, ry, { color: a.alive ? COLORS.text : COLORS.dim, size: 8, font: CJK });
      g.text(`${a.kills}`, cx + 90, ry, { align: 'right', color: COLORS.text, size: 8 });
      g.text(`${a.deaths}`, cx + 115, ry, { align: 'right', color: COLORS.dim, size: 8 });
      g.text(`${Math.round(a.dmgDealt)}`, cx + 150, ry, { align: 'right', color: COLORS.dim, size: 8 });
      g.text(`${a.money}`, cx + 190, ry, { align: 'right', color: COLORS.money, size: 8 });
    });
  });
  g.text('按住 Tab 查看 · 松开关闭', x + w / 2, y + h - 8, { align: 'center', color: COLORS.dim, size: 7, font: CJK });
}
