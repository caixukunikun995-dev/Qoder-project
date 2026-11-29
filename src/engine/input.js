import { VIEW_W, VIEW_H } from '../config.js';

const PREVENT = new Set(['KeyB', 'KeyE', 'KeyR', 'KeyG', 'KeyH', 'Digit1', 'Digit2', 'Digit3', 'Space', 'Tab', 'ShiftLeft', 'ArrowUp', 'ArrowDown']);

export class Input {
  constructor(canvas) {
    this.canvas = canvas;
    this.keys = new Set();
    this.pressed = new Set();
    this.mouse = { x: VIEW_W / 2, y: VIEW_H / 2, down: false, clicked: false };
    this.wheel = 0;
    this.touchEnabled = ('ontouchstart' in window) || (navigator.maxTouchPoints > 0);
    this.stickEnabled = false;
    this.stick = { on: false, id: -1, ax: 0, ay: 0, dx: 0, dy: 0 };
    this.tpress = new Set();
    this.tjust = new Set();
    this.touchBtns = [];
    this._aim = {};
    this._role = {};

    window.addEventListener('keydown', (e) => {
      if (!this.keys.has(e.code)) this.pressed.add(e.code);
      this.keys.add(e.code);
      if (PREVENT.has(e.code)) e.preventDefault();
    });
    window.addEventListener('keyup', (e) => this.keys.delete(e.code));
    window.addEventListener('blur', () => { this.keys.clear(); this.mouse.down = false; this.tpress.clear(); this.stick.on = false; this.stick.dx = this.stick.dy = 0; });

    canvas.addEventListener('mousemove', (e) => this._move(e));
    canvas.addEventListener('mousedown', (e) => {
      this._move(e);
      if (e.button === 0) { this.mouse.down = true; this.mouse.clicked = true; }
    });
    window.addEventListener('mouseup', (e) => { if (e.button === 0) this.mouse.down = false; });
    canvas.addEventListener('contextmenu', (e) => e.preventDefault());
    canvas.addEventListener('wheel', (e) => { this.wheel += e.deltaY; e.preventDefault(); }, { passive: false });
    if (this.touchEnabled) this._bindTouch(canvas);
  }

  _move(e) {
    const r = this.canvas.getBoundingClientRect();
    this.mouse.x = (e.clientX - r.left) / r.width * VIEW_W;
    this.mouse.y = (e.clientY - r.top) / r.height * VIEW_H;
  }

  _tloc(t) {
    const r = this.canvas.getBoundingClientRect();
    return [(t.clientX - r.left) / r.width * VIEW_W, (t.clientY - r.top) / r.height * VIEW_H];
  }
  _btnHit(x, y) {
    for (const b of this.touchBtns) if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) return b;
    return null;
  }

  _bindTouch(canvas) {
    canvas.addEventListener('touchstart', (e) => {
      e.preventDefault();
      for (const t of e.changedTouches) {
        const [x, y] = this._tloc(t);
        const b = this._btnHit(x, y);
        if (b) {
          this.tpress.add(b.code); this.tjust.add(b.code);
          this._role[t.identifier] = { code: b.code, act: b.act || null };
          if (b.act === 'fire') { this.mouse.down = true; this.mouse.clicked = true; }
          continue;
        }
        if (this.stickEnabled && x < VIEW_W * 0.45 && y > VIEW_H * 0.35 && !this.stick.on) {
          this.stick = { on: true, id: t.identifier, ax: x, ay: y, dx: 0, dy: 0 };
          continue;
        }
        this._aim[t.identifier] = { x, y, sx: x, sy: y, moved: 0, t0: performance.now() };
      }
    }, { passive: false });
    canvas.addEventListener('touchmove', (e) => {
      e.preventDefault();
      for (const t of e.changedTouches) {
        if (this.stick.on && this.stick.id === t.identifier) {
          const [x, y] = this._tloc(t);
          let dx = x - this.stick.ax, dy = y - this.stick.ay;
          const l = Math.hypot(dx, dy) || 1;
          const cl = Math.min(1, l / 26);
          this.stick.dx = (dx / l) * cl; this.stick.dy = (dy / l) * cl;
        } else if (this._aim[t.identifier]) {
          const a = this._aim[t.identifier];
          const [x, y] = this._tloc(t);
          a.moved += Math.hypot(x - a.x, y - a.y);
          this.mouse.x = Math.max(2, Math.min(VIEW_W - 2, this.mouse.x + (x - a.x) * 1.5));
          this.mouse.y = Math.max(2, Math.min(VIEW_H - 2, this.mouse.y + (y - a.y) * 1.5));
          a.x = x; a.y = y;
        }
      }
    }, { passive: false });
    const up = (e) => {
      for (const t of e.changedTouches) {
        if (this.stick.on && this.stick.id === t.identifier) { this.stick.on = false; this.stick.dx = 0; this.stick.dy = 0; }
        const role = this._role[t.identifier];
        if (role) {
          this.tpress.delete(role.code);
          if (role.act === 'fire') this.mouse.down = false;
          delete this._role[t.identifier];
        }
        const a = this._aim[t.identifier];
        if (a) {
          if (a.moved < 12 && performance.now() - a.t0 < 350) { this.mouse.x = a.sx; this.mouse.y = a.sy; this.mouse.clicked = true; }
          delete this._aim[t.identifier];
        }
      }
    };
    canvas.addEventListener('touchend', up);
    canvas.addEventListener('touchcancel', up);
  }

  down(code) { return this.keys.has(code) || this.tpress.has(code); }
  justPressed(code) { return this.pressed.has(code) || this.tjust.has(code); }
  endFrame() { this.pressed.clear(); this.tjust.clear(); this.mouse.clicked = false; this.wheel = 0; }
}
