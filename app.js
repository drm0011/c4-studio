'use strict';

const SVG_NS = 'http://www.w3.org/2000/svg';
const svg = document.getElementById('canvas');
const CANVAS_W = 2400;
const CANVAS_H = 1600;

const TYPES = {
  person:    { label: 'Person',          w: 150, h: 90,  fill: '#08427b', text: '#ffffff' },
  system:    { label: 'Software System', w: 220, h: 110, fill: '#1168bd', text: '#ffffff' },
  container: { label: 'Container',       w: 220, h: 110, fill: '#dcecf8', text: '#1f2937', stroke: '#438dd5' },
  component: { label: 'Component',       w: 220, h: 110, fill: '#eef5fc', text: '#1f2937', stroke: '#85bbf0' },
};

let nodes = [];
let edges = [];
let counter = 1;

let selectedId = null;
let selectedKind = null;
let linkMode = false;
let linkSourceId = null;
let drag = null;

function el(tag, attrs) {
  const e = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
  return e;
}

function nodeById(id) { return nodes.find(n => n.id === id); }

function wrapText(text, maxChars) {
  if (text.length <= maxChars) return [text];
  return [text.slice(0, maxChars - 1) + '…'];
}

function sizeOf(node) { return TYPES[node.type]; }

/* Orthogonal (right-angle) routing between node borders. */
function route(a, b) {
  const ta = sizeOf(a);
  const tb = sizeOf(b);
  const ax = a.x + ta.w / 2, ay = a.y + ta.h / 2;
  const bx = b.x + tb.w / 2, by = b.y + tb.h / 2;

  if (bx - ax >= 60) {
    const x1 = a.x + ta.w, y1 = ay;
    const x2 = b.x, y2 = by;
    const midx = (x1 + x2) / 2;
    return { d: `M ${x1} ${y1} H ${midx} V ${y2} H ${x2}`, label: { x: midx, y: (y1 + y2) / 2 - 8 } };
  }
  if (ax - bx >= 60) {
    const x1 = a.x, y1 = ay;
    const x2 = b.x + tb.w, y2 = by;
    const midx = Math.min(x1, x2) - 50;
    return { d: `M ${x1} ${y1} H ${midx} V ${y2} H ${x2}`, label: { x: midx, y: (y1 + y2) / 2 - 8 } };
  }
  const x1 = ax, x2 = bx;
  const y1 = ay >= by ? a.y : a.y + ta.h;
  const y2 = ay >= by ? b.y + tb.h : b.y;
  return { d: `M ${x1} ${y1} V ${y2} H ${x2}`, label: { x: (x1 + x2) / 2, y: (y1 + y2) / 2 - 8 } };
}

function render() {
  svg.innerHTML = '';

  const defs = el('defs', {});
  const marker = el('marker', {
    id: 'arrow', viewBox: '0 0 10 10', refX: '9', refY: '5',
    markerWidth: '7', markerHeight: '7', orient: 'auto-start-reverse',
  });
  marker.appendChild(el('path', { d: 'M 0 0 L 10 5 L 0 10 z', fill: '#4b5563' }));
  defs.appendChild(marker);
  svg.appendChild(defs);

  const edgeLayer = el('g', {});
  const nodeLayer = el('g', {});
  svg.appendChild(edgeLayer);
  svg.appendChild(nodeLayer);

  edges.forEach((edge, index) => {
    const a = nodeById(edge.from);
    const b = nodeById(edge.to);
    if (!a || !b) return;
    const r = route(a, b);
    const g = el('g', { class: 'edge' + (selectedId === edge.id && selectedKind === 'edge' ? ' selected' : '') });
    g.appendChild(el('path', { class: 'hit', d: r.d }));
    g.appendChild(el('path', { class: 'line', d: r.d, 'marker-end': 'url(#arrow)' }));
    if (edge.label) {
      const lines = wrapText(edge.label, 46);
      lines.forEach((line, i) => {
        g.appendChild(el('text', { x: r.label.x, y: r.label.y + (i * 14), 'text-anchor': 'middle' }))
          .textContent = line;
      });
    }
    g.addEventListener('click', (e) => { e.stopPropagation(); select('edge', edge.id); });
    g.addEventListener('dblclick', (e) => {
      e.stopPropagation();
      const label = prompt('Relationship label (empty to clear):', edge.label || '');
      if (label === null) return;
      edge.label = label.trim();
      persist();
      render();
    });
    edgeLayer.appendChild(g);
  });

  for (const node of nodes) {
    const t = TYPES[node.type];
    const g = el('g', {
      class: 'node' + (selectedId === node.id && selectedKind === 'node' ? ' selected' : '')
        + (linkSourceId === node.id ? ' link-source' : ''),
      'data-id': node.id,
    });
    g.appendChild(el('rect', {
      x: node.x, y: node.y, width: t.w, height: t.h, rx: 10, fill: t.fill,
      stroke: t.stroke || 'none', 'stroke-width': t.stroke ? 3 : 0,
    }));

    const typeText = el('text', { x: node.x + t.w / 2, y: node.y + 16, 'text-anchor': 'middle', 'font-size': 10, fill: t.text, opacity: 0.8 });
    typeText.textContent = t.label.toUpperCase();
    g.appendChild(typeText);

    wrapText(node.label || '(unnamed)', Math.floor(t.w / 8)).forEach((line, i) => {
      const nameText = el('text', {
        x: node.x + t.w / 2, y: node.y + t.h / 2 - 4 + (i * 16),
        'text-anchor': 'middle', 'font-size': 14, 'font-weight': 600, fill: t.text,
      });
      nameText.textContent = line;
      g.appendChild(nameText);
    });

    if (node.desc) {
      wrapText(node.desc, Math.floor(t.w / 9)).slice(0, 2).forEach((line, i) => {
        const descText = el('text', {
          x: node.x + t.w / 2, y: node.y + t.h - 16 + (i * 13),
          'text-anchor': 'middle', 'font-size': 11, fill: t.text, opacity: 0.9,
        });
        descText.textContent = line;
        g.appendChild(descText);
      });
    }

    g.addEventListener('mousedown', (e) => {
      e.stopPropagation();
      if (linkMode) { handleLinkClick(node.id); return; }
      select('node', node.id);
      drag = { id: node.id, offsetX: e.clientX - node.x, offsetY: e.clientY - node.y };
    });
    g.addEventListener('dblclick', (e) => {
      e.stopPropagation();
      const label = prompt('Name:', node.label || '');
      if (label === null) return;
      node.label = label.trim();
      const desc = prompt('Description (empty to clear):', node.desc || '');
      if (desc !== null) node.desc = desc.trim();
      persist();
      render();
    });
    nodeLayer.appendChild(g);
  }
}

/* ----- layered auto-arrange (left-to-right, crossing-minimizing) ----- */
function autoArrange() {
  if (nodes.length === 0) return;

  const rank = {};
  nodes.forEach(n => { rank[n.id] = 0; });

  for (let pass = 0; pass < nodes.length + 1; pass++) {
    for (const edge of edges) {
      if (rank[edge.from] !== undefined && rank[edge.to] !== undefined) {
        rank[edge.to] = Math.max(rank[edge.to], rank[edge.from] + 1);
      }
    }
  }

  const columns = {};
  for (const node of nodes) {
    (columns[rank[node.id]] = columns[rank[node.id]] || []).push(node);
  }

  const GAP_X = 150;
  const GAP_Y = 50;

  const orderedRanks = Object.keys(columns).map(Number).sort((a, b) => a - b);
  for (const r of orderedRanks) {
    const col = columns[r];
    col.sort((a, b) => {
      const na = edges.filter(e => e.to === a.id && rank[e.from] === r - 1).length;
      const nb = edges.filter(e => e.to === b.id && rank[e.from] === r - 1).length;
      return nb - na || a.id.localeCompare(b.id);
    });

    const colWidth = Math.max(...col.map(n => sizeOf(n).w));
    const totalH = col.reduce((sum, n) => sum + sizeOf(n).h + GAP_Y, 0) - GAP_Y;
    const colX = 40 + r * (colWidth + GAP_X);
    let y = Math.max(40, (CANVAS_H - totalH) / 2);

    for (const node of col) {
      node.x = colX + (colWidth - sizeOf(node).w) / 2;
      node.y = y;
      y += sizeOf(node).h + GAP_Y;
    }
  }

  render();
}

function select(kind, id) {
  selectedKind = kind;
  selectedId = id;
  render();
}

function clearSelection() {
  selectedKind = null;
  selectedId = null;
  render();
}

function handleLinkClick(nodeId) {
  if (linkSourceId === null) {
    linkSourceId = nodeId;
    render();
  } else if (linkSourceId !== nodeId) {
    edges.push({ id: 'e' + counter++, from: linkSourceId, to: nodeId, label: '' });
    linkSourceId = null;
    linkMode = false;
    document.getElementById('btn-link').classList.remove('active');
    persist();
    render();
  } else {
    linkSourceId = null;
    render();
  }
}

function persist() {
  localStorage.setItem('c4-studio', JSON.stringify({ nodes, edges, counter }));
}

function loadData(data) {
  nodes = data.nodes || [];
  edges = data.edges || [];
  counter = nodes.reduce((m, n) => Math.max(m, Number(String(n.id).replace(/\D/g, '')) || 0), 0) + 1;
  persist();
  clearSelection();
  render();
}

function restore() {
  try {
    const raw = localStorage.getItem('c4-studio');
    if (!raw) return;
    const data = JSON.parse(raw);
    nodes = data.nodes || [];
    edges = data.edges || [];
    counter = data.counter || 1;
  } catch {
    /* corrupted state: start empty */
  }
}

/* ----- palette drag & drop ----- */
document.querySelectorAll('.palette-item').forEach(item => {
  item.addEventListener('dragstart', e => {
    e.dataTransfer.setData('text/plain', item.dataset.type);
  });
});

svg.addEventListener('dragover', e => e.preventDefault());
svg.addEventListener('drop', e => {
  e.preventDefault();
  const type = e.dataTransfer.getData('text/plain');
  if (!TYPES[type]) return;
  const rect = svg.getBoundingClientRect();
  const x = e.clientX - rect.left;
  const y = e.clientY - rect.top;
  const t = TYPES[type];
  nodes.push({
    id: 'n' + counter++, type, label: TYPES[type].label + ' ' + (counter - 1),
    desc: '', x: Math.max(0, x - t.w / 2), y: Math.max(0, y - t.h / 2),
  });
  persist();
  render();
});

/* ----- move nodes ----- */
window.addEventListener('mousemove', e => {
  if (!drag) return;
  const node = nodeById(drag.id);
  if (!node) return;
  node.x = Math.max(0, Math.min(CANVAS_W - 50, e.clientX - drag.offsetX));
  node.y = Math.max(0, Math.min(CANVAS_H - 50, e.clientY - drag.offsetY));
  render();
});
window.addEventListener('mouseup', () => { if (drag) { drag = null; persist(); } });

svg.addEventListener('mousedown', e => {
  if (e.target === svg) { clearSelection(); linkSourceId = null; }
});

/* ----- keyboard ----- */
window.addEventListener('keydown', e => {
  if (e.key === 'Delete' || e.key === 'Backspace') {
    if (selectedKind === 'node') {
      nodes = nodes.filter(n => n.id !== selectedId);
      edges = edges.filter(ed => ed.from !== selectedId && ed.to !== selectedId);
      clearSelection();
      persist();
    } else if (selectedKind === 'edge') {
      edges = edges.filter(ed => ed.id !== selectedId);
      clearSelection();
      persist();
    }
  }
  if (e.key === 'Escape') {
    linkMode = false;
    linkSourceId = null;
    document.getElementById('btn-link').classList.remove('active');
    render();
  }
});

/* ----- toolbar ----- */
document.getElementById('btn-link').addEventListener('click', function () {
  linkMode = !linkMode;
  linkSourceId = null;
  this.classList.toggle('active', linkMode);
  render();
});

document.getElementById('btn-arrange').addEventListener('click', () => {
  autoArrange();
  persist();
});

document.getElementById('btn-delete').addEventListener('click', () => {
  if (!selectedId) return;
  if (selectedKind === 'node') {
    nodes = nodes.filter(n => n.id !== selectedId);
    edges = edges.filter(ed => ed.from !== selectedId && ed.to !== selectedId);
  } else if (selectedKind === 'edge') {
    edges = edges.filter(ed => ed.id !== selectedId);
  }
  clearSelection();
  persist();
});

document.getElementById('btn-clear').addEventListener('click', () => {
  if (!confirm('Remove everything from the canvas?')) return;
  nodes = [];
  edges = [];
  clearSelection();
  persist();
});

document.getElementById('btn-save').addEventListener('click', () => {
  const blob = new Blob([JSON.stringify({ nodes, edges }, null, 2)], { type: 'application/json' });
  downloadBlob(blob, 'diagram.json');
});

document.getElementById('btn-load').addEventListener('click', () => {
  const input = document.createElement('input');
  input.type = 'file';
  input.accept = '.json,application/json';
  input.onchange = () => {
    const file = input.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        loadData(JSON.parse(reader.result));
      } catch {
        alert('Could not parse that file as a diagram.');
      }
    };
    reader.readAsText(file);
  };
  input.click();
});

document.getElementById('btn-sample').addEventListener('click', () => {
  const sample = window.C4_SAMPLES && window.C4_SAMPLES['xclone-c2'];
  if (!sample) { alert('No sample available.'); return; }
  loadData(sample.data);
  autoArrange();
  persist();
});

document.getElementById('btn-svg').addEventListener('click', () => {
  const clone = svg.cloneNode(true);
  clone.setAttribute('xmlns', SVG_NS);
  const blob = new Blob([clone.outerHTML], { type: 'image/svg+xml' });
  downloadBlob(blob, 'diagram.svg');
});

document.getElementById('btn-png').addEventListener('click', () => {
  const clone = svg.cloneNode(true);
  clone.setAttribute('xmlns', SVG_NS);
  const blob = new Blob([clone.outerHTML], { type: 'image/svg+xml' });
  const url = URL.createObjectURL(blob);
  const img = new Image();
  img.onload = () => {
    const canvas = document.createElement('canvas');
    canvas.width = svg.width.baseVal.value * 2;
    canvas.height = svg.height.baseVal.value * 2;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    URL.revokeObjectURL(url);
    canvas.toBlob(png => downloadBlob(png, 'diagram.png'));
  };
  img.src = url;
});

function downloadBlob(blob, name) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}

/* ----- boot ----- */
restore();
render();
