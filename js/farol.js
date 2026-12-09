// Farol: a área de ajuda imediata. Fissura, pedido de ajuda, respiração,
// ancoragem, plano de crise e recaída acolhida. Abre em tela cheia, em 1 toque.

import { S, save, uid } from './store.js';
import { oto } from './oto.js';
import { esc, ico, toast, bus, burstFrom } from './ui.js';
import * as C from './calc.js';

const root = document.getElementById('full-root');
const st = { screen: null, stack: [], craveStart: null, timers: [], showReasons: false, ground: 0, log: {}, rel: {}, lastFocus: null };

export const TRIGGERS = ['Dinheiro', 'Tédio', 'Sozinho', 'Briga', 'Insônia', 'Fim de semana', 'Notificação de aposta', 'Álcool', 'Ver alguém usando', 'Estresse no trabalho'];
const HELPED = ['Meus motivos', 'Respirar', 'Avisei alguém', 'Saí de onde estava', 'Água gelada', 'Música', 'Só esperei passar'];
const FEELINGS = ['Ansioso', 'Triste', 'Sozinho', 'Com raiva', 'Entediado', 'Cansado', 'Eufórico', 'Envergonhado'];
const NEXT = ['Avisar alguém antes', 'Bloquear o acesso', 'Não ficar sozinho à noite', 'Dormir melhor', 'Falar na terapia', 'Ter menos dinheiro à mão'];
const GROUND = [
  [5, 'coisas que você consegue ver', 'Olhe em volta devagar. Diga o nome delas, em voz alta ou por dentro.'],
  [4, 'coisas que você pode tocar', 'A roupa, a mesa, o chão sob os pés.'],
  [3, 'sons que você escuta', 'Os de perto e os de longe.'],
  [2, 'cheiros que você sente', 'Se não sentir nenhum, lembre de dois de que você gosta.'],
  [1, 'coisa boa sobre você hoje', 'Pode ser pequena. Você abriu o app para se cuidar, por exemplo.'],
];
const CRAVE_SECS = 15 * 60;

const later = (fn, ms) => st.timers.push(setTimeout(fn, ms));
const every = (fn, ms) => st.timers.push(setInterval(fn, ms));
function clearTimers() { st.timers.forEach((t) => { clearTimeout(t); clearInterval(t); }); st.timers = []; }

const helpPeople = () => S.people.filter((p) => p.active && S.helpTo.includes(p.id));
const names = (list) => (list.length > 1 ? `${list.slice(0, -1).map((p) => p.name).join(', ')} e ${list.at(-1).name}` : list[0]?.name || '');

const choice = (s, i, t, sub, cls = '') =>
  `<button class="${cls}" data-action="farolGo" data-s="${s}"><span class="ico">${ico(i)}</span><span>${t}<small>${sub}</small></span></button>`;

const emerg = () => `
  <div class="emerg">
    <a href="tel:188">CVV 188<small>24 h e gratuito. Também por chat em cvv.org.br</small></a>
    <a href="tel:192">SAMU 192<small>Se você corre perigo agora</small></a>
  </div>
  <p class="farol-note">Se pensar em tirar a própria vida, ligue 188 ou vá ao pronto-socorro mais próximo. Você não incomoda ninguém pedindo ajuda.</p>`;

const chips = (fn, f, list, sel = []) =>
  `<div class="chips">${list.map((v) => `<button class="chip" data-action="${fn}" data-f="${f}" data-v="${esc(v)}" aria-pressed="${sel.includes(v)}">${esc(v)}</button>`).join('')}</div>`;

const mmss = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
const remaining = () => Math.max(0, CRAVE_SECS - Math.floor((Date.now() - st.craveStart) / 1000));
const CIRC = 2 * Math.PI * 88;
// A onda da fissura: começa alta e vai baixando com o tempo.
function wavePath(amp, y = 34) {
  let d = `M0 ${y}`;
  for (let x = 0; x < 600; x += 50) d += ` q12.5 ${-amp} 25 0 t25 0`;
  return `${d} V80 H0 Z`;
}
const ampFor = (left) => 3 + 24 * (left / CRAVE_SECS);

function waLink(p, text) {
  let d = (p.phone || '').replace(/\D/g, '');
  if (d && !d.startsWith('55') && d.length <= 11) d = `55${d}`;
  return `https://wa.me/${d}?text=${encodeURIComponent(text)}`;
}

const SCREENS = {
  home: () => {
    const hp = helpPeople();
    return `
    <div class="farol-hero">${oto({ face: 'junto', size: 118 })}</div>
    <h1 tabindex="-1">Estou aqui com você.</h1>
    <p class="lead">Escolha o que você precisa agora. Não precisa explicar nada.</p>
    <div class="big-choice">
      ${choice('fissura', 'wave', 'Estou com vontade', 'Atravessar os próximos 15 minutos junto', 'amber')}
      ${choice('ajuda', 'msg', 'Pedir ajuda sem falar', hp.length ? `Mensagem pronta para ${esc(names(hp))}` : 'Mensagem pronta, você escolhe para quem')}
      ${choice('respirar', 'wind', 'Respirar comigo', 'Um minuto, no seu ritmo')}
      ${choice('ancorar', 'anchor', 'Voltar para o agora', '5 coisas que você vê, 4 que toca…')}
      ${choice('plano', 'map', 'Abrir meu plano de crise', 'Feito por você, num dia bom')}
      ${choice('recaida', 'heart', 'Tive uma recaída', 'Sem julgamento. Vamos entender juntos.')}
    </div>
    ${emerg()}`;
  },

  fissura: () => {
    const left = remaining();
    return `
    <h1 tabindex="-1">Vontade é onda: sobe, chega no pico e desce.</h1>
    <p class="lead">Ela costuma perder força em 15 a 30 minutos. Vamos atravessar os primeiros 15 juntos.</p>
    <svg class="timer" viewBox="0 0 200 200" role="timer" aria-label="Tempo para a onda baixar">
      <circle class="bg" cx="100" cy="100" r="88"/>
      <circle class="fg" id="tfg" cx="100" cy="100" r="88" stroke-dasharray="${CIRC.toFixed(1)}" stroke-dashoffset="${(CIRC * (1 - left / CRAVE_SECS)).toFixed(1)}"/>
      <text id="ttx" x="100" y="108" text-anchor="middle" font-size="40">${mmss(left)}</text>
      <text id="tsub" x="100" y="134" text-anchor="middle" font-size="13" opacity=".8">${left ? 'para a onda baixar' : 'a onda passou do pico'}</text>
    </svg>
    <div class="crave-sea" aria-hidden="true">
      <div class="crave-oto">${oto({ face: 'junto', size: 70, water: false })}</div>
      <svg viewBox="0 0 300 80" preserveAspectRatio="none"><path id="cwave1" class="cw cw1" d="${wavePath(ampFor(left))}"/><path id="cwave2" class="cw cw2" d="${wavePath(ampFor(left) * 0.7, 44)}"/></svg>
    </div>
    <div class="big-choice">
      <button data-action="farolReasons" aria-expanded="${st.showReasons}"><span class="ico">${ico('heart')}</span><span>Ler meus motivos<small>Escritos por você, num dia bom</small></span></button>
    </div>
    ${st.showReasons ? `<div class="reasons">${S.reasons.map((r) => `<p>“${esc(r)}”</p>`).join('') || '<p>Você ainda não escreveu seus motivos. Faça isso num dia bom, em Perfil.</p>'}</div>` : ''}
    <div class="big-choice" style="margin-top:10px">
      ${choice('ajuda', 'msg', 'Avisar alguém', 'Sem precisar explicar tudo')}
      ${choice('respirar', 'wind', 'Respirar comigo', 'Acalma o corpo, e a vontade junto')}
    </div>
    <div class="ideas">
      <h3 class="h3">Enquanto isso, só uma coisa:</h3>
      <ul>
        <li>Mude de cômodo ou saia de onde está.</li>
        <li>Beba um copo de água gelada, devagar.</li>
        <li>Deixe o celular longe da mão por 5 minutos.</li>
        <li>Mande mensagem para alguém sobre qualquer assunto.</li>
      </ul>
    </div>
    <div class="btn-col">
      <button class="btn farol full" data-action="farolGo" data-s="cravelog">A vontade passou ou diminuiu</button>
      <button class="btn ghost-dark full" data-action="farolGo" data-s="recaida">Acabei cedendo</button>
    </div>`;
  },

  cravelog: () => {
    const l = st.log;
    return `
    <h1 tabindex="-1">Como foi?</h1>
    <p class="lead">Registrar ajuda a perceber o que funciona para você. Tudo é opcional.</p>
    <div class="card">
      <div class="q"><span class="q-t">Quão forte foi a vontade?</span>
        <div class="scale">${[1, 2, 3, 4, 5].map((n) => `<button data-action="logSet" data-f="intensity" data-n="${n}" aria-pressed="${l.intensity === n}">${n}</button>`).join('')}</div>
        <div class="scale-ends"><span>Fraca</span><span>Muito forte</span></div></div>
      <div class="q"><span class="q-t">O que puxou?</span>${chips('logChip', 'triggers', TRIGGERS, l.triggers)}</div>
      <div class="q"><span class="q-t">O que ajudou?</span>${chips('logChip', 'helped', HELPED, l.helped)}</div>
      <div class="q" style="margin:0"><span class="q-t">E agora?</span>
        <div class="chips">
          <button class="chip" data-action="logSet" data-f="outcome" data-v="passou" aria-pressed="${l.outcome === 'passou'}">Passou</button>
          <button class="chip" data-action="logSet" data-f="outcome" data-v="diminuiu" aria-pressed="${l.outcome === 'diminuiu'}">Diminuiu</button>
        </div></div>
    </div>
    <div class="btn-col"><button class="btn farol full" data-action="logSave">Guardar</button></div>`;
  },

  vitoria: () => {
    const m = C.monthCravings();
    return `
    <div class="farol-hero vit">${oto({ face: 'orgulhoso', size: 140, hi: true })}</div>
    <h1 tabindex="-1">Você atravessou essa onda.</h1>
    <p class="lead">Neste mês, foram ${m.crossed} ${m.crossed === 1 ? 'vontade atravessada' : 'vontades atravessadas'}. Cada uma conta, e nenhuma é apagada.</p>
    <div class="btn-col"><button class="btn light full" data-action="farolClose">Voltar para o dia</button></div>`;
  },

  recaida: () => {
    const r = st.rel;
    return `
    <div class="farol-hero">${oto({ face: 'junto', size: 112 })}</div>
    <h1 tabindex="-1">Que bom que você contou.</h1>
    <p class="lead">Recaída faz parte do processo de muita gente. Ela não apaga os dias que você já atravessou.</p>
    <div class="card">
      <p class="hint" style="margin:0 0 14px">Se quiser, responda o que der. Serve para aprender, não para julgar.</p>
      <div class="q"><span class="q-t">O que veio antes?</span>${chips('relChip', 'triggers', TRIGGERS, r.triggers)}</div>
      <div class="q"><span class="q-t">Como você estava se sentindo?</span>${chips('relChip', 'feelings', FEELINGS, r.feelings)}</div>
      <label class="field">Quer contar mais? <small>Opcional. Fica só com você, a não ser que escolha compartilhar.</small>
        <textarea id="relctx" rows="3" placeholder="Onde estava, com quem, o que aconteceu…">${esc(r.context || '')}</textarea></label>
      <div class="q" style="margin:0"><span class="q-t">O que pode ajudar da próxima vez?</span>${chips('relChip', 'next', NEXT, r.next)}</div>
    </div>
    <div class="btn-col">
      <button class="btn farol full" data-action="relSave">Guardar e seguir</button>
      <button class="btn ghost-dark full" data-action="farolGo" data-s="ajuda">Prefiro falar com alguém agora</button>
    </div>`;
  },

  recaidafim: () => {
    const m = C.month();
    const next = st.rel.saved?.next || [];
    return `
    <div class="farol-hero">${oto({ face: 'junto', size: 112 })}</div>
    <h1 tabindex="-1">Isso não apaga o seu caminho.</h1>
    <p class="lead">Neste mês você se cuidou em ${m.cared} ${m.cared === 1 ? 'dia' : 'dias'}. Eles continuam valendo. Hoje ainda dá para ser gentil com você.</p>
    ${next.length ? `<div class="reasons"><p>Para a próxima vez, você anotou: ${esc(next.join(', ').toLowerCase())}.</p></div>` : ''}
    <div class="big-choice">
      ${choice('ajuda', 'msg', 'Contar para alguém', 'Mensagem pronta, sem precisar explicar')}
      ${choice('plano', 'map', 'Abrir meu plano', 'O que te acalma e quem chamar')}
    </div>
    <div class="btn-col"><button class="btn light full" data-action="farolClose">Voltar para o dia</button></div>`;
  },

  ajuda: () => {
    const hp = helpPeople();
    return `
    <h1 tabindex="-1">Pedir ajuda sem precisar falar.</h1>
    <p class="lead">A mensagem já está pronta. É só escolher como enviar.</p>
    <div class="card quote-card"><p class="quote">“${esc(S.helpMsg)}”</p>
      <p class="hint" style="margin:8px 0 0">Edite o texto e quem recebe em Perfil.</p></div>
    <div class="big-choice" style="margin-top:12px">
      ${hp.map((p) => `<a href="${waLink(p, S.helpMsg)}" target="_blank" rel="noopener" data-action="sosSent" data-p="${p.id}" data-keep><span class="ico">${ico('msg')}</span><span>WhatsApp para ${esc(p.name)}<small>${p.phone ? esc(p.rel) : 'Você escolhe o contato no WhatsApp'}</small></span></a>`).join('')}
      <button data-action="sosShare"><span class="ico">${ico('share')}</span><span>Enviar por outro app<small>SMS, Telegram, o que preferir</small></span></button>
    </div>
    ${emerg()}`;
  },

  respirar: () => `
    <h1 tabindex="-1">Respira comigo.</h1>
    <p class="lead">Inspire pelo nariz, segure um pouco, solte devagar. Seis vezes, no ritmo da luz.</p>
    <div class="breath"><div class="breath-ring" id="bring"></div>${oto({ face: 'tranquilo', size: 108, water: false, label: 'Oto respirando junto' })}</div>
    <p class="breath-word" id="bword" aria-live="polite">Prepare-se</p>
    <p class="hint-dark" id="bcount">6 respirações</p>
    <div id="bdone" hidden>
      <p class="q-t" style="text-align:center;margin-top:8px">Como está o mar agora?</p>
      <div class="sea dark-sea" id="bsea"></div>
      <div class="btn-col"><button class="btn light full" data-action="farolGo" data-s="respirar">Mais uma rodada</button></div>
    </div>`,

  ancorar: () => {
    const [n, t, h] = GROUND[st.ground];
    const last = st.ground === GROUND.length - 1;
    return `
    <h1 tabindex="-1">Voltar para o agora.</h1>
    <p class="lead">Quando a cabeça dispara, o corpo ajuda a voltar. Sem pressa.</p>
    <div class="ground">
      <span class="ground-step">${n}</span>
      <p class="ground-t">${t}</p>
      <p class="hint-dark">${h}</p>
    </div>
    <div class="dots" aria-label="Passo ${st.ground + 1} de 5">${GROUND.map((_, i) => `<span class="${i <= st.ground ? 'on' : ''}"></span>`).join('')}</div>
    <div class="btn-col"><button class="btn farol full" data-action="groundNext">${last ? 'Terminei' : 'Próximo'}</button></div>`;
  },

  plano: () => {
    const p = S.plan;
    const list = (arr) => (arr.length ? `<ul class="plan-list">${arr.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : '<p class="hint">Ainda vazio.</p>');
    const tels = S.people.filter((x) => x.active && x.phone);
    return `
    <h1 tabindex="-1">Seu plano, feito num dia bom.</h1>
    <p class="lead">Um passo de cada vez. Você já desenhou o caminho.</p>
    <div class="plan">
      <div class="card"><h3 class="h3">1. Sinais de que não estou bem</h3>${list(p.signs)}</div>
      <div class="card"><h3 class="h3">2. O que me acalma</h3>${list(p.calm)}</div>
      <div class="card sand"><h3 class="h3">3. Frases para mim</h3>${p.phrases.map((x) => `<p class="quote">“${esc(x)}”</p>`).join('') || '<p class="hint">Ainda vazio.</p>'}</div>
      <div class="card"><h3 class="h3">4. Um lugar seguro</h3><p style="margin:0">${esc(p.place || 'Ainda não definido.')}</p></div>
      <div class="card"><h3 class="h3">5. Quem chamar</h3>
        ${tels.map((x) => `<a class="btn ghost full" style="margin-bottom:8px" href="tel:${esc(x.phone)}">${ico('phone', 'i i-sm')} Ligar para ${esc(x.name)}</a>`).join('')}
        <button class="btn full" data-action="farolGo" data-s="ajuda">${ico('msg', 'i i-sm')} Pedir ajuda sem falar</button>
        <a class="btn ghost full" style="margin-top:8px" href="tel:188">${ico('phone', 'i i-sm')} CVV 188</a></div>
      <div class="card sand"><h3 class="h3">Meus motivos</h3>${list(S.reasons)}</div>
    </div>
    <div class="btn-col"><button class="btn light full" data-action="editPlan">Editar meu plano</button></div>`;
  },
};

const AFTER = {
  vitoria() {
    const hero = root.querySelector('.farol-hero');
    later(() => burstFrom(hero, 'sparkle', 16), 250);
    later(() => burstFrom(hero, 'bubbles', 12), 700);
  },
  recaidafim() { later(() => burstFrom(root.querySelector('.farol-hero'), 'hearts', 6), 300); },
  fissura() {
    every(() => {
      const left = remaining();
      const fg = root.querySelector('#tfg'); const tx = root.querySelector('#ttx');
      if (!fg) return;
      fg.setAttribute('stroke-dashoffset', (CIRC * (1 - left / CRAVE_SECS)).toFixed(1));
      tx.textContent = mmss(left);
      root.querySelector('#cwave1')?.setAttribute('d', wavePath(ampFor(left)));
      root.querySelector('#cwave2')?.setAttribute('d', wavePath(ampFor(left) * 0.7, 44));
      if (!left) { root.querySelector('#tsub').textContent = 'a onda passou do pico'; clearTimers(); }
    }, 1000);
  },
  respirar() {
    const ring = root.querySelector('#bring'); const w = root.querySelector('#bword'); const c = root.querySelector('#bcount');
    const br = root.querySelector('.breath');
    const set = (s, t) => { br.style.setProperty('--t', t); br.style.setProperty('--s', s); };
    let r = 0;
    const step = () => {
      if (++r > 6) {
        w.textContent = 'Pronto.'; c.textContent = 'Você ficou aqui por um minuto inteiro.';
        burstFrom(br, 'bubbles', 14);
        const box = root.querySelector('#bdone'); box.hidden = false;
        root.querySelector('#bsea').innerHTML = bus.seaButtons();
        return;
      }
      c.textContent = `${r} de 6`;
      set('1.75', '4s'); w.textContent = 'Inspire';
      later(() => {
        w.textContent = 'Segure';
        later(() => { set('1', '6s'); w.textContent = 'Solte devagar'; later(step, 6000); }, 2000);
      }, 4000);
    };
    later(step, 1200);
  },
};

function draw(screen, keepScroll = false) {
  const prevScroll = keepScroll ? root.querySelector('.fs')?.scrollTop || 0 : 0;
  clearTimers();
  st.screen = screen;
  const isHome = screen === 'home';
  root.innerHTML = `
  <div class="fs" role="dialog" aria-modal="true" aria-label="Farol, ajuda agora">
    <div class="full-in">
      <div class="full-bar">
        ${isHome ? `<span class="full-brand">${ico('farol', 'i i-sm')} Farol</span>` : `<button class="top-back" data-action="farolBack">${ico('left')} Voltar</button>`}
        <button class="icon-btn on-dark" data-action="farolClose" aria-label="Fechar o Farol">${ico('x')}</button>
      </div>
      ${SCREENS[screen]()}
    </div>
  </div>`;
  const full = root.querySelector('.fs');
  full.scrollTop = prevScroll;
  AFTER[screen]?.();
  if (!keepScroll) root.querySelector('h1')?.focus({ preventScroll: true });
}

export function openFarol(screen = 'home') {
  if (!root.firstChild) st.lastFocus = document.activeElement;
  st.stack = [];
  document.body.style.overflow = 'hidden';
  if (screen === 'fissura') startCrave();
  draw(screen);
}

function startCrave() {
  if (!st.craveStart || Date.now() - st.craveStart > 3600e3) st.craveStart = Date.now();
}

export function closeFarol() {
  if (!root.firstChild) return false;
  clearTimers();
  root.innerHTML = '';
  document.body.style.overflow = '';
  bus.render();
  st.lastFocus?.focus?.();
  return true;
}

export const isFarolOpen = () => !!root.firstChild;

function go(s) {
  if (s === 'fissura') startCrave();
  if (s === 'ancorar') st.ground = 0;
  if (s === 'cravelog') st.log = { triggers: [], helped: [] };
  if (s === 'recaida' && !st.rel.triggers) st.rel = { triggers: [], feelings: [], next: [] };
  if (st.screen && st.screen !== s) st.stack.push(st.screen);
  draw(s);
}

function toggleIn(obj, f, v) {
  obj[f] = obj[f] || [];
  obj[f] = obj[f].includes(v) ? obj[f].filter((x) => x !== v) : [...obj[f], v];
}

root.addEventListener('input', (e) => { if (e.target.id === 'relctx') st.rel.context = e.target.value; });

export const farolActions = {
  farol: (d) => openFarol(d.s || 'home'),
  farolGo: (d) => go(d.s),
  farolBack: () => draw(st.stack.pop() || 'home'),
  farolClose: () => closeFarol(),
  farolReasons: () => { st.showReasons = !st.showReasons; draw('fissura', true); },
  logSet: (d) => { st.log[d.f] = d.n ? Number(d.n) : d.v; draw('cravelog', true); },
  logChip: (d) => { toggleIn(st.log, d.f, d.v); draw('cravelog', true); },
  logSave: () => {
    const l = st.log;
    S.cravings.unshift({ id: uid(), at: new Date().toISOString(), intensity: l.intensity || null, triggers: l.triggers || [], helped: l.helped || [], outcome: l.outcome || 'passou' });
    st.craveStart = null; st.log = {};
    save(); bus.render();
    st.stack = [];
    draw('vitoria');
  },
  relChip: (d) => { toggleIn(st.rel, d.f, d.v); draw('recaida', true); },
  relSave: () => {
    const r = st.rel;
    S.cravings.unshift({ id: uid(), at: new Date().toISOString(), intensity: null, triggers: r.triggers || [], feelings: r.feelings || [], next: r.next || [], helped: [], outcome: 'recaida', context: (r.context || '').trim() });
    st.craveStart = null;
    st.rel = { saved: { next: r.next || [] } };
    save(); bus.render();
    st.stack = [];
    draw('recaidafim');
  },
  groundNext: () => {
    if (st.ground < GROUND.length - 1) { st.ground++; draw('ancorar', true); return; }
    st.ground = 0;
    draw(st.stack.pop() || 'home');
    toast('Você está aqui, agora. Isso já é muito.');
  },
  sosSent: (d) => {
    S.sos.push({ at: new Date().toISOString(), to: d.p });
    save();
    later(() => toast('Você fez a parte mais difícil: pediu.'), 1200);
  },
  sosShare: async () => {
    S.sos.push({ at: new Date().toISOString(), to: 'share' }); save();
    try {
      if (navigator.share) { await navigator.share({ text: S.helpMsg }); return; }
      await navigator.clipboard.writeText(S.helpMsg);
      toast('Mensagem copiada. É só colar onde quiser.');
    } catch { /* a pessoa cancelou o compartilhamento */ }
  },
};
