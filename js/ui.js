// Utilidades de interface do Maré: escape, ícones, estados do mar, toast, partículas.

import { otoHead } from './oto.js';

export const bus = { render: () => {} };

export const esc = (s = '') => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export const fmt = (n) => (n == null ? '–' : n.toFixed(1).replace('.', ','));
export const WD3 = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];
export const WD_FULL = ['domingo', 'segunda-feira', 'terça-feira', 'quarta-feira', 'quinta-feira', 'sexta-feira', 'sábado'];
export const MON = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
export const MONTHS = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];

const P = {
  check: 'M5 12.5l4.5 4.5L19 7.5',
  plus: 'M12 5v14M5 12h14',
  left: 'M15 5l-7 7 7 7',
  right: 'M9 5l7 7-7 7',
  x: 'M6 6l12 12M18 6L6 18',
  lock: 'M7 11V8a5 5 0 0 1 10 0v3M5 11h14v10H5z',
  mic: 'M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3zM5 11a7 7 0 0 0 14 0M12 18v3',
  stop: 'M7 7h10v10H7z',
  play: 'M8 5v14l11-7z',
  wind: 'M3 9h11a3 3 0 1 0-3-3M3 15h15a3 3 0 1 1-3 3M3 12h7',
  anchor: 'M12 8a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5zM12 8v13M5 13a7 7 0 0 0 14 0M8 11h8',
  map: 'M9 4L3 6v14l6-2 6 2 6-2V4l-6 2zM9 4v14M15 6v14',
  heart: 'M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z',
  msg: 'M4 5h16v11H9l-5 4z',
  phone: 'M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a1 1 0 0 1-1 1A16 16 0 0 1 4 5a1 1 0 0 1 1-1z',
  wave: 'M3 10c2-1.5 4-1.5 6 0s4 1.5 6 0 4-1.5 6 0M3 15c2-1.5 4-1.5 6 0s4 1.5 6 0 4-1.5 6 0',
  shield: 'M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6z',
  eye: 'M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',
  share: 'M12 3v12M7 8l5-5 5 5M5 13v7h14v-7',
  trash: 'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13',
  clock: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2',
  pill: 'M10.6 3.6a5 5 0 0 1 7.1 7.1l-7 7a5 5 0 0 1-7.1-7.1zM7.1 7.1l7.1 7.1',
  cal: 'M4 6h16v15H4zM4 10h16M8 3v5M16 3v5',
  farol: 'M10 9h4l1.5 12h-7zM9 9l1-4h4l1 4M12 2v1M4 5l3 1.5M20 5l-3 1.5M3 11h2M19 11h2',
  book: 'M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2zM4 19V5',
  users: 'M8 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM2.5 20a5.5 5.5 0 0 1 11 0M16.5 11a3 3 0 1 0 0-6M18 14.5a5 5 0 0 1 3.5 5.5',
  quote: 'M7 7h4v4c0 3-1.5 5-4 6M14 7h4v4c0 3-1.5 5-4 6',
  edit: 'M4 20h4L19 9l-4-4L4 16zM13.5 6.5l4 4',
  chart: 'M4 20V10M10 20V4M16 20v-7M22 20H2',
};

export const ico = (n, cls = 'i') => `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true"><path d="${P[n] || ''}"/></svg>`;

/* Estados do mar: registro de humor sem palavras (1 = mais pesado, 5 = mais leve). */
export const SEA = [
  null,
  { name: 'Tempestade', c: '#56627E' },
  { name: 'Agitado', c: '#4F86C2' },
  { name: 'Nublado', c: '#8FA6BD' },
  { name: 'Calmo', c: '#3FB0D9' },
  { name: 'Ensolarado', c: '#F0AE33' },
];

export function seaIcon(n) {
  const c = SEA[n].c;
  const wave = (y, a, w = 3, k = '') => `<path class="sw ${k}" d="M5 ${y} q5 -${a} 10 0 t10 0 t10 0" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
  const cloud = (fill, s = 1, dx = 0, dy = 0) => `<g class="cloud"><path transform="translate(${dx} ${dy}) scale(${s})" d="M11 17a5 5 0 0 1 1-9.9A7 7 0 0 1 25.5 8 5 5 0 0 1 29 17z" fill="${fill}"/></g>`;
  const art = {
    1: `${cloud(c)}<path class="rain" d="M14 21l-2 4M20 21l-2 4M26 21l-2 4" stroke="${c}" stroke-width="2.2" stroke-linecap="round"/>${wave(33, 6)}`,
    2: `${wave(17, 7)}${wave(28, 7, 3, 'late')}`,
    3: `${cloud(c, 0.8, 4, 2)}${wave(30, 3)}`,
    4: `${wave(22, 2)}${wave(30, 1.5, 3, 'late')}`,
    5: `<g class="sun"><circle cx="20" cy="14" r="6" fill="${c}"/><path d="M20 3v2.5M9 14h2.5M28.5 14H31M12.2 6.2l1.8 1.8M27.8 6.2 26 8" stroke="${c}" stroke-width="2" stroke-linecap="round"/></g>${wave(31, 1.5)}`,
  };
  return `<svg viewBox="0 0 40 40" aria-hidden="true">${art[n]}</svg>`;
}

/* O toast é a "voz" do Oto: aparece com a cabecinha dele. */
let tt;
export function toast(msg, action) {
  const el = document.getElementById('toast');
  el.innerHTML = `<span class="toast-oto">${otoHead(30)}</span><span>${esc(msg)}</span>${action ? `<button type="button">${esc(action.label)}</button>` : ''}`;
  if (action) el.querySelector('button').onclick = () => { el.classList.remove('show'); action.fn(); };
  el.classList.remove('show'); void el.offsetWidth;
  el.classList.add('show');
  clearTimeout(tt);
  tt = setTimeout(() => el.classList.remove('show'), action ? 5500 : 3200);
}

export const motionOk = () => !matchMedia('(prefers-reduced-motion: reduce)').matches && !document.documentElement.classList.contains('calm');

const HEART = '<svg viewBox="0 0 24 24" width="16" height="16"><path d="M12 21s-8-5-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 6-8 11-8 11z" fill="#F28B82"/></svg>';

/** Partículas: bolhas, brilhos ou corações saindo de um ponto da tela. */
export function burst(x, y, kind = 'bubbles', n = 10) {
  if (!motionOk()) return;
  for (let i = 0; i < n; i++) {
    const s = document.createElement('span');
    s.className = `pt pt-${kind}`;
    const a = Math.random() * Math.PI * 2;
    const d = 30 + Math.random() * 55;
    s.style.left = `${x}px`; s.style.top = `${y}px`;
    s.style.setProperty('--dx', `${Math.cos(a) * d}px`);
    s.style.setProperty('--dy', `${kind === 'sparkle' ? Math.sin(a) * d : -50 - Math.random() * 70}px`);
    s.style.setProperty('--s', (0.6 + Math.random() * 0.8).toFixed(2));
    s.style.animationDelay = `${Math.round(Math.random() * 120)}ms`;
    if (kind === 'hearts') s.innerHTML = HEART;
    document.body.appendChild(s);
    s.addEventListener('animationend', () => s.remove());
  }
}
export function burstFrom(el, kind, n) {
  if (!el) return;
  const r = el.getBoundingClientRect();
  burst(r.left + r.width / 2, r.top + r.height / 2, kind, n);
}

/* Mensagens de validação: calmas, realistas, sem positividade tóxica. */
export const VALIDA = [
  'Dias pesados passam. Fazer o mínimo hoje já é suficiente.',
  'Você não precisa dar conta de tudo hoje. Uma coisa de cada vez.',
  'Pedir ajuda também é cuidar de si.',
  'Recaída não apaga o caminho. Você continua aqui.',
  'Descansar não é desistir.',
  'Tomar banho num dia difícil é uma vitória de verdade.',
  'Não precisa estar bem para abrir o app. É justamente para esses dias.',
];
