/**
 * Real 47-Prefecture Geographic Japan SVG Map Renderer
 * Uses locally bundled MIT-licensed Geolonia Japanese Prefectures vector coastlines (data/japan-map.svg).
 * Features: crisp state styling, region auto-zoom, +/- zoom & pan, journey trail, and live Cat Protagonist avatar!
 */

import { renderCatSvg, getCatById } from './cats.js';

export const REGION_COLORS = {
  '北海道': '#0EA5A4',
  '東北': '#10B981',
  '關東': '#3B82F6',
  '中部': '#22C55E',
  '關西': '#8B5CF6',
  '中國': '#F59E0B',
  '四國': '#14B8A6',
  '九州': '#EC4899',
  '沖繩': '#F43F5E',
};

// Visual center adjustments (dx, dy as fraction of bbox) for irregular archipelagos
const CENTROID_BIAS = {
  1:  { dx: -0.14, dy: 0.08 },  // Hokkaido mainland (avoid pulling east toward Kuril islands)
  13: { dx: 0.0,   dy: -0.05 }, // Tokyo
  46: { dx: 0.05,  dy: -0.12 }, // Kagoshima mainland
  47: { dx: 0.05,  dy: -0.05 }, // Okinawa main island
};

const DEFAULT_VB = { x: -10, y: -15, w: 1050, h: 1010 };

let cachedSvgMarkup = null;

async function loadSvgMarkup() {
  if (cachedSvgMarkup) return cachedSvgMarkup;
  const res = await fetch('./data/japan-map.svg');
  if (!res.ok) throw new Error('無法載入日本地圖檔案 (data/japan-map.svg)');
  cachedSvgMarkup = await res.text();
  return cachedSvgMarkup;
}

function getPrefBBoxInSvg(svg, el) {
  try {
    const bbox = el.getBBox();
    const ctm = svg.getScreenCTM();
    const elCtm = el.getScreenCTM();
    if (!ctm || !elCtm) return null;
    const rel = ctm.inverse().multiply(elCtm);
    const pts = [
      new DOMPoint(bbox.x, bbox.y),
      new DOMPoint(bbox.x + bbox.width, bbox.y),
      new DOMPoint(bbox.x, bbox.y + bbox.height),
      new DOMPoint(bbox.x + bbox.width, bbox.y + bbox.height),
    ].map((pt) => pt.matrixTransform(rel));
    const xs = pts.map((p) => p.x);
    const ys = pts.map((p) => p.y);
    return {
      minX: Math.min(...xs),
      minY: Math.min(...ys),
      maxX: Math.max(...xs),
      maxY: Math.max(...ys),
    };
  } catch {
    return null;
  }
}

export class JapanRealMap {
  constructor(container) {
    this.container = container;
    this.stageInner = null;
    this.svg = null;
    this.tooltipEl = null;
    this.catPinEl = null;
    this.trailLayer = null;
    this.prefCenters = {}; // { [id]: { x, y } } in root SVG coordinates
    this.currentFrontierId = 1;

    this.vb = { ...DEFAULT_VB };
    this.isDragging = false;
    this.dragMoved = false;
    this.dragStart = null;
    this.bound = false;
    this.onSelectLevel = null;
    this.levels = {};
    this.progress = {};
    this.freeExplore = false;
    this.catId = 'orange_tabby';
    this.catName = '';
  }

  async render({ levels, progress, freeExplore, activeRegion, catId, catName, onSelectLevel }) {
    this.levels = levels;
    this.progress = progress;
    this.freeExplore = freeExplore;
    this.catId = catId || 'orange_tabby';
    this.catName = catName || '';
    this.onSelectLevel = onSelectLevel;

    if (!this.svg) {
      const markup = await loadSvgMarkup();
      this.container.innerHTML = '';

      const stageInner = document.createElement('div');
      stageInner.className = 'real-map-inner';
      stageInner.innerHTML = markup;
      this.stageInner = stageInner;

      // Floating hover tooltip
      const tip = document.createElement('div');
      tip.className = 'map-tooltip hidden';
      stageInner.appendChild(tip);
      this.tooltipEl = tip;

      // Cat Protagonist Pin overlay on the map
      const catPin = document.createElement('button');
      catPin.className = 'map-cat-pin';
      catPin.type = 'button';
      catPin.addEventListener('click', (e) => {
        e.stopPropagation();
        if (this.onSelectLevel && this.currentFrontierId) {
          this.onSelectLevel(this.currentFrontierId);
        }
      });
      stageInner.appendChild(catPin);
      this.catPinEl = catPin;

      // Floating zoom controls
      const zoomBox = document.createElement('div');
      zoomBox.className = 'map-zoom-controls';
      zoomBox.innerHTML = `
        <button class="zoom-btn" data-zoom="in" title="放大地圖" aria-label="放大地圖">＋</button>
        <button class="zoom-btn" data-zoom="out" title="縮小地圖" aria-label="縮小地圖">－</button>
        <button class="zoom-btn" data-zoom="reset" title="重設視角" aria-label="重設視角">⟲</button>
      `;
      stageInner.appendChild(zoomBox);

      this.container.appendChild(stageInner);
      this.svg = stageInner.querySelector('svg');
      this.svg.setAttribute('class', 'japan-real-svg');
      this.svg.setAttribute('preserveAspectRatio', 'xMidYMid meet');
      this._applyViewBox(DEFAULT_VB);

      // Journey trail SVG overlay group inside root SVG
      const ns = 'http://www.w3.org/2000/svg';
      const trail = document.createElementNS(ns, 'g');
      trail.setAttribute('class', 'journey-trail-layer');
      this.svg.appendChild(trail);
      this.trailLayer = trail;

      zoomBox.querySelectorAll('[data-zoom]').forEach((btn) => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          const act = btn.dataset.zoom;
          if (act === 'in') this.zoomBy(0.72);
          else if (act === 'out') this.zoomBy(1.38);
          else this._animateViewBox(DEFAULT_VB);
        });
      });

      this._setupPanZoom();
      this._bindPrefEvents();
      window.addEventListener('resize', () => this._positionCatPin());
      if (typeof ResizeObserver !== 'undefined') {
        const ro = new ResizeObserver(() => this._positionCatPin());
        ro.observe(stageInner);
      }
    }

    this._updateStates(activeRegion);
    this._cachePrefCenters();
    this._renderJourneyTrail();
    this._renderCatPinContent();

    requestAnimationFrame(() => {
      this._positionCatPin();
      if (!activeRegion || activeRegion === 'all') {
        this._animateViewBox(DEFAULT_VB);
      } else {
        this.focusRegion(activeRegion);
      }
    });
  }

  _cachePrefCenters() {
    if (!this.svg || Object.keys(this.prefCenters).length >= 47) return;
    const prefs = this.svg.querySelectorAll('.prefecture[data-code]');
    prefs.forEach((g) => {
      const id = Number(g.dataset.code);
      const bb = getPrefBBoxInSvg(this.svg, g);
      if (!bb) return;
      const w = bb.maxX - bb.minX;
      const h = bb.maxY - bb.minY;
      const bias = CENTROID_BIAS[id] || { dx: 0, dy: 0 };
      this.prefCenters[id] = {
        x: (bb.minX + bb.maxX) / 2 + w * bias.dx,
        y: (bb.minY + bb.maxY) / 2 + h * bias.dy,
      };
    });
  }

  _renderJourneyTrail() {
    if (!this.trailLayer) return;
    this.trailLayer.innerHTML = '';
    const clearedIds = Object.keys(this.progress.cleared || {})
      .map(Number)
      .sort((a, b) => a - b);

    const routeIds = [...clearedIds];
    if (!routeIds.includes(this.currentFrontierId)) {
      routeIds.push(this.currentFrontierId);
    }
    if (routeIds.length < 2) return;

    const ns = 'http://www.w3.org/2000/svg';
    let d = '';
    routeIds.forEach((id, idx) => {
      const pt = this.prefCenters[id];
      if (!pt) return;
      d += idx === 0 ? `M ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}` : ` L ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`;
    });

    const path = document.createElementNS(ns, 'path');
    path.setAttribute('d', d);
    path.setAttribute('fill', 'none');
    path.setAttribute('stroke', '#E0462A');
    path.setAttribute('stroke-width', '4.5');
    path.setAttribute('stroke-linecap', 'round');
    path.setAttribute('stroke-linejoin', 'round');
    path.setAttribute('stroke-dasharray', '2 11');
    path.setAttribute('opacity', '0.68');
    this.trailLayer.appendChild(path);
  }

  _renderCatPinContent() {
    if (!this.catPinEl) return;
    const lvl = this.levels[String(this.currentFrontierId)];
    const cat = getCatById(this.catId);
    const displayName = this.catName || cat.nameZh;
    const clearedCount = Object.keys(this.progress.cleared || {}).length;
    const bubbleText =
      clearedCount >= 47
        ? `${displayName} 全制霸！🎉`
        : `Lv.${this.currentFrontierId} ${lvl ? lvl.cityZh.replace(/市$/, '') : ''}`;

    this.catPinEl.innerHTML = `
      <span class="cat-pin-bubble">${bubbleText}</span>
      <span class="cat-pin-avatar">
        ${renderCatSvg(this.catId, { size: 42, mood: clearedCount >= 47 ? 'happy' : 'normal' })}
      </span>
      <span class="cat-pin-shadow"></span>
    `;
    this.catPinEl.title = `${displayName}正在 ${lvl ? lvl.prefZh + '・' + lvl.cityZh : ''}（點擊開始挑戰）`;
  }

  _positionCatPin() {
    if (!this.catPinEl || !this.svg || !this.stageInner) return;
    const pt = this.prefCenters[this.currentFrontierId];
    if (!pt) {
      this.catPinEl.classList.add('hidden');
      return;
    }
    const ctm = this.svg.getScreenCTM();
    if (!ctm) return;
    const screenPt = new DOMPoint(pt.x, pt.y).matrixTransform(ctm);
    const box = this.stageInner.getBoundingClientRect();
    const x = screenPt.x - box.left;
    const y = screenPt.y - box.top;

    const outOfBounds = x < -20 || y < -20 || x > box.width + 20 || y > box.height + 20;
    this.catPinEl.classList.toggle('hidden', outOfBounds);
    this.catPinEl.style.left = `${x.toFixed(1)}px`;
    this.catPinEl.style.top = `${y.toFixed(1)}px`;
  }

  _bindPrefEvents() {
    if (this.bound || !this.svg) return;
    this.bound = true;

    const prefs = this.svg.querySelectorAll('.prefecture[data-code]');
    prefs.forEach((g) => {
      const code = Number(g.dataset.code);
      g.setAttribute('tabindex', '0');
      g.setAttribute('role', 'button');

      g.addEventListener('mouseenter', (e) => this._showTooltip(code, e));
      g.addEventListener('mousemove', (e) => this._moveTooltip(e));
      g.addEventListener('mouseleave', () => this._hideTooltip());

      g.addEventListener('click', (e) => {
        if (this.dragMoved) return;
        e.stopPropagation();
        if (this.onSelectLevel) this.onSelectLevel(code);
      });

      g.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          if (this.onSelectLevel) this.onSelectLevel(code);
        }
      });
    });
  }

  _updateStates(activeRegion) {
    if (!this.svg) return;
    const prefGroup = this.svg.querySelector('.prefectures');
    const highestUnlocked = Math.min(47, this.progress.maxUnlocked || 1);

    let frontierId = highestUnlocked;
    for (let i = 1; i <= highestUnlocked; i++) {
      if (!this.progress.cleared?.[i]) {
        frontierId = i;
        break;
      }
    }
    this.currentFrontierId = frontierId;

    let currentNode = null;
    const prefs = this.svg.querySelectorAll('.prefecture[data-code]');
    prefs.forEach((g) => {
      const id = Number(g.dataset.code);
      const lvl = this.levels[String(id)];
      if (!lvl) return;

      const isCleared = Boolean(this.progress.cleared?.[id]);
      const isUnlocked = this.freeExplore || id <= highestUnlocked;
      const isCurrent = id === frontierId && !isCleared;

      g.classList.remove('state-locked', 'state-unlocked', 'state-current', 'state-cleared', 'dimmed');
      g.style.removeProperty('--pref-fill');

      if (isCleared) {
        g.classList.add('state-cleared');
        g.style.setProperty('--pref-fill', REGION_COLORS[lvl.region] || '#10B981');
      } else if (isCurrent) {
        g.classList.add('state-current');
        currentNode = g;
      } else if (isUnlocked) {
        g.classList.add('state-unlocked');
      } else {
        g.classList.add('state-locked');
      }

      const matchesRegion =
        !activeRegion ||
        activeRegion === 'all' ||
        lvl.region === activeRegion ||
        (activeRegion === '九州沖繩' && (lvl.region === '九州' || lvl.region === '沖繩'));

      if (!matchesRegion) {
        g.classList.add('dimmed');
      }

      const statusText = isCleared
        ? `已制霸 ${'★'.repeat(this.progress.cleared[id]?.stars || 1)}`
        : isCurrent
        ? '目前可挑戰'
        : isUnlocked
        ? '已解鎖'
        : '尚未解鎖';

      g.setAttribute('aria-label', `Lv.${id} ${lvl.prefZh} ${lvl.cityZh}（${statusText}）`);
      const titleEl = g.querySelector('title');
      if (titleEl) {
        titleEl.textContent = `Lv.${id} ${lvl.prefZh}・${lvl.cityZh}（${statusText}）`;
      }
    });

    if (currentNode && prefGroup) {
      prefGroup.appendChild(currentNode);
    }
  }

  _showTooltip(code, event) {
    const lvl = this.levels[String(code)];
    if (!lvl || !this.tooltipEl) return;

    const highestUnlocked = Math.min(47, this.progress.maxUnlocked || 1);
    const rec = this.progress.cleared?.[code];
    const isUnlocked = this.freeExplore || code <= highestUnlocked;

    let badge = '<span class="tip-lock">🔒 未解鎖</span>';
    if (rec) {
      badge = `<span class="tip-clear">${'★'.repeat(rec.stars)} 已過關 (${rec.bestScore}/5)</span>`;
    } else if (isUnlocked) {
      badge = '<span class="tip-open">🐾 點擊挑戰</span>';
    }

    this.tooltipEl.innerHTML = `
      <div class="tip-title">Lv.${code} ${lvl.prefZh}・${lvl.cityZh}</div>
      <div class="tip-sub">${lvl.region}・${badge}</div>
    `;
    this.tooltipEl.classList.remove('hidden');
    this._moveTooltip(event);
  }

  _moveTooltip(event) {
    if (!this.tooltipEl || this.tooltipEl.classList.contains('hidden')) return;
    const rect = this.container.getBoundingClientRect();
    let x = event.clientX - rect.left + 14;
    let y = event.clientY - rect.top - 12;
    const maxX = rect.width - 190;
    if (x > maxX) x = Math.max(8, event.clientX - rect.left - 190);
    if (y < 8) y = 8;
    this.tooltipEl.style.left = `${x}px`;
    this.tooltipEl.style.top = `${y}px`;
  }

  _hideTooltip() {
    if (this.tooltipEl) this.tooltipEl.classList.add('hidden');
  }

  focusRegion(region) {
    if (!this.svg) return;
    const prefs = this.svg.querySelectorAll('.prefecture[data-code]');
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;

    prefs.forEach((g) => {
      const id = Number(g.dataset.code);
      const lvl = this.levels[String(id)];
      if (!lvl) return;
      const matches =
        lvl.region === region ||
        (region === '九州沖繩' && (lvl.region === '九州' || lvl.region === '沖繩'));
      if (!matches) return;

      const bb = getPrefBBoxInSvg(this.svg, g);
      if (!bb) return;
      minX = Math.min(minX, bb.minX);
      minY = Math.min(minY, bb.minY);
      maxX = Math.max(maxX, bb.maxX);
      maxY = Math.max(maxY, bb.maxY);
    });

    if (!isFinite(minX)) {
      this._animateViewBox(DEFAULT_VB);
      return;
    }

    const pad = 65;
    const rawW = Math.max(240, maxX - minX + pad * 2);
    const rawH = Math.max(240, maxY - minY + pad * 2);
    const size = Math.max(rawW, rawH);
    const cx = (minX + maxX) / 2;
    const cy = (minY + maxY) / 2;

    const target = {
      x: Math.max(-40, Math.min(1040 - size, cx - size / 2)),
      y: Math.max(-40, Math.min(1040 - size, cy - size / 2)),
      w: Math.min(1050, size),
      h: Math.min(1010, size),
    };
    this._animateViewBox(target);
  }

  zoomBy(factor) {
    const newW = Math.max(180, Math.min(DEFAULT_VB.w, this.vb.w * factor));
    const newH = Math.max(180, Math.min(DEFAULT_VB.h, this.vb.h * factor));
    const cx = this.vb.x + this.vb.w / 2;
    const cy = this.vb.y + this.vb.h / 2;
    const target = {
      x: Math.max(-60, Math.min(1080 - newW, cx - newW / 2)),
      y: Math.max(-60, Math.min(1080 - newH, cy - newH / 2)),
      w: newW,
      h: newH,
    };
    this._animateViewBox(target);
  }

  _applyViewBox(vb) {
    this.vb = { ...vb };
    if (this.svg) {
      this.svg.setAttribute('viewBox', `${vb.x.toFixed(1)} ${vb.y.toFixed(1)} ${vb.w.toFixed(1)} ${vb.h.toFixed(1)}`);
    }
    this._positionCatPin();
  }

  _animateViewBox(target, duration = 280) {
    const start = { ...this.vb };
    const t0 = performance.now();
    const step = (now) => {
      const p = Math.min(1, (now - t0) / duration);
      const ease = 1 - Math.pow(1 - p, 3);
      this._applyViewBox({
        x: start.x + (target.x - start.x) * ease,
        y: start.y + (target.y - start.y) * ease,
        w: start.w + (target.w - start.w) * ease,
        h: start.h + (target.h - start.h) * ease,
      });
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  _setupPanZoom() {
    const svg = this.svg;
    if (!svg) return;

    const getPoint = (e) => {
      if (e.touches && e.touches.length > 0) {
        return { x: e.touches[0].clientX, y: e.touches[0].clientY };
      }
      return { x: e.clientX, y: e.clientY };
    };

    const onDown = (e) => {
      if (e.touches && e.touches.length > 1) return;
      this.isDragging = true;
      this.dragMoved = false;
      const pt = getPoint(e);
      this.dragStart = { x: pt.x, y: pt.y, vbX: this.vb.x, vbY: this.vb.y };
    };

    const onMove = (e) => {
      if (!this.isDragging || !this.dragStart) return;
      const pt = getPoint(e);
      const dx = pt.x - this.dragStart.x;
      const dy = pt.y - this.dragStart.y;
      if (Math.hypot(dx, dy) > 6) {
        this.dragMoved = true;
      }
      if (!this.dragMoved) return;
      if (this.vb.w >= DEFAULT_VB.w - 10) return;

      if (e.cancelable) e.preventDefault();
      const rect = svg.getBoundingClientRect();
      const scaleX = this.vb.w / rect.width;
      const scaleY = this.vb.h / rect.height;
      const nextX = Math.max(-80, Math.min(1100 - this.vb.w, this.dragStart.vbX - dx * scaleX));
      const nextY = Math.max(-80, Math.min(1100 - this.vb.h, this.dragStart.vbY - dy * scaleY));
      this._applyViewBox({ ...this.vb, x: nextX, y: nextY });
    };

    const onUp = () => {
      this.isDragging = false;
      setTimeout(() => {
        this.dragMoved = false;
      }, 40);
    };

    svg.addEventListener('mousedown', onDown);
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);

    svg.addEventListener('touchstart', onDown, { passive: true });
    svg.addEventListener('touchmove', onMove, { passive: false });
    svg.addEventListener('touchend', onUp);

    svg.addEventListener(
      'wheel',
      (e) => {
        if (!e.ctrlKey && !e.metaKey) return;
        e.preventDefault();
        this.zoomBy(e.deltaY > 0 ? 1.18 : 0.84);
      },
      { passive: false }
    );
  }
}
