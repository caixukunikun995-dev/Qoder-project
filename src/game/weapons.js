import { WEAPONS, GEAR, NADES, TEAM, BOT, SPREAD, spreadCat, NADE_THROW, KNIFE, weaponsFor } from '../config.js';
import { rand, dist, angleTo } from '../engine/math.js';
import { Bullet } from '../entities/bullet.js';

export function tryFire(game, actor, angle) {
  if (!actor.alive || actor.reloadT > 0 || actor.fireCd > 0) return false;
  const w = actor.cur(); const def = WEAPONS[w.id];
  if (def.cat === 'melee') return fireKnife(game, actor, def, angle);
  if (w.mag <= 0) { startReload(actor); return false; }
  if (def.id === 'zeus') return fireZeus(game, actor, def, angle);
  w.mag--; actor.fireCd = def.delay * (actor.isPlayer ? 1 : BOT.fireMul);
  const rs = actor.isPlayer ? game.settings.recoil : 1;
  actor.recoil = Math.min(actor.recoil + (actor.isPlayer ? 0.035 : 0.02) * rs, actor.isPlayer ? 0.2 * Math.max(1, rs) : 0.12);
  actor.muzzleT = 0.06;
  const cat = spreadCat(def);
  const dyn = actor.isPlayer && !game.settings.spread ? 0 : 1;
  let patOff = 0; let spread;
  if (actor.isPlayer) {
    // 固定弹道图案：连射按序偏移可背板；蹲下收紧、移动放大、急停后 0.35s 内残余惩罚渐消
    actor._patIdx = game.time - (actor._patT === undefined ? 99 : actor._patT) < 1.0 ? (actor._patIdx || 0) + 1 : 0;
    actor._patT = game.time;
    const P = SPREAD.pattern[cat] || SPREAD.pattern.rifle;
    const crouchMul = actor.crouching ? 0.6 : 1;
    const still = Math.min(1, (actor.stillT || 0) / 0.35);
    const moveMul = actor.moving ? 1.7 : 1 + (1 - still) * 0.7;
    patOff = P[actor._patIdx % P.length] * (0.4 + rs * 0.6) * crouchMul * moveMul;
    game.lastPatOff = patOff;
    spread = (def.spread * 0.25 + SPREAD.move[cat] * (1 - still) * 0.6 * dyn + actor.heat * dyn * crouchMul + actor.recoil * 0.3 * dyn + (actor.blind > 0 ? 0.25 : 0)) * (actor.crouching ? 0.75 : 1);
  } else {
    spread = def.spread + (actor.moving ? 0.08 : 0) + actor.recoil + (actor.blind > 0 ? 0.25 : 0);
  }
  actor.heat = Math.min(actor.heat + SPREAD.heatPerShot[cat], SPREAD.heatMax[cat]);
  game.lastShot = { x: actor.x, y: actor.y, team: actor.team, level: actor.level || 0, t: game.time };
  const mz = actor.mzW;
  const bx = mz ? mz[0] : actor.x + Math.cos(angle) * (actor.radius + 3);
  const by = mz ? mz[1] : actor.y + Math.sin(angle) * (actor.radius + 3);
  const bdef = actor.isPlayer ? def : { ...def, dmg: def.dmg * BOT.dmgMul };
  const pellets = def.pellets || 1;
  for (let i = 0; i < pellets; i++) {
    const a = angle + patOff + rand(-spread, spread);
    game.bullets.push(new Bullet(bx, by, a, bdef, actor));
  }
  game.audio.shot(def.cat === 'rifle' && def.delay > 1 ? 'sniper' : def.cat === 'rifle' ? 'rifle' : def.cat === 'mid' ? 'smg' : 'pistol');
  game.muzzle(actor, angle);
  game.casing(actor, angle);
  game.muzzleSmoke(actor, angle);
  if (actor.isPlayer && game.skinFor) {
    const sk = game.skinFor(def.id);
    if (sk && sk.fx === 'flame') { game.ember(bx, by); game.ember(bx, by); }
    else if (sk && sk.fx === 'frost') game._spawnP(bx, by, rand(-16, 16), rand(-16, 16), 0.3, 'spark', 1, 'rgba(191,230,255,0.85)');
    else if (sk && sk.fx === 'neon') game.spark(bx, by);
  }
  if (w.mag === 0) startReload(actor);
  return true;
}

// 宙斯 speed 为 0，走弹道会生成永不消失的子弹，因此按一次性近战即时判定处理
function fireZeus(game, actor, def, angle) {
  actor.fireCd = def.delay;
  actor.zeus = null;
  actor.slot = actor.primary ? 'primary' : 'secondary';
  const mz = actor.mzW;
  const spx = mz ? mz[0] : actor.x + Math.cos(angle) * (actor.radius + 3);
  const spy = mz ? mz[1] : actor.y + Math.sin(angle) * (actor.radius + 3);
  game.audio.shot('pistol');
  game.muzzle(actor, angle);
  for (const a of game.actors) {
    if (!a.alive || a.team === actor.team || a === actor) continue;
    if (dist(spx, spy, a.x, a.y) > def.range || !game.losBetween(actor, a)) continue;
    game.damage(actor, a, def.dmg, def.kill);
    game.spark(a.x, a.y);
    break;
  }
  return true;
}

// 军刀：一次性近战即时判定，背后刺杀一击必杀（击杀奖励 $1500）
function fireKnife(game, actor, def, angle) {
  actor.fireCd = def.delay * (actor.isPlayer ? 1 : BOT.fireMul);
  const mz = actor.mzW;
  const spx = mz ? mz[0] : actor.x + Math.cos(angle) * (actor.radius + 3);
  const spy = mz ? mz[1] : actor.y + Math.sin(angle) * (actor.radius + 3);
  game.audio.slash();
  const ks = actor.isPlayer && game.skinFor ? game.skinFor('knife') : null;
  game.effects.push({ type: 'slash', x: spx, y: spy, angle, life: 0.18, max: 0.18, level: actor.level || 0, col: ks && ks.shot ? ks.shot : null, fx: ks ? ks.fx : null });
  for (const a of game.actors) {
    if (!a.alive || a.team === actor.team || a === actor) continue;
    if ((a.level || 0) !== (actor.level || 0) && !game.map.crossOverlook(actor, a)) continue;
    if (dist(spx, spy, a.x, a.y) > def.range + a.radius) continue;
    const behind = Math.cos(angleTo(a.x, a.y, actor.x, actor.y) - a.angle) < -0.4;
    game.damage(actor, a, behind ? 200 : def.dmg, def.kill, false, false);
    game.spark(a.x, a.y);
    if (behind && !a.alive) game.addMsg('背后刺杀！');
    break;
  }
  return true;
}

export function startReload(actor) {
  const w = actor.cur(); const def = WEAPONS[w.id];
  if (actor.reloadT > 0 || w.mag >= def.mag || w.reserve <= 0) return;
  actor.reloadT = def.reload; actor._reloading = w;
}
export function finishReload(actor) {
  const w = actor._reloading || actor.cur(); const def = WEAPONS[w.id];
  const need = def.mag - w.mag; const take = Math.min(need, w.reserve);
  w.mag += take; w.reserve -= take; actor._reloading = null;
}
export function switchSlot(actor, slot) {
  if (slot === 'primary' && !actor.primary) return;
  if (slot === 'zeus' && !actor.zeus) return;
  if (slot === 'knife' && !actor.knife) return;
  if (slot === 'nade' && !Object.values(actor.nades).some(v => v > 0)) return;
  if (actor.slot !== slot) { actor.slot = slot; actor.reloadT = 0; actor._reloading = null; if (slot === 'knife') actor.knifeAnim = KNIFE.flip; }
}

export function buyWeapon(game, actor, id) {
  const d = WEAPONS[id];
  if (!d || (d.side !== 'both' && d.side !== actor.team)) return false;
  if (actor.money < d.price) return false;
  if (d.cat === 'gear') {
    if (actor.zeus) return false;
    actor.money -= d.price; actor.zeus = { id: d.id, mag: d.mag, reserve: d.reserve }; actor.slot = 'zeus';
    return true;
  }
  if (d.cat === 'pistol') {
    if (actor.secondary && actor.secondary.id === id) return false;
    actor.money -= d.price;
    if (actor.secondary) game.drops.push({ x: actor.x, y: actor.y, level: actor.level || 0, id: actor.secondary.id, mag: actor.secondary.mag, reserve: actor.secondary.reserve });
    actor.equipSecondary(id);
    return true;
  }
  if (actor.primary && actor.primary.id === id) return false;
  actor.money -= d.price;
  if (actor.primary) game.drops.push({ x: actor.x, y: actor.y, level: actor.level || 0, id: actor.primary.id, mag: actor.primary.mag, reserve: actor.primary.reserve });
  actor.equipPrimary(id); return true;
}
export function buyGear(actor, id) {
  const g = GEAR[id];
  if (!g || actor.money < g.price) return false;
  if (g.side && g.side !== actor.team) return false;
  if (id === 'kevlar') { if (actor.armor >= 100) return false; actor.armor = 100; }
  else if (id === 'helmet') { if (actor.armor >= 100 && actor.helmet) return false; actor.armor = 100; actor.helmet = true; }
  else if (id === 'kit') { if (actor.kit) return false; actor.kit = true; }
  actor.money -= g.price; return true;
}
export function nadePrice(actor, id) {
  if (id === 'fire') return actor.team === TEAM.T ? NADES.fire.priceT : NADES.fire.priceCT;
  return NADES[id].price;
}
export function buyNade(actor, id) {
  const max = id === 'flash' ? 2 : 1;
  if ((actor.nades[id] || 0) >= max) return false;
  const p = nadePrice(actor, id);
  if (actor.money < p) return false;
  actor.money -= p; actor.nades[id] = (actor.nades[id] || 0) + 1; return true;
}

// 一键推荐购买：按经济档位给出 步枪>冲锋>沙鹰、甲、拆弹器、闪光 的优先级清单
export function buyPlan(game, actor) {
  const plan = []; let m = actor.money;
  if (m < 1100) return { tag: 'eco', plan };
  const hasRifle = actor.primary && WEAPONS[actor.primary.id].cat === 'rifle';
  if (!hasRifle) {
    if (m >= 2600) {
      const best = weaponsFor(actor.team, 'rifle').filter(w => w.delay < 1 && w.price <= m).sort((a, b) => b.dmg - a.dmg)[0];
      if (best) { plan.push({ kind: 'weapon', id: best.id }); m -= best.price; }
    } else if (m >= 1300) {
      const smg = weaponsFor(actor.team, 'mid').filter(w => w.auto && w.price <= m).sort((a, b) => b.price - a.price)[0];
      if (smg) { plan.push({ kind: 'weapon', id: smg.id }); m -= smg.price; }
    } else if (m >= WEAPONS.deagle.price && actor.secondary.id !== 'deagle') {
      plan.push({ kind: 'weapon', id: 'deagle' }); m -= WEAPONS.deagle.price;
    }
  }
  if (actor.armor < 100) {
    if (m >= GEAR.helmet.price) { plan.push({ kind: 'gear', id: 'helmet' }); m -= GEAR.helmet.price; }
    else if (m >= GEAR.kevlar.price) { plan.push({ kind: 'gear', id: 'kevlar' }); m -= GEAR.kevlar.price; }
  }
  if (actor.team === TEAM.CT && m >= GEAR.kit.price && !actor.kit) { plan.push({ kind: 'gear', id: 'kit' }); m -= GEAR.kit.price; }
  if (m >= 300 && (actor.nades.flash || 0) === 0) { plan.push({ kind: 'nade', id: 'flash' }); m -= NADES.flash.price; }
  return { tag: actor.money >= 3500 ? 'full' : 'force', plan };
}
export function makeNade(actor, type, angle, charge) {
  const T = NADE_THROW;
  const p = T.minPower + (1 - T.minPower) * Math.max(0, Math.min(1, charge));
  const sp = T.speedMin + (T.speedMax - T.speedMin) * p;
  return {
    x: actor.x, y: actor.y, z: T.z0,
    vx: Math.cos(angle) * sp, vy: Math.sin(angle) * sp,
    vz: T.vzMin + (T.vzMax - T.vzMin) * p,
    type, team: actor.team, owner: actor, fuse: T.fuse, life: 0, landed: false, dead: false,
    level: actor.level || 0,
  };
}

// 单步物理，投掷与落点预览共用同一函数，保证预览与实际一致
export function stepNade(n, map, dt) {
  const T = NADE_THROW;
  n.life += dt;
  n.bounced = false;
  n.vz -= T.gravity * dt;
  const nx = n.x + n.vx * dt, ny = n.y + n.vy * dt;
  const lv = n.level || 0;
  if (n.z >= map.heightAt(nx, n.y, lv)) n.x = nx; else { n.vx *= -T.bounce; n.bounced = true; }
  if (n.z >= map.heightAt(n.x, ny, lv)) n.y = ny; else { n.vy *= -T.bounce; n.bounced = true; }
  n.z += n.vz * dt;
  if (n.z <= 0) {
    n.z = 0;
    if (n.vz < -T.restVz) { n.vz = -n.vz * T.bounce; n.vx *= 0.6; n.vy *= 0.6; n.bounced = true; }
    else { n.vz = 0; n.landed = true; const f = T.groundFriction * dt; n.vx -= n.vx * f; n.vy -= n.vy * f; }
  }
  return n;
}

export function previewNade(game, actor, type, angle, charge) {
  const n = makeNade(actor, type, angle, charge);
  const pts = [];
  const dt = 1 / 60;
  for (let i = 0; i < 200 && n.life < n.fuse; i++) {
    stepNade(n, game.map, dt);
    if (i % 2 === 0) pts.push([n.x, n.y, n.z]);
  }
  return { pts, boom: [n.x, n.y], type };
}

export function throwNade(game, actor, type, angle, charge = 0) {
  if ((actor.nades[type] || 0) <= 0) return false;
  actor.nades[type]--;
  game.grenades.push(makeNade(actor, type, angle, charge));
  game.audio.throwWhoosh();
  return true;
}
