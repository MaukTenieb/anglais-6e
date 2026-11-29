// Pictos gravés, une encre, dans l'esprit des étiquettes d'allumettes : ils remplacent les emojis système.
const S = (d, fill = 0) => [d, fill];
const C = (cx, cy, r) => `<circle cx="${cx}" cy="${cy}" r="${r}"/>`;
const P = d => `<path d="${d}"/>`;
export const ICONS = {
  '🗺': S(P('M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2z M9 4v14 M15 6v14')),
  '🔁': S(P('M4 12a8 8 0 0 1 14-5 M18 3v4h-4 M20 12a8 8 0 0 1-14 5 M6 21v-4h4')),
  '🎯': S(C(12, 12, 9) + C(12, 12, 5) + C(12, 12, 1)),
  '🃏': S('<rect x="5" y="3" width="14" height="18" rx="2"/>' + P('M12 8l3 4-3 4-3-4z')),
  '📈': S(P('M4 20h16 M4 20V4 M7 16l4-5 3 3 5-7')),
  '⚙': S(C(12, 12, 3) + C(12, 12, 7) + P('M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1')),
  '🎧': S(P('M4 15v-3a8 8 0 0 1 16 0v3 M4 15h3v5H4z M17 15h3v5h-3z')),
  '▶': S(P('M7 4l13 8-13 8z'), 1),
  '⏱': S(C(12, 13, 8) + P('M12 13V9 M10 2h4 M12 2v3 M19 6l1.5-1.5')),
  '⚔': S(P('M4 4l12 12 M4 4h4 M4 4v4 M20 4L8 16 M20 4h-4 M20 4v4 M14 18l2 2 4-4-2-2 M10 18l-2 2-4-4 2-2')),
  '⭐': S(P('M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z'), 1),
  '★': S(P('M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z'), 1),
  '🔥': S(P('M12 22c4 0 7-3 7-7 0-4-3-6-4-10-2 2-3 4-3 6-1-1-2-2-2-4-2 2-5 5-5 8 0 4 3 7 7 7z'), 1),
  '🦋': S(P('M12 7v12 M12 9C9 3 3 4 4 9c0 3 4 4 8 3 M12 9c3-6 9-5 8 0 0 3-4 4-8 3 M12 12c-3 1-6 3-5 6 1 2 4 1 5-3 M12 12c3 1 6 3 5 6-1 2-4 1-5-3')),
  '🔊': S(P('M4 9h4l5-4v14l-5-4H4z M16 9a4 4 0 0 1 0 6 M18.5 6.5a8 8 0 0 1 0 11')),
  '🔈': S(P('M4 9h4l5-4v14l-5-4H4z')),
  '💥': S(P('M12 2l2 6 6-3-3 6 6 2-6 2 3 6-6-3-2 6-2-6-6 3 3-6-6-2 6-2-3-6 6 3z'), 1),
  '🎵': S(P('M9 18V5l11-2v13 M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0 M20 16a3 3 0 1 1-6 0 3 3 0 0 1 6 0')),
  '⏹': S('<rect x="6" y="6" width="12" height="12" rx="1"/>', 1),
  '🎙': S(P('M9 4a3 3 0 0 1 6 0v7a3 3 0 0 1-6 0z M5 11a7 7 0 0 0 14 0 M12 18v4 M8 22h8')),
  '🪞': S('<ellipse cx="12" cy="8" rx="6" ry="7"/>' + P('M12 15v7 M9 22h6')),
  '⚡': S(P('M13 2L4 14h7l-1 8 9-12h-7z'), 1),
  '🏅': S(P('M8 2l4 7 4-7') + C(12, 16, 6)),
  '☑': S('<rect x="3" y="3" width="18" height="18" rx="2"/>' + P('M7 12l4 4 6-8')),
  '✔': S(P('M4 12l5 5L20 6')),
  '🧩': S(P('M4 8h4a2 2 0 1 1 4 0h4v4a2 2 0 1 1 0 4v4H4z')),
  '🔗': S(P('M10 14a4 4 0 0 0 6 0l3-3a4 4 0 0 0-6-6l-1 1 M14 10a4 4 0 0 0-6 0l-3 3a4 4 0 0 0 6 6l1-1')),
  '🧠': S(P('M4 5h6a2 2 0 0 1 2 2v13a2 2 0 0 0-2-2H4z M20 5h-6a2 2 0 0 0-2 2v13a2 2 0 0 1 2-2h6z')),
  '👀': S(P('M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z') + C(12, 12, 3)),
  '🗣': S(P('M4 5h16v11H9l-5 4z')),
  '🔔': S(P('M6 16v-5a6 6 0 0 1 12 0v5l2 2H4z M10 21h4')),
  '📤': S(P('M12 15V3 M7 8l5-5 5 5 M4 15v6h16v-6')),
  '📥': S(P('M12 3v12 M7 10l5 5 5-5 M4 15v6h16v-6')),
  '⌨': S('<rect x="2" y="6" width="20" height="12" rx="2"/>' + P('M6 10h.01M10 10h.01M14 10h.01M18 10h.01M7 14h10')),
  '🔀': S(P('M3 7h4l10 10h4 M3 17h4l10-10h4 M18 4l3 3-3 3 M18 14l3 3-3 3')),
  '🧭': S(C(12, 12, 9) + P('M15.5 8.5l-2 5-5 2 2-5z')),
  '👇': S(P('M12 4v14 M6 12l6 6 6-6')),
  '👉': S(P('M4 12h14 M12 6l6 6-6 6')),
  '↻': S(P('M20 12a8 8 0 1 1-3-6.2 M20 3v5h-5')),
};
const url = ([d, fill]) => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="${fill ? '#000' : 'none'}" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`)}")`;
const CACHE = Object.fromEntries(Object.entries(ICONS).map(([k, v]) => [k, url(v)]));
const SRC = `(${Object.keys(ICONS).map(k => k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})\uFE0F?`;
const RE = new RegExp(SRC, 'u'), RES = new RegExp(SRC, 'gu');
export function picto(k) { const i = document.createElement('i'); i.className = 'pi'; i.setAttribute('aria-hidden', 'true'); i.style.setProperty('--pi', CACHE[k]); return i; }
function swap(root) {
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: n => RE.test(n.data) && !n.parentElement?.closest('textarea,input,script,style,.tp-in') ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT });
  const list = []; while (w.nextNode()) list.push(w.currentNode);
  for (const n of list) {
    const parts = n.data.split(RES); if (parts.length < 2) continue;
    const frag = document.createDocumentFragment();
    parts.forEach((p, k) => { if (!p) return; frag.append(k % 2 ? picto(p) : p); });
    n.replaceWith(frag);
  }
}
export function installPictos(root = document.body) {
  swap(root);
  new MutationObserver(ms => { for (const m of ms) { if (m.type === 'characterData') swap(m.target.parentElement || root); for (const a of m.addedNodes) if (a.nodeType === 1) swap(a); else if (a.nodeType === 3 && a.parentElement) swap(a.parentElement); } }).observe(root, { childList: true, subtree: true, characterData: true });
}
