// Real-coordinate Web Mercator campus map for UTM Johor Bahru with live status pins
// and graceful offline vector road fallback.
import {places} from './catalog.mjs';

const TILE_SIZE = 256;
const DEFAULT_CENTER = [1.5608, 103.6368];
const DEFAULT_ZOOM = 14.35;

// Subtle screen-space offsets (px) at wide zoom so close Arked Meranti outlets stay distinct.
const CLUSTER_OFFSET = {
  meranti: [0, -16],
  richiamo: [-26, 12],
  zus: [2, 22],
  'tealive-meranti': [28, 10]
};

function latLonToWorld(lat, lon, z) {
  const scale = TILE_SIZE * Math.pow(2, z);
  const sin = Math.sin(lat * Math.PI / 180);
  const x = ((lon + 180) / 360) * scale;
  const y = (0.5 - Math.log((1 + sin) / (1 - sin)) / (4 * Math.PI)) * scale;
  return [x, y];
}

function worldToLatLon(wx, wy, z) {
  const scale = TILE_SIZE * Math.pow(2, z);
  const lon = (wx / scale) * 360 - 180;
  const n = Math.PI - (2 * Math.PI * wy) / scale;
  const lat = (180 / Math.PI) * Math.atan(0.5 * (Math.exp(n) - Math.exp(-n)));
  return [lat, lon];
}

export function categoryMark(kind) {
  const path = kind === 'parking'
    ? 'M8 19V5h5a4.25 4.25 0 0 1 0 8.5H8'
    : 'M5 3v5a3 3 0 0 0 6 0V3M8 3v6m0 2v10M19 3c-3 2-4 6-4 10h4m0-10v18';
  return '<span class="category-mark '+kind+'" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="'+(kind==='parking'?3.5:2.3)+'"><path d="'+path+'"/></svg></span>';
}

export function campusMap(canvas, overlay, choose) {
  const ctx = canvas.getContext('2d');
  let centerLat = DEFAULT_CENTER[0];
  let centerLon = DEFAULT_CENTER[1];
  let zoom = DEFAULT_ZOOM;
  let selected = 'meranti';
  let filter = 'all';
  let visibleIds = null;
  let markerInfo = {};
  let userPos = null;

  const tileCache = new Map();
  let redrawQueued = false;
  function queueDraw() {
    if (redrawQueued) return;
    redrawQueued = true;
    requestAnimationFrame(() => {
      redrawQueued = false;
      draw();
    });
  }

  function getTile(zInt, tx, ty) {
    const maxTile = 1 << zInt;
    if (ty < 0 || ty >= maxTile) return null;
    const wx = ((tx % maxTile) + maxTile) % maxTile;
    const key = `${zInt}/${wx}/${ty}`;
    if (tileCache.has(key)) return tileCache.get(key);
    const entry = { img: new Image(), ready: false, failed: false };
    entry.img.referrerPolicy = 'no-referrer-when-downgrade';
    entry.img.onload = () => { entry.ready = true; queueDraw(); };
    entry.img.onerror = () => {
      if (!entry.triedFallback) {
        entry.triedFallback = true;
        entry.img.src = `https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/${zInt}/${ty}/${wx}`;
      } else {
        entry.failed = true;
      }
    };
    entry.img.src = `https://tile.openstreetmap.org/${zInt}/${wx}/${ty}.png`;
    tileCache.set(key, entry);
    return entry;
  }

  function project(lat, lon, w, h) {
    const [cx, cy] = latLonToWorld(centerLat, centerLon, zoom);
    const [px, py] = latLonToWorld(lat, lon, zoom);
    return [w / 2 + (px - cx), h / 2 + (py - cy)];
  }

  function drawOfflineBackdrop(w, h) {
    ctx.fillStyle = '#efe7d8';
    ctx.fillRect(0, 0, w, h);

    // Subtle map grid & stylized UTM Skudai road arcs when tiles are loading/offline
    ctx.strokeStyle = 'rgba(138, 120, 98, 0.14)';
    ctx.lineWidth = 1;
    for (let x = 0; x < w; x += 48) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
    }
    for (let y = 0; y < h; y += 48) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
    }

    // Approximate Lingkaran Ilmu / UTM campus road corridor connecting pilot zones
    const roads = [
      [[1.5575, 103.6275], [1.5586, 103.6295], [1.5600, 103.6335], [1.5618, 103.6321], [1.5625, 103.6365], [1.5594, 103.6487]],
      [[1.5583, 103.6291], [1.5596, 103.6338], [1.5592, 103.6410], [1.5594, 103.6487]],
      [[1.5558, 103.6340], [1.5596, 103.6338], [1.5632, 103.6330]]
    ];
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    for (const road of roads) {
      ctx.strokeStyle = '#d7cbb7';
      ctx.lineWidth = 8;
      ctx.beginPath();
      road.forEach(([lat, lon], i) => {
        const [x, y] = project(lat, lon, w, h);
        if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y);
      });
      ctx.stroke();
      ctx.strokeStyle = '#fffaf0';
      ctx.lineWidth = 4.5;
      ctx.stroke();
    }
  }

  function draw() {
    const bounds = canvas.getBoundingClientRect();
    const w = bounds.width;
    const h = bounds.height;
    if (!w || !h) return;
    const dpi = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(w * dpi);
    canvas.height = Math.round(h * dpi);
    ctx.setTransform(dpi, 0, 0, dpi, 0, 0);

    drawOfflineBackdrop(w, h);

    // Render slippy map tiles at integer zoom scaled cleanly to fractional zoom
    const zInt = Math.max(14, Math.min(18, Math.round(zoom)));
    const tileScale = TILE_SIZE * Math.pow(2, zoom - zInt);
    const [cx, cy] = latLonToWorld(centerLat, centerLon, zoom);
    const left = cx - w / 2;
    const top = cy - h / 2;
    const minTx = Math.floor(left / tileScale) - 1;
    const maxTx = Math.floor((left + w) / tileScale) + 1;
    const minTy = Math.floor(top / tileScale) - 1;
    const maxTy = Math.floor((top + h) / tileScale) + 1;

    for (let tx = minTx; tx <= maxTx; tx++) {
      for (let ty = minTy; ty <= maxTy; ty++) {
        const tile = getTile(zInt, tx, ty);
        if (tile && tile.ready) {
          const dx = Math.floor(tx * tileScale - left);
          const dy = Math.floor(ty * tileScale - top);
          const sz = Math.ceil(tileScale) + 1;
          ctx.drawImage(tile.img, dx, dy, sz, sz);
        }
      }
    }

    // Subtle warm porcelain glaze so real tiles harmonize softly
    ctx.fillStyle = 'rgba(245, 244, 241, 0.08)';
    ctx.fillRect(0, 0, w, h);

    // Draw user GPS pulse dot (Apple Maps blue beacon)
    if (userPos) {
      const [ux, uy] = project(userPos.lat, userPos.lon, w, h);
      ctx.beginPath();
      ctx.arc(ux, uy, 16, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(0, 102, 204, 0.18)';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(ux, uy, 6.5, 0, Math.PI * 2);
      ctx.fillStyle = '#0066CC';
      ctx.fill();
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = '#FFFFFF';
      ctx.stroke();
    }

    overlay.replaceChildren();
    const marks = places.filter(p => (filter === 'all' || filter === p.kind) && (!visibleIds || visibleIds.includes(p.id)));
    const offsetFactor = zoom >= 17.4 ? 0 : zoom <= 15.8 ? 1 : (17.4 - zoom) / 1.6;
    for (const p of marks) {
      let [px, py] = project(p.lat, p.lon, w, h);
      const off = CLUSTER_OFFSET[p.id];
      if (off) {
        px += off[0] * offsetFactor;
        py += off[1] * offsetFactor;
      }
      if (px < -40 || px > w + 40 || py < -30 || py > h + 40) continue;
      const {tone = 'idle', label = p.name} = markerInfo[p.id] || {};
      const isSel = p.id === selected;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'pin ' + p.kind + ' tone-' + tone + (isSel ? ' on' : '');
      btn.setAttribute('aria-label', label);
      btn.setAttribute('aria-pressed', String(isSel));
      btn.title = label;
      btn.innerHTML = categoryMark(p.kind) + (isSel ? '<span>'+p.name+'</span>' : '') +
        (tone==='idle' ? '' : '<i class="pindot" aria-hidden="true"></i>');
      btn.style.left = Math.round(px) + 'px';
      btn.style.top = Math.round(py) + 'px';
      btn.onclick = () => choose(p.id);
      overlay.append(btn);
    }
  }

  // Smooth pan dragging
  let dragId = null, lastX = 0, lastY = 0;
  canvas.addEventListener('pointerdown', e => {
    if (e.button && e.button !== 0) return;
    dragId = e.pointerId;
    lastX = e.clientX;
    lastY = e.clientY;
    canvas.setPointerCapture?.(e.pointerId);
  });
  canvas.addEventListener('pointermove', e => {
    if (dragId !== e.pointerId) return;
    const dx = e.clientX - lastX;
    const dy = e.clientY - lastY;
    lastX = e.clientX;
    lastY = e.clientY;
    if (Math.abs(dx) < 0.3 && Math.abs(dy) < 0.3) return;
    const [cx, cy] = latLonToWorld(centerLat, centerLon, zoom);
    [centerLat, centerLon] = worldToLatLon(cx - dx, cy - dy, zoom);
    draw();
  });
  const endDrag = e => {
    if (dragId === e.pointerId) {
      dragId = null;
      canvas.releasePointerCapture?.(e.pointerId);
    }
  };
  canvas.addEventListener('pointerup', endDrag);
  canvas.addEventListener('pointercancel', endDrag);

  new ResizeObserver(draw).observe(canvas);

  return {
    draw,
    select(id, cat, ids, info = {}) {
      const changedSelection = selected !== id;
      if (!changedSelection && filter === cat && String(visibleIds) === String(ids) && JSON.stringify(markerInfo) === JSON.stringify(info)) return;
      selected = id;
      filter = cat;
      visibleIds = ids;
      markerInfo = info;
      if (changedSelection && id) {
        const target = places.find(p => p.id === id);
        if (target) {
          centerLat = target.lat;
          centerLon = target.lon;
          if (zoom < 15.6) zoom = 15.8;
        }
      }
      draw();
    },
    setUserLocation(lat, lon) {
      userPos = { lat, lon };
      draw();
    },
    rotate() {
      // Fit / recenter all UTM pilot locations
      centerLat = DEFAULT_CENTER[0];
      centerLon = DEFAULT_CENTER[1];
      zoom = DEFAULT_ZOOM;
      draw();
    },
    zoom(delta) {
      zoom = Math.max(13.8, Math.min(18, zoom + (delta > 0 ? 0.7 : -0.7)));
      draw();
    }
  };
}
