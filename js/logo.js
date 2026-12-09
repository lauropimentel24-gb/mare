// Marca do Maré. Tudo em SVG: nítido em qualquer tamanho.
// A ideia: a maré é puxada pela lua. Dia pesado é maré alta, e maré sempre baixa.

import { otoHead } from './oto.js';

const AZUL = '#2F78BD';
const CLARO = '#7FBDEB';
const LUA = '#F6B73C';
const TINTA = '#1C3A5E';
const CEU = '#DCEFFD';

/** 1. "M de maré": um M feito de onda, com a lua em cima. (recomendado) */
export function markOnda({ size = 96, bg = true, draw = false } = {}) {
  return `<svg class="mk mk-onda${draw ? ' draw' : ''}" viewBox="0 0 100 100" width="${size}" height="${size}" role="img" aria-label="Maré">
    ${bg ? `<rect width="100" height="100" rx="26" fill="${CEU}"/>` : ''}
    <circle class="mk-lua" cx="50" cy="24" r="6.5" fill="${LUA}"/>
    <path class="mk-m" d="M15 72 C20 42 26 33 32 33 S44 60 50 60 S62 33 68 33 S80 42 85 72" fill="none" stroke="${AZUL}" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/>
    <path class="mk-w" d="M15 85 q8.75 -6 17.5 0 t17.5 0 t17.5 0 t17.5 0" fill="none" stroke="${CLARO}" stroke-width="5.5" stroke-linecap="round"/>
  </svg>`;
}

/** 2. Lua e maré: a lua nascendo atrás das ondas. */
export function markLua({ size = 96, bg = true } = {}) {
  return `<svg class="mk mk-lua2" viewBox="0 0 100 100" width="${size}" height="${size}" role="img" aria-label="Maré">
    ${bg ? `<rect width="100" height="100" rx="26" fill="${TINTA}"/>` : ''}
    <circle cx="50" cy="50" r="25" fill="${LUA}"/>
    <circle cx="61" cy="42" r="21" fill="${bg ? TINTA : '#fff'}"/>
    <path d="M0 60 q12.5 -9 25 0 t25 0 t25 0 t25 0 V100 H0Z" fill="${CLARO}"/>
    <path d="M0 74 q12.5 -8 25 0 t25 0 t25 0 t25 0 V100 H0Z" fill="${AZUL}"/>
  </svg>`;
}

/** 3. Gota-onda: uma gota com a onda dentro, como um cuidado que transborda devagar. */
export function markGota({ size = 96, bg = true } = {}) {
  return `<svg class="mk mk-gota" viewBox="0 0 100 100" width="${size}" height="${size}" role="img" aria-label="Maré">
    ${bg ? `<rect width="100" height="100" rx="26" fill="#fff"/>` : ''}
    <defs><clipPath id="gotaClip"><path d="M50 12 C50 12 22 44 22 62 a28 28 0 0 0 56 0 C78 44 50 12 50 12Z"/></clipPath></defs>
    <path d="M50 12 C50 12 22 44 22 62 a28 28 0 0 0 56 0 C78 44 50 12 50 12Z" fill="${CEU}"/>
    <g clip-path="url(#gotaClip)">
      <path d="M10 60 q10 -7 20 0 t20 0 t20 0 t20 0 V100 H10Z" fill="${CLARO}"/>
      <path d="M10 72 q10 -6 20 0 t20 0 t20 0 t20 0 V100 H10Z" fill="${AZUL}"/>
    </g>
    <circle cx="38" cy="46" r="4" fill="#fff" opacity=".8"/>
  </svg>`;
}

/** 4. O Oto espiando a maré: a marca-mascote. */
export function markOto({ size = 96 } = {}) {
  return `<svg class="mk mk-oto" viewBox="0 0 100 100" width="${size}" height="${size}" role="img" aria-label="Maré">
    <defs><linearGradient id="ceuOto" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#A6D4F7"/><stop offset="1" stop-color="${CEU}"/></linearGradient>
    <clipPath id="sqOto"><rect width="100" height="100" rx="26"/></clipPath></defs>
    <g clip-path="url(#sqOto)">
      <rect width="100" height="100" fill="url(#ceuOto)"/>
      <circle cx="78" cy="22" r="7" fill="${LUA}"/>
      ${otoHead(78, { x: 11, y: 30, face: 'contente' })}
      <path d="M0 74 q12.5 -8 25 0 t25 0 t25 0 t25 0 V100 H0Z" fill="${CLARO}" opacity=".95"/>
      <path d="M0 84 q12.5 -7 25 0 t25 0 t25 0 t25 0 V100 H0Z" fill="${AZUL}"/>
    </g>
  </svg>`;
}

/** Nome escrito: "maré" em minúsculas, com o acento virando uma ondinha dourada. */
export function wordmark({ size = 44, color = TINTA } = {}) {
  const w = size * 2.2;
  return `<svg class="wm" viewBox="0 0 220 100" width="${w}" height="${size}" role="img" aria-label="Maré">
    <text x="0" y="82" font-family="Bricolage Grotesque, sans-serif" font-weight="800" font-size="96" letter-spacing="-3" fill="${color}">mare</text>
    <path class="wm-acento" d="M174 26 q7 -9 14 -3 t14 -4" fill="none" stroke="${LUA}" stroke-width="9" stroke-linecap="round"/>
  </svg>`;
}

/** Assinatura completa: símbolo + nome. */
export function lockup({ size = 56, dark = false } = {}) {
  return `<span class="lockup">${markOnda({ size, bg: !dark })}${wordmark({ size: size * 0.78, color: dark ? '#fff' : TINTA })}</span>`;
}
