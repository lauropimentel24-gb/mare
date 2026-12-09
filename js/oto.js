// Oto, a lontra do Maré. Tudo em SVG gerado por código.

const C = { pelo: '#8A5A3C', escuro: '#6B432C', claro: '#E4C6A3', peito: '#CFA57E', nariz: '#3B2418', olho: '#24170F', pedra: '#B9C7D6', agua: '#6FB6EA', blush: '#F29C8F' };

const eye = (cx, cy, r = 3.6) => `<g class="oto-eye"><circle cx="${cx}" cy="${cy}" r="${r}" fill="${C.olho}"/><circle cx="${cx - 1}" cy="${cy - 1.2}" r="1.1" fill="#fff"/></g>`;
const happyEye = (cx, cy) => `<path d="M${cx - 4.5} ${cy + 1} Q${cx} ${cy - 4} ${cx + 4.5} ${cy + 1}" stroke="${C.olho}" stroke-width="2.6" fill="none" stroke-linecap="round"/>`;
const blush = `<ellipse class="oto-blush" cx="49" cy="56" rx="5.5" ry="3.2" fill="${C.blush}" opacity=".55"/><ellipse class="oto-blush" cx="91" cy="56" rx="5.5" ry="3.2" fill="${C.blush}" opacity=".55"/>`;

const FACES = {
  tranquilo: `${eye(58, 45)}${eye(82, 45)}
    <path d="M64 60 Q70 64 76 60" stroke="${C.nariz}" stroke-width="2" fill="none" stroke-linecap="round"/>`,
  contente: `${happyEye(58, 45)}${happyEye(82, 45)}${blush}
    <path d="M63 59.5 Q70 66 77 59.5" stroke="${C.nariz}" stroke-width="2.2" fill="none" stroke-linecap="round"/>`,
  orgulhoso: `${happyEye(58, 44)}${happyEye(82, 44)}${blush}
    <path d="M62 58.5 Q70 69 78 58.5 Z" fill="${C.nariz}"/><path d="M66 63.5 Q70 66 74 63.5" fill="${C.blush}"/>`,
  piscando: `${eye(58, 45)}${happyEye(82, 45)}${blush}
    <path d="M63 59.5 Q70 65 77 59.5" stroke="${C.nariz}" stroke-width="2.2" fill="none" stroke-linecap="round"/>`,
  surpreso: `${eye(58, 44, 4.4)}${eye(82, 44, 4.4)}
    <ellipse cx="70" cy="62" rx="3.2" ry="3.8" fill="${C.nariz}"/>`,
  cansado: `
    <path d="M54 45.5 H62" stroke="${C.olho}" stroke-width="2.6" stroke-linecap="round"/>
    <path d="M78 45.5 H86" stroke="${C.olho}" stroke-width="2.6" stroke-linecap="round"/>
    <path d="M55 41 Q58 40 61 41.5 M79 41.5 Q82 40 85 41" stroke="${C.escuro}" stroke-width="1.6" fill="none" stroke-linecap="round"/>
    <path d="M65 61 H75" stroke="${C.nariz}" stroke-width="2" stroke-linecap="round"/>`,
  junto: `${eye(58, 46)}${eye(82, 46)}
    <path d="M53 39 Q57 36.5 62 38.5 M78 38.5 Q83 36.5 87 39" stroke="${C.escuro}" stroke-width="1.8" fill="none" stroke-linecap="round"/>
    <path d="M65 61.5 Q70 59.5 75 61.5" stroke="${C.nariz}" stroke-width="2" fill="none" stroke-linecap="round"/>`,
  dormindo: `
    <path d="M54 45 Q58 48.5 62 45" stroke="${C.olho}" stroke-width="2.4" fill="none" stroke-linecap="round"/>
    <path d="M78 45 Q82 48.5 86 45" stroke="${C.olho}" stroke-width="2.4" fill="none" stroke-linecap="round"/>
    <path d="M66 61 Q70 63 74 61" stroke="${C.nariz}" stroke-width="2" fill="none" stroke-linecap="round"/>
    <text class="oto-z" x="104" y="26" font-family="Bricolage Grotesque, sans-serif" font-weight="700" font-size="13" fill="#2F78BD">z</text>`,
};

let seq = 0;

const fadeMask = (id, w, h) => `
  <linearGradient id="${id}g" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".16" stop-color="#fff"/><stop offset=".84" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
  <mask id="${id}"><rect width="${w}" height="${h}" fill="url(#${id}g)"/></mask>`;

/** Oto sentado na água. hi = acenando com a pata. */
export function oto({ face = 'tranquilo', size = 140, label = 'Oto, a lontra', water = true, hi = false } = {}) {
  const id = `o${++seq}`;
  return `
<svg class="oto${hi ? ' oto-hi' : ''}" viewBox="0 0 140 120" width="${size}" height="${Math.round(size * 120 / 140)}" role="img" aria-label="${label}" overflow="visible">
  <defs><clipPath id="${id}c"><rect width="140" height="104"/></clipPath>${fadeMask(`${id}w`, 140, 120)}</defs>
  <g class="oto-bob">
    <g clip-path="url(#${id}c)">
      <path d="M28 124 C28 78 44 50 70 50 C96 50 112 78 112 124 Z" fill="${C.pelo}"/>
      <ellipse cx="70" cy="100" rx="22" ry="22" fill="${C.peito}"/>
      <ellipse cx="59" cy="95" rx="6" ry="5" fill="${C.escuro}"/>
      ${hi ? '' : `<ellipse cx="81" cy="95" rx="6" ry="5" fill="${C.escuro}"/>`}
      <g class="oto-stone"><ellipse cx="70" cy="98" rx="8.5" ry="6" fill="${C.pedra}"/><ellipse cx="67.5" cy="96.2" rx="3" ry="1.6" fill="#fff" opacity=".55"/></g>
    </g>
    ${hi ? `<g class="oto-paw"><path d="M100 84 Q112 74 114 58" stroke="${C.pelo}" stroke-width="10" fill="none" stroke-linecap="round"/><ellipse cx="114" cy="55" rx="6.5" ry="7.5" fill="${C.escuro}"/></g>` : ''}
    <g class="oto-head">
      <circle cx="41" cy="34" r="6" fill="${C.escuro}"/><circle cx="41" cy="34" r="2.8" fill="${C.peito}"/>
      <circle cx="99" cy="34" r="6" fill="${C.escuro}"/><circle cx="99" cy="34" r="2.8" fill="${C.peito}"/>
      <ellipse cx="70" cy="49" rx="35" ry="25" fill="${C.pelo}"/>
      <ellipse cx="70" cy="58" rx="19" ry="13.5" fill="${C.claro}"/>
      <ellipse cx="70" cy="52.5" rx="5.6" ry="4" fill="${C.nariz}"/>
      <path d="M52 56 L38 53 M52 60 L39 61 M88 56 L102 53 M88 60 L101 61" stroke="${C.escuro}" stroke-width="1.1" stroke-linecap="round" opacity=".55"/>
      ${FACES[face] || FACES.tranquilo}
    </g>
  </g>
  ${water ? `<g mask="url(#${id}w)"><path class="oto-wave" d="M-20 104 Q-2.5 98 15 104 T50 104 T85 104 T120 104 T155 104 T190 104 V120 H-20 Z" fill="${C.agua}" opacity=".92"/></g>` : ''}
</svg>`;
}

/** Oto boiando de costas, com a pedra na barriga. Modo "Só boiar". */
export function otoBoiando({ size = 220, label = 'Oto boiando de costas, tranquilo' } = {}) {
  const id = `b${++seq}`;
  return `
<svg class="oto oto-float" viewBox="0 0 200 110" width="${size}" height="${Math.round(size * 110 / 200)}" role="img" aria-label="${label}">
  <defs>${fadeMask(`${id}w`, 200, 110)}</defs>
  <g class="oto-bob">
    <ellipse cx="104" cy="66" rx="62" ry="20" fill="${C.pelo}"/>
    <ellipse cx="108" cy="58" rx="40" ry="10" fill="${C.peito}"/>
    <ellipse cx="166" cy="52" rx="9" ry="6" transform="rotate(-30 166 52)" fill="${C.escuro}"/>
    <ellipse cx="158" cy="46" rx="8" ry="5.5" transform="rotate(-50 158 46)" fill="${C.escuro}"/>
    <path class="oto-tail" d="M160 72 Q188 74 196 62" stroke="${C.pelo}" stroke-width="9" fill="none" stroke-linecap="round"/>
    <ellipse cx="108" cy="50" rx="8.5" ry="6" fill="${C.pedra}"/>
    <ellipse cx="100" cy="51" rx="6" ry="4.6" fill="${C.escuro}"/>
    <ellipse cx="116" cy="51" rx="6" ry="4.6" fill="${C.escuro}"/>
    <circle cx="44" cy="54" r="24" fill="${C.pelo}"/>
    <circle cx="30" cy="36" r="6" fill="${C.escuro}"/><circle cx="30" cy="36" r="2.8" fill="${C.peito}"/>
    <circle cx="58" cy="34" r="6" fill="${C.escuro}"/><circle cx="58" cy="34" r="2.8" fill="${C.peito}"/>
    <ellipse cx="46" cy="60" rx="14" ry="10" fill="${C.claro}"/>
    <ellipse cx="46" cy="55" rx="4.6" ry="3.3" fill="${C.nariz}"/>
    <path d="M33 47 Q37 50 41 47 M51 47 Q55 50 59 47" stroke="${C.olho}" stroke-width="2.2" fill="none" stroke-linecap="round"/>
    <ellipse cx="34" cy="56" rx="4" ry="2.4" fill="${C.blush}" opacity=".5"/><ellipse cx="58" cy="56" rx="4" ry="2.4" fill="${C.blush}" opacity=".5"/>
    <path d="M42 63 Q46 66 50 63" stroke="${C.nariz}" stroke-width="1.8" fill="none" stroke-linecap="round"/>
  </g>
  <g mask="url(#${id}w)"><path class="oto-wave" d="M-30 76 Q-12.5 70 5 76 T40 76 T75 76 T110 76 T145 76 T180 76 T215 76 T250 76 V110 H-30 Z" fill="${C.agua}" opacity=".9"/></g>
</svg>`;
}

/** Só a cabecinha do Oto (toast, rio da jornada). x/y para usar dentro de outro SVG. */
export function otoHead(size = 28, { x, y, face = 'contente' } = {}) {
  const pos = x != null ? `x="${x}" y="${y}"` : '';
  return `<svg class="oto-mini" ${pos} viewBox="30 20 80 60" width="${size}" height="${Math.round(size * 0.75)}" aria-hidden="true">
    <circle cx="41" cy="34" r="6" fill="${C.escuro}"/><circle cx="99" cy="34" r="6" fill="${C.escuro}"/>
    <ellipse cx="70" cy="49" rx="35" ry="25" fill="${C.pelo}"/>
    <ellipse cx="70" cy="58" rx="19" ry="13.5" fill="${C.claro}"/>
    <ellipse cx="70" cy="52.5" rx="5.6" ry="4" fill="${C.nariz}"/>${FACES[face] || FACES.contente}</svg>`;
}

/** Boia salva-vidas (marca do app). */
export function boia(size = 120, cls = '') {
  return `<svg class="boia ${cls}" viewBox="0 0 120 120" width="${size}" height="${size}" aria-hidden="true">
    <circle cx="60" cy="60" r="42" fill="none" stroke="#fff" stroke-width="22"/>
    <circle cx="60" cy="60" r="42" fill="none" stroke="#F28B82" stroke-width="22" stroke-dasharray="33 33" transform="rotate(-24 60 60)"/>
    <circle cx="60" cy="60" r="53" fill="none" stroke="#1B2E44" stroke-opacity=".12" stroke-width="1.5"/>
    <circle cx="60" cy="60" r="31" fill="none" stroke="#1B2E44" stroke-opacity=".12" stroke-width="1.5"/>
  </svg>`;
}

/* Pedrinhas: lontras guardam a pedra favorita. Uma por dia. */
export const PEBBLE_COLORS = ['#9FD0F5', '#F6B73C', '#F29C8F', '#8FD3B6', '#C3A6F2', '#B9C7D6', '#6FB6EA', '#FFD98A'];
const PEBBLE_SHAPES = [
  'M8 30C6 18 16 9 30 9s27 7 26 20-12 20-27 20S10 42 8 30Z',
  'M6 32C5 20 14 12 26 11c14-1 30 4 31 17 1 12-11 21-28 21C16 49 7 43 6 32Z',
  'M10 28C10 15 20 8 33 10c13 2 22 10 21 22-1 11-12 17-25 16C17 47 10 40 10 28Z',
  'M7 27c2-12 13-18 25-17 15 1 25 9 24 21-1 10-10 17-26 17S5 40 7 27Z',
];
export function pedra(color, size = 48, v = 0) {
  const d = PEBBLE_SHAPES[v % PEBBLE_SHAPES.length];
  return `<svg class="pebble" viewBox="0 0 64 58" width="${size}" height="${Math.round(size * 58 / 64)}" aria-hidden="true">
    <ellipse cx="32" cy="52" rx="22" ry="4" fill="#1B2E44" opacity=".12"/>
    <path d="${d}" fill="${color}"/>
    <ellipse cx="24" cy="20" rx="8" ry="4" fill="#fff" opacity=".55" transform="rotate(-18 24 20)"/>
  </svg>`;
}
