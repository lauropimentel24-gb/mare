// Estado do Maré, salvo só neste aparelho (localStorage).
// O cofre fica criptografado à parte (veja vault.js).

const KEY = 'mare:v1';

export const pad = (n) => String(n).padStart(2, '0');
export const dayKey = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
export const hhmm = (d) => `${pad(d.getHours())}:${pad(d.getMinutes())}`;
export const uid = () => Math.random().toString(36).slice(2, 9);

const atDay = (off, time) => {
  const d = addDays(new Date(), off);
  const [h, m] = time.split(':').map(Number);
  d.setHours(h, m, 0, 0);
  return d.toISOString();
};

// Gerador pseudoaleatório fixo, para a demonstração ter sempre os mesmos padrões.
function rng(seed) {
  let s = seed;
  return () => (s = (s * 9301 + 49297) % 233280) / 233280;
}

function seedCheckins() {
  const r = rng(7);
  const out = {};
  for (let i = 29; i >= 1; i--) {
    if (r() < 0.18) continue; // dias sem registro acontecem, e tudo bem
    const d = addDays(new Date(), -i);
    const wd = d.getDay();
    const sono = Math.max(1, Math.min(5, Math.round(3 + (r() - 0.45) * 3)));
    const weekend = wd === 5 || wd === 6;
    const ans = Math.max(1, Math.min(5, Math.round((sono <= 2 ? 4 : 2.3) + (r() - 0.5) * 1.6)));
    const vontade = Math.max(1, Math.min(5, Math.round((weekend ? 3.6 : 1.8) + (r() - 0.5) * 1.6 + (sono <= 2 ? 0.6 : 0))));
    const humor = Math.max(1, Math.min(5, Math.round(4.2 - ans * 0.55 + (r() - 0.5) * 1.4)));
    const energia = Math.max(1, Math.min(5, Math.round((sono + humor) / 2 + (r() - 0.5))));
    out[dayKey(d)] = { humor, ansiedade: ans, sono, energia, vontade, pesou: r() > 0.6 ? ['Dinheiro'] : r() > 0.5 ? ['Trabalho'] : [], at: atDay(-i, '21:30') };
  }
  return out;
}

function seedEssentials() {
  const r = rng(3);
  const out = {};
  for (let i = 29; i >= 1; i--) {
    const k = dayKey(addDays(new Date(), -i));
    if (r() < 0.3) continue;
    out[k] = { cama: 'feito', banho: r() > 0.3 ? 'feito' : 'nao', comer: 'feito', agua: r() > 0.4 ? 'feito' : 'depois', ar: r() > 0.5 ? 'feito' : 'nao' };
  }
  return out;
}

function seedDoses() {
  const out = {};
  for (let i = 29; i >= 1; i--) {
    if (i % 9 === 4) continue; // um esquecimento de vez em quando
    out[dayKey(addDays(new Date(), -i))] = { 'sert@08:00': +new Date(atDay(-i, '08:10')), 'bup@08:00': +new Date(atDay(-i, '08:10')) };
  }
  return out;
}

function seedPebbles() {
  const r = rng(11);
  const out = {};
  for (let i = 24; i >= 1; i--) {
    if (r() < 0.35) continue;
    out[dayKey(addDays(new Date(), -i))] = { c: Math.floor(r() * 8), v: Math.floor(r() * 4), m: Math.floor(r() * 24) };
  }
  return out;
}

// Jornada de 12 semanas; a pessoa está na semana 6.
function seedEvents() {
  const out = [];
  const ev = (week, off, time, title, type, place, prep = '') => {
    const dayOff = (week - 6) * 7 + off;
    out.push({ id: uid(), week, title, type, place, prep, date: atDay(dayOff, time), done: dayOff < 0 });
  };
  for (let w = 1; w <= 5; w++) {
    ev(w, -6, '19:00', 'Psicóloga · Marina', 'terapia', 'Online');
    ev(w, -5, '20:00', 'Grupo Jogadores Anônimos', 'grupo', 'Salão da paróquia, centro');
    if (w === 1 || w === 4) ev(w, -2, '10:30', 'Psiquiatra · Dra. Helena', 'psiquiatra', 'Consultório, sala 302');
  }
  ev(6, -2, '19:00', 'Psicóloga · Marina', 'terapia', 'Online');
  ev(6, 1, '20:00', 'Grupo Jogadores Anônimos', 'grupo', 'Salão da paróquia, centro');
  ev(6, 3, '10:30', 'Psiquiatra · Dra. Helena', 'psiquiatra', 'Consultório, sala 302', 'Levar o resumo de 30 dias e a caixa dos remédios');
  ev(7, -2, '19:00', 'Psicóloga · Marina', 'terapia', 'Online', 'Levar o que anotei sobre o fim de semana');
  return out;
}

function seed() {
  return {
    version: 1,
    user: { name: 'Caio', cuidando: ['Ansiedade', 'Apostas'] },
    boiar: false,
    viewAs: 'me', // 'me' ou o id de alguém da rede: mostra o que essa pessoa recebe
    pebbles: seedPebbles(), // pedrinha do dia: { 'AAAA-MM-DD': { c, v, m } }
    otoPets: 0,
    quick: {}, // registro de 1 toque: { 'AAAA-MM-DD': [{ at, mar }] }
    checkins: seedCheckins(),
    essentials: seedEssentials(),
    lightGoals: [
      { id: uid(), t: 'Responder a mensagem da Ana' },
      { id: uid(), t: 'Arrumar a cama' },
    ],
    lightDone: {},
    meds: [
      { id: 'sert', name: 'Sertralina', dose: '50 mg', times: ['08:00'], how: 'Depois do café da manhã', stock: 14, perDose: 1, unit: 'comprimidos' },
      { id: 'bup', name: 'Bupropiona', dose: '150 mg', times: ['08:00'], how: 'Pela manhã, não tomar à noite', stock: 22, perDose: 1, unit: 'comprimidos' },
    ],
    doses: seedDoses(),
    sideEffects: { [dayKey(addDays(new Date(), -3))]: ['Boca seca'], [dayKey(addDays(new Date(), -9))]: ['Enjoo'] },
    journey: { weeks: 12, current: 6, label: 'Semana' },
    events: seedEvents(),
    sos: [],
    cravings: [
      { id: uid(), at: atDay(-2, '23:40'), intensity: 4, triggers: ['Fim de semana', 'Notificação de aposta'], helped: ['Avisei alguém', 'Meus motivos'], outcome: 'passou' },
      { id: uid(), at: atDay(-8, '22:10'), intensity: 3, triggers: ['Dinheiro', 'Tédio'], helped: ['Saí de onde estava'], outcome: 'diminuiu' },
      { id: uid(), at: atDay(-16, '01:20'), intensity: 5, triggers: ['Insônia', 'Sozinho'], helped: [], outcome: 'recaida', context: 'Não conseguia dormir e abri o app de novo.' },
    ],
    journal: [
      { id: uid(), at: atDay(-1, '22:05'), prompt: 'O que ajudou, mesmo que pouco?', text: 'Caminhar até a praça com a Luna. Vinte minutos e a cabeça desacelerou.', share: false },
      { id: uid(), at: atDay(-4, '23:10'), prompt: 'O que pesou hoje?', text: 'Fatura do cartão chegou. Deu aquela vontade de “recuperar”. Mandei mensagem pra Ana em vez disso.', share: false },
    ],
    reasons: [
      'Quero voltar a confiar em mim.',
      'Quitar o cartão até junho.',
      'Ver o jogo do Fortaleza com meu pai sem apostar nada.',
      'A Luna precisa de mim inteiro.',
    ],
    plan: {
      signs: ['Fico no celular até 3h da manhã', 'Paro de responder mensagens', 'Penso que “só uma aposta recupera tudo”'],
      calm: ['Banho morno demorado', 'Caminhar até a praça com a Luna', 'Playlist “maré baixa”'],
      phrases: ['Eu já atravessei noites piores que essa. (eu, num dia bom)', 'Me liga a qualquer hora, sério. (Ana)'],
      place: 'Casa da minha mãe, no Montese',
    },
    people: [
      {
        id: 'ana', name: 'Ana', rel: 'irmã', phone: '', role: 'responsavel',
        share: { humor: true, remedios: true, consultas: true, fissuras: false, checklist: false, escritos: false },
        alerts: 'semanal', active: true,
      },
      { id: 'pedro', name: 'Pedro', rel: 'amigo', phone: '', role: 'apoio', share: {}, alerts: 'pedidos', active: true },
    ],
    helpMsg: 'Não estou bem agora. Preciso de companhia, mas não consigo conversar muito. Pode ficar por perto?',
    helpTo: ['ana'],
    protections: { autoexclusao: true, bloqueio: false, pix: false, cartao: true },
    settings: { showCounter: false, discreet: false, bigText: false, calm: false, lock: null, vault: null },
  };
}

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return JSON.parse(raw);
  } catch { /* dados ilegíveis: recomeça */ }
  return seed();
}

export const S = load();

export function save() {
  try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { /* sem espaço */ }
}

export function wipe() {
  localStorage.removeItem(KEY);
  localStorage.removeItem('mare:vault');
  indexedDB.deleteDatabase('mare-audio');
  location.hash = '#hoje';
  location.reload();
}
