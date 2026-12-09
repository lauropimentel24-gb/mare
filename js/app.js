// Maré: app principal. Telas, folhas, ações e bloqueio.

import { S, save, wipe, dayKey, addDays, hhmm, pad, uid } from './store.js';
import { oto, otoBoiando, otoHead, pedra, PEBBLE_COLORS } from './oto.js';
import { markOnda, wordmark } from './logo.js';
import { makePin, unlock, readVault, writeVault, putAudio, getAudio } from './vault.js';
import { esc, ico, toast, bus, fmt, seaIcon, SEA, WD3, WD_FULL, MON, MONTHS, VALIDA, burst, burstFrom, motionOk } from './ui.js';
import * as C from './calc.js';
import { openFarol, closeFarol, isFarolOpen, farolActions } from './farol.js';

const view = document.getElementById('view');
const sheetRoot = document.getElementById('sheet-root');
const ui = { tab: 'checkin', day: dayKey(), prompt: 'O que pesou hoje?', draft: '', jshare: false, vaultKey: null, vaultItems: [], vdraft: '', range: 14, rec: null, just: null, frase: null };

const ESS = [['cama', 'Levantar da cama'], ['banho', 'Tomar banho'], ['comer', 'Comer alguma coisa'], ['agua', 'Beber água'], ['ar', 'Tomar um ar ou um pouco de sol']];
const ESS_MSG = { cama: 'Levantar já conta. De verdade.', banho: 'Banho tomado. Isso é cuidado.', comer: 'Comer é cuidar do corpo que te carrega.', agua: 'Água no corpo. Boa.', ar: 'Um pouco de ar muda o dia.' };
const PESOU = ['Trabalho', 'Dinheiro', 'Família', 'Solidão', 'Sono ruim', 'Saúde', 'Redes sociais', 'Nada específico'];
const PROMPTS = ['O que pesou hoje?', 'O que ajudou, mesmo que pouco?', 'Qual foi o gatilho?', 'Escrever livre'];
const SIDE = ['Boca seca', 'Enjoo', 'Sonolência', 'Insônia', 'Dor de cabeça', 'Tontura', 'Agitação', 'Mudança no apetite'];
const CUIDANDO = ['Ansiedade', 'Depressão', 'Apostas', 'Álcool', 'Outras substâncias'];
const CATS = [
  ['humor', 'Como está o mar', 'Média do humor da semana, sem detalhes'],
  ['remedios', 'Remédios', 'Se tomou ou não, sem nomes'],
  ['consultas', 'Consultas e grupos', 'Datas e se você foi'],
  ['fissuras', 'Vontades', 'Quantas vezes e se passou. Nunca o que você escreveu'],
  ['checklist', 'O básico do dia', 'Cama, banho, comida'],
  ['escritos', 'Escritos marcados', 'Só os que você marcar para compartilhar'],
];
const PROT = [
  ['autoexclusao', 'Autoexclusão nas casas de aposta', 'Toda casa de aposta autorizada no Brasil precisa oferecer autoexclusão. Peça em todas em que tem conta.'],
  ['bloqueio', 'Bloqueio de sites e apps de aposta', 'Filtro no celular ou no roteador. Alguém da sua rede pode ajudar a configurar.'],
  ['pix', 'Limite de PIX à noite', 'No app do banco. Um limite noturno baixo dá tempo para a vontade passar.'],
  ['cartao', 'Cartão sem apostas', 'Muitos bancos deixam bloquear compras em sites de aposta.'],
];
const EV_TYPES = [['terapia', 'Terapia'], ['psiquiatra', 'Psiquiatra'], ['grupo', 'Grupo de apoio'], ['caps', 'CAPS'], ['exame', 'Exame'], ['outro', 'Outro']];
const TITLES = { inicio: 'Início', diario: 'Diário', jornada: 'Jornada', remedios: 'Remédios', perfil: 'Perfil' };

const now = () => new Date();
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const longDate = (d = now()) => `${cap(WD_FULL[d.getDay()])}, ${d.getDate()} de ${MONTHS[d.getMonth()]}`;
const addiction = () => S.user.cuidando.filter((c) => ['Apostas', 'Álcool', 'Outras substâncias'].includes(c));
function vontadeLabel() {
  const a = addiction();
  if (a.length === 1 && a[0] === 'Apostas') return 'Vontade de apostar';
  if (a.length === 1 && a[0] === 'Álcool') return 'Vontade de beber';
  return 'Vontade de apostar ou usar';
}
const person = (id) => S.people.find((p) => p.id === id);

/* ---------------- pedaços reutilizados ---------------- */

const greet = () => { const h = now().getHours(); return h < 5 ? 'Boa noite' : h < 12 ? 'Bom dia' : h < 18 ? 'Boa tarde' : 'Boa noite'; };
const isNight = () => { const h = now().getHours(); return h >= 23 || h < 5; };

const skyDeco = () => `
  <div class="sky-deco" aria-hidden="true">
    <svg class="cloud c1" viewBox="0 0 64 28"><path d="M14 26a10 10 0 0 1 2-19.8A14 14 0 0 1 43 6a10 10 0 0 1 9 20z" fill="#fff"/></svg>
    <svg class="cloud c2" viewBox="0 0 64 28"><path d="M14 26a10 10 0 0 1 2-19.8A14 14 0 0 1 43 6a10 10 0 0 1 9 20z" fill="#fff"/></svg>
    ${[12, 30, 52, 70, 86].map((l, i) => `<span class="bub" style="--l:${l}%;--d:${5 + (i % 3) * 1.6}s;--w:${6 + (i % 3) * 3}px;--de:${i * 1.1}s"></span>`).join('')}
  </div>`;

function top({ title, sub = '', oto: o = null, extra = '', date = false, actions = '' }) {
  return `
  <header class="top">
    ${skyDeco()}
    <div class="top-row">
      <a class="who" href="#perfil" aria-label="Seu perfil"><span class="avatar">${esc(S.user.name[0])}</span><span><small>${greet()},</small><b>${esc(S.user.name)}</b></span></a>
      <button class="help-btn" data-action="farol"><span class="help-glow" aria-hidden="true"></span>${ico('farol', 'i i-sm')} Ajuda agora</button>
    </div>
    ${date ? `<p class="top-date">${longDate()}</p>` : '<div style="height:18px"></div>'}
    <h1 class="top-title">${title}</h1>
    ${sub ? `<p class="top-sub">${sub}</p>` : ''}
    ${actions ? `<div class="top-actions">${actions}</div>` : ''}
    ${extra}
    ${o ? `<p class="talk" role="status" aria-live="polite"></p>
    <button class="top-oto oto-live" data-action="otoTap" data-size="${o.size}" data-face="${o.face}" aria-label="Oto, a lontra. Toque para ele reagir, segure para fazer carinho">${oto({ face: o.face, size: o.size, hi: o.hi })}</button>` : ''}
  </header>`;
}

function seaButtons(selected, action = 'quick') {
  return [1, 2, 3, 4, 5].map((n) => `<button data-action="${action}" data-n="${n}" aria-pressed="${selected === n}">${seaIcon(n)}<span>${SEA[n].name}</span></button>`).join('');
}
bus.seaButtons = () => seaButtons(S.checkins[dayKey()]?.humor);

function doseRow(d, discreetOk = true) {
  const name = discreetOk && S.settings.discreet ? 'Lembrete' : `${d.med.name} ${d.med.dose}`;
  const sub = d.taken
    ? `<small class="taken">Tomado às ${hhmm(new Date(d.taken))}</small>`
    : C.isPast(d.time) ? '<small>Ainda não marcado</small>' : `<small>${esc(d.med.how || '')}</small>`;
  return `
  <div class="rem${d.taken ? ' done' : ''}${ui.just === d.key ? ' just' : ''}">
    <span class="rem-time">${d.time}</span>
    <div><b>${esc(name)}</b>${sub}</div>
    <button class="check" data-action="dose" data-key="${d.key}" aria-pressed="${!!d.taken}" aria-label="${d.taken ? 'Já tomado' : 'Marcar como tomado'}: ${esc(name)}">${ico('check')}</button>
  </div>`;
}

function eventRem(e) {
  const d = new Date(e.date);
  const when = dayKey(d) === dayKey() ? 'Hoje' : 'Amanhã';
  return `
  <div class="rem ev">
    <span class="rem-time">${hhmm(d)}</span>
    <div><b>${esc(e.title)}</b><small>${when} · ${esc(e.place || '')}</small></div>
    <a class="icon-btn" href="#jornada" aria-label="Ver ${esc(e.title)} na jornada">${ico('right')}</a>
  </div>`;
}

function triRow(label, group, id, val) {
  const opts = [['feito', 'Feito'], ['depois', 'Mais tarde'], ['nao', 'Não deu hoje']];
  return `
  <div class="ess">
    <span class="ess-l">${esc(label)}</span>
    <div class="tri" role="group" aria-label="${esc(label)}">${opts.map(([v, t]) => `<button data-action="tri" data-g="${group}" data-id="${id}" data-v="${v}" aria-pressed="${val === v}"${ui.just === `${group}:${id}` && val === v ? ' class="just"' : ''}>${t}</button>`).join('')}</div>
  </div>`;
}

function scaleQ(label, f, lo, hi, val, action = 'ck') {
  return `
  <div class="q"><span class="q-t">${label}</span>
    <div class="scale" role="group" aria-label="${esc(label)}">${[1, 2, 3, 4, 5].map((n) => `<button data-action="${action}" data-f="${f}" data-n="${n}" aria-pressed="${val === n}">${n}</button>`).join('')}</div>
    <div class="scale-ends"><span>${lo}</span><span>${hi}</span></div>
  </div>`;
}

function eventRow(e) {
  const d = new Date(e.date);
  const past = d < now();
  return `
  <div class="ev${e.done ? ' done' : ''}">
    <div class="ev-date"><b>${d.getDate()}</b><small>${MON[d.getMonth()]}</small></div>
    <div><span class="t">${esc(e.title)}</span><span class="s">${WD3[d.getDay()]} · ${hhmm(d)}${e.place ? ` · ${esc(e.place)}` : ''}</span>${e.prep && !e.done ? `<span class="prep">${esc(e.prep)}</span>` : ''}</div>
    ${past
    ? `<button class="check" data-action="evDone" data-id="${e.id}" aria-pressed="${e.done}" aria-label="${e.done ? 'Fui' : 'Marcar que fui'}: ${esc(e.title)}">${ico('check')}</button>`
    : `<button class="icon-btn" data-action="evEdit" data-id="${e.id}" aria-label="Editar ${esc(e.title)}">${ico('edit')}</button>`}
  </div>`;
}

const switchRow = (title, sub, attrs, on) => `
  <label class="row">
    <div><b>${title}</b>${sub ? `<br><small>${sub}</small>` : ''}</div>
    <span class="switch"><input type="checkbox" ${attrs} ${on ? 'checked' : ''}><span></span></span>
  </label>`;

/* ---------------- pedrinha do dia ---------------- */

const PEBBLE_MSGS = [
  'Hoje, beba um copo de água devagar.', 'Abra a janela e respire três vezes.', 'Mande um “oi” pra alguém de quem você gosta.',
  'Você não precisa merecer descanso.', 'Arrume uma coisa pequena. Só uma.', 'Coloque uma música que você gostava antes.',
  'Lave o rosto com água fria.', 'Lembre de algo difícil que você já atravessou.', 'Coma alguma coisa com calma, sem tela.',
  'Dê uma volta no quarteirão, ou até a porta.', 'Escreva uma frase no diário. Uma só.', 'Hoje, seja um pouco mais gentil com você.',
  'Tome cinco minutos de sol.', 'Estique os braços pro alto, bem devagar.', 'Seu valor não depende da sua produtividade.',
  'Deixe o celular longe 10 minutos antes de dormir.', 'Pense em alguém que acredita em você.', 'Pedir ajuda é coragem, não fraqueza.',
  'Um dia de cada vez. Às vezes, uma hora de cada vez.', 'Tome seu remédio e marque aqui. Pronto.', 'Troque de roupa, mesmo sem sair.',
  'Diga “tô tentando” em voz alta. É verdade.', 'Faça algo devagar de propósito.', 'Tudo bem não estar bem hoje.',
];
const hashDay = (k) => [...k].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);

function pebbleCard() {
  const k = dayKey();
  const p = S.pebbles[k];
  const total = Object.keys(S.pebbles).length;
  if (!p) {
    const h = hashDay(k);
    return `
    <button class="pebble-card closed" data-action="pebbleOpen">
      <span class="pebble-wrap">${pedra(PEBBLE_COLORS[h % 8], 62, h % 4)}<i class="pebble-shine"></i></span>
      <span><small>Pedrinha do dia</small><b>O Oto achou uma pedrinha pra você</b><em>Toque para abrir</em></span>
    </button>`;
  }
  return `
  <div class="pebble-card open${ui.just === 'pebble' ? ' just' : ''}">
    <span class="pebble-wrap">${pedra(PEBBLE_COLORS[p.c], 62, p.v)}</span>
    <span><small>Pedrinha do dia</small><b>${esc(PEBBLE_MSGS[p.m % PEBBLE_MSGS.length])}</b>
    <a class="link" href="#perfil" data-action="goPebbles">Sua coleção: ${total} ${total === 1 ? 'pedrinha' : 'pedrinhas'}</a></span>
  </div>`;
}

function pebbleCollection() {
  const days = Object.keys(S.pebbles).sort();
  return `
  <div class="card pebbles-card" id="pedrinhas">
    <p style="margin:0 0 4px"><b>${days.length} ${days.length === 1 ? 'pedrinha guardada' : 'pedrinhas guardadas'}</b></p>
    <p class="hint" style="margin:0 0 12px">Lontras guardam suas pedras favoritas. Estas são as suas: uma por dia em que você abriu a pedrinha. Elas não somem.</p>
    <div class="pebble-grid">${days.map((k, i) => {
    const p = S.pebbles[k]; const d = C.parseKey(k);
    return `<button class="pebble-item" style="--i:${i}" data-action="pebbleShow" data-k="${k}" aria-label="Pedrinha de ${d.getDate()} de ${MON[d.getMonth()]}">${pedra(PEBBLE_COLORS[p.c], 40, p.v)}</button>`;
  }).join('')}</div>
  </div>`;
}

/* ---------------- o Oto reage ---------------- */

const OTO_LINES = [
  'Oi! Tô aqui.', 'Lontras dormem de mãos dadas pra não se perder. Você também não tá sozinho.',
  'Essa pedrinha é minha favorita.', 'Respira comigo? Só um pouquinho.', 'Fazer o mínimo hoje já é suficiente.',
  'Bebeu água hoje?', 'Você voltou. Isso já conta.', 'Tô boiando aqui do seu lado.', 'Devagar também chega.',
];
const MOOD_REACT = {
  1: { face: 'junto', anim: 'nod', fx: 'hearts', line: 'Tô aqui do seu lado. Quer só boiar hoje?' },
  2: { face: 'junto', anim: 'wiggle', fx: 'bubbles', line: 'Mar agitado cansa. Respira comigo um minuto?' },
  3: { face: 'tranquilo', anim: 'nod', fx: 'bubbles', line: 'Dia nublado também é dia. Um passo de cada vez.' },
  4: { face: 'contente', anim: 'jump', fx: 'bubbles', line: 'Que bom. Aproveita essa calmaria.' },
  5: { face: 'orgulhoso', anim: 'jump', fx: 'sparkle', line: 'Sol! Guarda esse dia na memória.' },
};
let talkT;

const liveOto = () => view.querySelector('.oto-live');
const inView = (el) => { if (!el) return false; const r = el.getBoundingClientRect(); return r.bottom > 40 && r.top < innerHeight - 80; };

/** Fala do Oto: balão perto dele se estiver na tela; senão, o toast com a cabecinha dele. */
function say(line) {
  const b = view.querySelector('.talk');
  if (b && inView(liveOto())) {
    b.textContent = line;
    b.classList.remove('show'); void b.offsetWidth; b.classList.add('show');
    clearTimeout(talkT);
    talkT = setTimeout(() => b.classList.remove('show'), 4200);
  } else toast(line);
}

function otoReact({ face, anim = 'jump', fx = 'bubbles', line, hi = false } = {}) {
  const host = liveOto();
  if (host) {
    if (face || hi) {
      host.innerHTML = oto({ face: face || host.dataset.face, size: Number(host.dataset.size), hi });
      if (face) host.dataset.face = face;
    }
    host.classList.remove('r-jump', 'r-wiggle', 'r-nod', 'r-spin');
    void host.offsetWidth;
    host.classList.add(`r-${anim}`);
    if (fx && inView(host)) burstFrom(host.querySelector('.oto-head') || host, fx, fx === 'hearts' ? 6 : 10);
  }
  if (line) say(line);
}

/* carinho: segurar o Oto solta coraçõezinhos */
let petTimer = null; let petLoop = null; let petted = false;
document.addEventListener('pointerdown', (e) => {
  const host = e.target.closest('.oto-live');
  if (!host) return;
  petted = false;
  petTimer = setTimeout(() => {
    petted = true;
    host.innerHTML = oto({ face: 'contente', size: Number(host.dataset.size) });
    host.classList.add('petting');
    petLoop = setInterval(() => burstFrom(host.querySelector('.oto-head'), 'hearts', 2), 260);
  }, 380);
});
const endPet = () => {
  clearTimeout(petTimer);
  if (!petLoop) return;
  clearInterval(petLoop); petLoop = null;
  const host = liveOto(); host?.classList.remove('petting');
  S.otoPets = (S.otoPets || 0) + 1; save();
  otoReact({ face: 'orgulhoso', anim: 'wiggle', fx: 'hearts', line: S.otoPets === 1 ? 'Que carinho bom. Obrigado.' : ['Hehe, faz cócegas.', 'Fiquei quentinho.', 'Também gosto de você.'][S.otoPets % 3] });
};
document.addEventListener('pointerup', endPet);
document.addEventListener('pointercancel', endPet);

/* ---------------- Início ---------------- */

function viewInicio() {
  const k = dayKey();
  const mood = S.checkins[k]?.humor;
  const face = !mood ? (isNight() ? 'dormindo' : 'tranquilo') : mood <= 2 ? 'junto' : mood === 3 ? 'tranquilo' : mood === 4 ? 'contente' : 'orgulhoso';
  const doses = C.dosesOn(k);
  const tomorrow = dayKey(addDays(now(), 1));
  const evs = S.events.filter((e) => !e.done && [k, tomorrow].includes(dayKey(new Date(e.date))) && new Date(e.date) > now())
    .sort((a, b) => new Date(a.date) - new Date(b.date));
  const ess = S.essentials[k] || {};
  const light = S.lightDone[k] || {};
  const m = C.month();
  const mc = C.monthCravings();
  const pat = C.patterns(30).out[0];
  const msg = VALIDA[new Date().getDate() % VALIDA.length];
  const relapse = C.lastRelapse();

  const title = !mood ? 'Como está o mar hoje?' : mood <= 2 ? 'Dia pesado. Estou por perto.' : mood === 3 ? 'Um dia de cada vez.' : 'Que bom te ver assim.';
  const sub = !mood ? (isNight() ? 'Tá tarde. Se o sono não vier, respirar ajuda.' : 'Sem pressa. Um toque já conta.') : mood <= 2 ? 'Só o mínimo hoje. Já é suficiente.' : 'Seus cuidados de hoje estão aqui embaixo.';

  return `
  ${top({ title, sub, date: true, oto: { face, size: 136, hi: ui.hi }, actions: `<button class="pill solid" data-action="boiarOn">${ico('wave', 'i i-sm')} Hoje tá difícil</button>` })}
  <div class="body">
    <section class="block">
      <p class="over">Registro de 1 toque</p>
      <div class="head"><h2 class="h">Como está o mar aí dentro?</h2></div>
      <div class="sea" role="group" aria-label="Como você está agora">${seaButtons(mood)}</div>
      <p class="hint">${mood ? `Anotado. <a class="link" href="#diario" data-action="goTab" data-t="checkin">Quer contar mais? Leva 30 segundos</a>` : 'Sem palavras: escolha o que parece mais perto de agora.'}</p>
    </section>

    <section class="block">
      <div class="card sand valida">${ico('quote')}<p>${msg}</p></div>
    </section>

    <section class="block">
      <div class="head"><div><p class="over">Hoje</p><h2 class="h">Seus lembretes</h2></div><a class="link" href="#remedios">Remédios</a></div>
      <div class="card">
        ${doses.length || evs.length ? doses.map((d) => doseRow(d)).join('') + evs.map(eventRem).join('') : '<p class="hint" style="margin:0">Nada marcado para hoje. Respira.</p>'}
      </div>
    </section>

    <section class="block">${pebbleCard()}</section>

    <section class="block">
      <div class="head"><div><p class="over">Pequenas vitórias</p><h2 class="h">O básico já conta</h2></div></div>
      <p class="hint" style="margin:-4px 0 12px">Em dia difícil, levantar da cama é uma conquista. Marque do seu jeito, sem cobrança.</p>
      <div class="card">
        ${ESS.map(([id, label]) => triRow(label, 'ess', id, ess[id])).join('')}
      </div>
      <h3 class="h3" style="margin-top:18px">Metas leves de hoje</h3>
      <div class="card">
        ${S.lightGoals.map((g) => triRow(g.t, 'light', g.id, light[g.id])).join('') || '<p class="hint" style="margin:0">Nenhuma meta. Tudo bem também.</p>'}
        <form class="inline-add" data-form="goal"><input type="text" name="t" maxlength="60" placeholder="Uma meta pequena, se quiser" aria-label="Nova meta leve"><button class="icon-btn" aria-label="Adicionar meta">${ico('plus')}</button></form>
      </div>
    </section>

    <section class="block">
      <div class="head"><div><p class="over">Este mês</p><h2 class="h">Você se cuidou em</h2></div></div>
      <div class="card">
        <p style="margin:0"><span class="big-num" data-count="${m.cared}">${m.cared}</span> <b>${m.cared === 1 ? 'dia' : 'dias'}</b></p>
        <div class="month" aria-hidden="true">${'<span style="visibility:hidden"></span>'.repeat(m.offset)}${m.days.map((x, i) => `<span class="${x.future ? 'future' : x.cared ? 'on' : ''}${x.today ? ' today' : ''}" style="--i:${i}"></span>`).join('')}</div>
        <p class="hint">Cada quadrado verde é um dia com algum cuidado. Dias sem registro não apagam nada.</p>
        ${addiction().length ? `<p class="hint" style="margin-top:8px"><b>${mc.crossed}</b> ${mc.crossed === 1 ? 'vontade atravessada' : 'vontades atravessadas'} este mês.</p>` : ''}
        ${S.settings.showCounter && relapse != null ? `<p class="counter">${relapse} ${relapse === 1 ? 'dia' : 'dias'} desde a última recaída. <small>O caminho antes dela continua contando.</small></p>` : ''}
      </div>
    </section>

    ${pat ? `
    <section class="block">
      <div class="card deep insight">
        <div><p class="over" style="color:#F4B740">Um padrão nos seus registros</p><p>${pat.text}</p></div>
        <button class="btn light sm" data-action="goTab" data-t="padroes" style="grid-column:1/-1;justify-self:start;margin-top:8px">Ver padrões</button>
      </div>
    </section>` : ''}

    <section class="block">
      <div class="head"><div><p class="over">Para agora</p><h2 class="h">Quando a cabeça pesar</h2></div></div>
      <div class="contents">
        <button class="content-card cc1" data-action="farol" data-s="respirar">${ico('wind')}<span><small>1 minuto</small><b>Respirar comigo</b></span></button>
        <button class="content-card cc2" data-action="farol" data-s="ancorar">${ico('anchor')}<span><small>Ansiedade</small><b>Voltar para o agora</b></span></button>
        <button class="content-card cc3" data-action="farol" data-s="fissura">${ico('wave')}<span><small>Fissura</small><b>Estou com vontade</b></span></button>
        <button class="content-card cc4" data-action="farol" data-s="plano">${ico('map')}<span><small>Feito por você</small><b>Meu plano de crise</b></span></button>
      </div>
    </section>

    <p class="note">${ico('shield', 'i i-sm')} O Maré apoia seu tratamento, mas não substitui psicólogo nem psiquiatra. Em risco, ligue <a href="tel:188">188 (CVV)</a> ou <a href="tel:192">192 (SAMU)</a>.</p>
  </div>`;
}

/* ---------------- modo Só boiar (Hoje tá difícil) ---------------- */

function viewBoiar() {
  const pending = C.dosesOn(dayKey()).filter((d) => !d.taken && C.isPast(d.time));
  const hp = S.people.filter((p) => p.active && S.helpTo.includes(p.id));
  return `
  <section class="boiar-screen">
    <div class="boiar-wrap">
      <button class="boiar-oto" data-action="boiarOtoTap" aria-label="Oto boiando. Toque para um carinho">${otoBoiando({ size: 250 })}</button>
      <h1 tabindex="-1">Hoje a gente só boia.</h1>
      <p>Não precisa resolver nada agora. Se quiser, escolha uma coisa só.</p>
    </div>
    <div class="big-choice">
      <button data-action="farol" data-s="respirar"><span class="ico">${ico('wind')}</span><span>Respirar comigo<small>Um minuto, no seu ritmo</small></span></button>
      <button data-action="farol" data-s="ajuda"><span class="ico">${ico('msg')}</span><span>Pedir companhia<small>${hp.length ? `Mensagem pronta para ${esc(hp[0].name)}` : 'Mensagem pronta, sem explicar'}</small></span></button>
      ${[...new Set(pending.map((d) => d.time))].map((t) => {
    const group = pending.filter((d) => d.time === t);
    const what = S.settings.discreet ? '' : group.map((d) => d.med.name).join(' e ');
    return `<button data-action="doseGroup" data-keys="${group.map((d) => d.key).join(',')}"><span class="ico">${ico('pill')}</span><span>Tomei ${group.length > 1 ? 'os remédios' : 'o remédio'} das ${t}<small>${what ? `${esc(what)}. ` : ''}Um toque, e fica anotado</small></span></button>`;
  }).join('')}
      <button data-action="frase"><span class="ico">${ico('quote')}</span><span>Ler uma frase minha<small>Escrita num dia bom</small></span></button>
    </div>
    <p class="boiar-msg" id="frase" aria-live="polite">${ui.frase ? `“${esc(ui.frase)}”` : ''}</p>
    <div class="btn-col">
      <button class="btn light full" data-action="boiarOff">Estou um pouco melhor</button>
      <button class="btn ghost-dark full" data-action="farol">Preciso de ajuda agora</button>
    </div>
  </section>`;
}

/* ---------------- Diário ---------------- */

function weekStrip() {
  const days = [];
  for (let i = 6; i >= 0; i--) days.push(addDays(now(), -i));
  return `<div class="week" role="group" aria-label="Escolher dia">${days.map((d) => {
    const k = dayKey(d); const h = S.checkins[k]?.humor;
    return `<button data-action="day" data-k="${k}" aria-pressed="${ui.day === k}" aria-label="${WD_FULL[d.getDay()]}, ${d.getDate()}${h ? `, ${SEA[h].name}` : ''}">${WD3[d.getDay()]}<b>${d.getDate()}</b><span class="dot" style="background:${h ? SEA[h].c : 'transparent'}"></span></button>`;
  }).join('')}</div>`;
}

function viewDiario() {
  const tabs = [['checkin', 'Check-in'], ['escrever', 'Escrever'], ['cofre', 'Cofre'], ['padroes', 'Padrões']];
  const body = { checkin: tabCheckin, escrever: tabEscrever, cofre: tabCofre, padroes: tabPadroes }[ui.tab]();
  return `
  ${top({ title: 'Diário', sub: 'Toque, escreva ou grave. Do jeito que der hoje.', extra: ui.tab === 'checkin' ? weekStrip() : '' })}
  <div class="body">
    <div class="seg" role="tablist">${tabs.map(([t, l]) => `<button role="tab" data-action="tab" data-t="${t}" aria-pressed="${ui.tab === t}" aria-selected="${ui.tab === t}">${l}</button>`).join('')}</div>
    ${body}
  </div>`;
}

function tabCheckin() {
  const k = ui.day;
  const c = S.checkins[k] || {};
  const isToday = k === dayKey();
  const d = C.parseKey(k);
  return `
  <section class="block">
    <div class="head"><div><p class="over">${isToday ? 'Hoje' : `${cap(WD_FULL[d.getDay()])}, ${d.getDate()}`}</p><h2 class="h">Check-in de 30 segundos</h2></div></div>
    <p class="hint" style="margin:-4px 0 16px">Tudo é opcional e salva sozinho. Pule o que não quiser responder.</p>
    <div class="q"><span class="q-t">Como está o mar?</span><div class="sea" role="group" aria-label="Humor">${seaButtons(c.humor, 'ckMood')}</div></div>
    ${scaleQ('Ansiedade', 'ansiedade', 'Tranquila', 'Muito alta', c.ansiedade)}
    ${scaleQ('Sono da última noite', 'sono', 'Péssimo', 'Muito bom', c.sono)}
    ${scaleQ('Energia', 'energia', 'Nenhuma', 'Bastante', c.energia)}
    ${addiction().length ? scaleQ(vontadeLabel(), 'vontade', 'Nenhuma', 'Muito forte', c.vontade) : ''}
    <div class="q"><span class="q-t">O que pesou?</span>
      <div class="chips">${PESOU.map((p) => `<button class="chip" data-action="ckChip" data-v="${p}" aria-pressed="${(c.pesou || []).includes(p)}">${p}</button>`).join('')}</div></div>
    ${c.vontade >= 4 && isToday ? `<div class="card deep" style="margin-bottom:16px"><p style="margin:0 0 10px"><b>A vontade está forte.</b> Quer atravessar os próximos 15 minutos junto?</p><button class="btn farol sm" data-action="farol" data-s="fissura">Abrir o Farol</button></div>` : ''}
    ${Object.keys(c).length ? `<p class="saved">${ico('check', 'i i-sm')} Salvo${c.at ? ` às ${hhmm(new Date(c.at))}` : ''}</p>` : ''}
  </section>`;
}

function tabEscrever() {
  const entries = [...S.journal].sort((a, b) => new Date(b.at) - new Date(a.at)).slice(0, 20);
  const recOn = !!ui.rec;
  return `
  <section class="block">
    <div class="chips" style="margin-bottom:12px">${PROMPTS.map((p) => `<button class="chip" data-action="prompt" data-v="${p}" aria-pressed="${ui.prompt === p}">${p}</button>`).join('')}</div>
    <label class="field"><span class="sr">${esc(ui.prompt)}</span>
      <textarea id="jtext" data-input="draft" placeholder="${ui.prompt === 'Escrever livre' ? 'Escreva o que vier…' : esc(ui.prompt)}">${esc(ui.draft)}</textarea></label>
    <label class="row" style="border:0;padding-top:0">
      <div><b>Pode entrar no resumo para consulta</b><br><small>Desligado, fica só com você.</small></div>
      <span class="switch"><input type="checkbox" data-ui="jshare" ${ui.jshare ? 'checked' : ''}><span></span></span>
    </label>
    <div class="btn-row">
      <button class="btn" data-action="saveJournal" style="flex:1">Guardar</button>
      <button class="btn ${recOn ? 'farol' : 'ghost'}" data-action="rec" aria-label="${recOn ? 'Parar gravação' : 'Gravar áudio'}">${recOn ? `<span class="rec-dot"></span> Parar` : `${ico('mic', 'i i-sm')} Áudio`}</button>
    </div>
    ${recOn ? '<p class="hint">Gravando. Pode falar do seu jeito, sem roteiro.</p>' : '<p class="hint">Sem energia para escrever? Grave um áudio. Fica só neste aparelho.</p>'}
  </section>
  <section class="block">
    <h3 class="h3">Seus escritos</h3>
    <div class="card">${entries.map((j) => {
    const d = new Date(j.at);
    return `<div class="entry"><small>${WD3[d.getDay()]}, ${d.getDate()} de ${MON[d.getMonth()]} · ${hhmm(d)} · ${esc(j.prompt || '')}</small>
      ${j.audio ? `<p><button class="btn ghost sm" data-action="play" data-id="${j.id}">${ico('play', 'i i-sm')} Ouvir áudio</button></p>` : `<p>${esc(j.text)}</p>`}
      <div class="entry-foot">${j.share ? '<span class="badge">No resumo</span>' : '<span class="badge sand">Só você</span>'}<button class="link" data-action="jdel" data-id="${j.id}">Apagar</button></div></div>`;
  }).join('') || '<p class="hint" style="margin:0">Nada escrito ainda.</p>'}</div>
  </section>`;
}

function tabCofre() {
  const note = `<p class="note">${ico('lock', 'i i-sm')} Nada do cofre vai para responsável, resumo ou relatório. Ele fica cifrado neste aparelho com o seu PIN. Se esquecer o PIN, não há como recuperar.</p>`;
  if (!S.settings.vault) {
    return `
    <section class="block">
      <div class="card sand vault-lock">${oto({ face: 'tranquilo', size: 110 })}
        <h3 class="h3" style="margin:0">Seu cofre</h3>
        <p class="hint" style="margin:0">Um espaço 100% seu, para escrever com honestidade total. Crie um PIN de 4 números para trancar.</p>
        <form data-form="pin" data-kind="vault" class="pin-form">
          <input type="password" name="p1" inputmode="numeric" pattern="[0-9]{4}" maxlength="4" placeholder="PIN" aria-label="Crie um PIN de 4 números" required>
          <input type="password" name="p2" inputmode="numeric" pattern="[0-9]{4}" maxlength="4" placeholder="Repita" aria-label="Repita o PIN" required>
          <button class="btn full">Criar cofre</button>
        </form>
      </div>
    </section>${note}`;
  }
  if (!ui.vaultKey) {
    return `
    <section class="block">
      <div class="card sand vault-lock">${ico('lock')}
        <h3 class="h3" style="margin:0">Cofre trancado</h3>
        <form data-form="vaultOpen" class="pin-form">
          <input type="password" name="pin" inputmode="numeric" pattern="[0-9]{4}" maxlength="4" placeholder="PIN" aria-label="PIN do cofre" required autocomplete="off">
          <button class="btn full">Abrir</button>
        </form>
      </div>
    </section>${note}`;
  }
  const items = [...ui.vaultItems].sort((a, b) => new Date(b.at) - new Date(a.at));
  return `
  <section class="block">
    <div class="head"><h2 class="h">Cofre aberto</h2><button class="link" data-action="vaultLock">${ico('lock', 'i i-sm')} Trancar</button></div>
    <label class="field"><span class="sr">Escrever no cofre</span><textarea id="vtext" data-input="vdraft" placeholder="Aqui pode tudo. Ninguém mais lê.">${esc(ui.vdraft)}</textarea></label>
    <button class="btn full" data-action="vaultSave">Guardar no cofre</button>
  </section>
  <section class="block"><div class="card">${items.map((v) => {
    const d = new Date(v.at);
    return `<div class="entry"><small>${d.getDate()} de ${MON[d.getMonth()]} · ${hhmm(d)}</small><p>${esc(v.text)}</p><div class="entry-foot"><span></span><button class="link" data-action="vaultDel" data-id="${v.id}">Apagar</button></div></div>`;
  }).join('') || '<p class="hint" style="margin:0">O cofre está vazio.</p>'}</div></section>
  ${note}`;
}

function tabPadroes() {
  const n = ui.range;
  const keys = C.lastDays(n);
  const p = C.patterns(Math.max(n, 14));
  const s = C.summary(n);
  const maxV = Math.max(...p.byWd, 1);
  const hiIdx = p.byWd.indexOf(Math.max(...p.byWd));
  return `
  <div class="seg" role="group" aria-label="Período">${[7, 14, 30].map((r) => `<button data-action="range" data-n="${r}" aria-pressed="${n === r}">${r} dias</button>`).join('')}</div>
  <section class="block">
    <h3 class="h3">O mar nos últimos ${n} dias</h3>
    <div class="strip" style="grid-template-columns:repeat(${n},1fr)">${keys.map((k) => { const h = S.checkins[k]?.humor; return `<span title="${k}" style="background:${h ? SEA[h].c : ''}"></span>`; }).join('')}</div>
    <div class="legend">${[1, 2, 3, 4, 5].map((i) => `<span><i style="background:${SEA[i].c}"></i>${SEA[i].name}</span>`).join('')}</div>
  </section>
  ${addiction().length ? `
  <section class="block">
    <div class="card">
      <h3 class="h3">${vontadeLabel()} por dia da semana</h3>
      <div class="bars">${p.byWd.map((v, i) => `<div><i class="${i === hiIdx && v ? 'hi' : ''}" style="height:${Math.max(4, (v / maxV) * 90)}%"></i>${WD3[i]}</div>`).join('')}</div>
    </div>
  </section>` : ''}
  <section class="block">
    <h3 class="h3">O que os registros mostram</h3>
    <div class="card">
      ${p.out.map((x) => `<p class="pat">${ico('chart', 'i i-sm')} ${x.text}</p>`).join('') || '<p class="hint" style="margin:0">Ainda não há registros suficientes para ver padrões. Tudo bem: eles aparecem com o tempo.</p>'}
      ${s.topTrig.length ? `<p class="pat">${ico('wave', 'i i-sm')} O que mais pesou: ${esc(s.topTrig.join(', ').toLowerCase())}.</p>` : ''}
    </div>
  </section>
  <section class="block">
    <div class="card sand">
      <h3 class="h3">Resumo para consulta</h3>
      <p class="hint" style="margin:0 0 12px">Leve para o psicólogo ou psiquiatra uma visão clara dos últimos dias. O cofre nunca entra.</p>
      <button class="btn" data-action="summary">${ico('book', 'i i-sm')} Gerar resumo</button>
    </div>
  </section>`;
}

/* ---------------- Jornada ---------------- */

function stoneBlob(x, y) {
  return `M${x - 26} ${y + 2}C${x - 26} ${y - 16} ${x - 10} ${y - 22} ${x + 4} ${y - 21}C${x + 20} ${y - 20} ${x + 28} ${y - 10} ${x + 27} ${y + 3}C${x + 26} ${y + 16} ${x + 12} ${y + 21} ${x - 2} ${y + 20}C${x - 18} ${y + 19} ${x - 26} ${y + 14} ${x - 26} ${y + 2}Z`;
}

function river() {
  const { weeks, current, label } = S.journey;
  const cols = 3; const rows = Math.ceil(weeks / cols);
  const pts = [];
  for (let i = 0; i < weeks; i++) {
    const r = Math.floor(i / cols); const c = i % cols;
    pts.push([60 + (r % 2 ? cols - 1 - c : c) * 110, 50 + r * 80]);
  }
  const H = 50 + (rows - 1) * 80 + 46;
  const path = `M${pts.map((p) => p.join(' ')).join(' L')}`;
  const stones = pts.map(([x, y], i) => {
    const w = i + 1;
    const stt = w < current ? 'done' : w === current ? 'current' : 'next';
    const [fill, stroke, tc] = { done: ['#2F78BD', '#1F5A93', '#fff'], current: ['#F6B73C', '#DA9A1C', '#1B2E44'], next: ['#fff', '#A3B8CC', '#4F6378'] }[stt];
    return `
    <g class="stone ${stt}" style="--i:${i}" data-action="week" data-w="${w}" role="button" tabindex="0" aria-label="${label} ${w}${stt === 'done' ? ', atravessada' : stt === 'current' ? ', você está aqui' : ''}">
      <path class="stone-shape" d="${stoneBlob(x, y)}" fill="${fill}" stroke="${stroke}" stroke-width="2" ${stt === 'next' ? 'stroke-dasharray="4 4"' : ''}/>
      <text x="${x}" y="${y + 6}" text-anchor="middle" font-family="Bricolage Grotesque, sans-serif" font-weight="800" font-size="17" fill="${tc}">${w}</text>
      
    </g>`;
  }).join('');
  return `
  <svg viewBox="0 0 340 ${H}" role="group" aria-label="Jornada de ${weeks} ${label.toLowerCase()}s">
    <path d="${path}" fill="none" stroke="#BFDDF5" stroke-width="30" stroke-linecap="round" stroke-linejoin="round"/>
    <path class="river-flow" d="${path}" fill="none" stroke="#fff" stroke-width="2" stroke-dasharray="2 12" stroke-linecap="round" opacity=".9"/>
    ${stones}
    ${(() => { const p = pts[current - 1]; return p ? `<g class="river-oto"><circle cx="${p[0] + 26}" cy="${p[1] - 26}" r="20" fill="#fff" opacity=".0"/>${otoHead(46, { x: p[0] + 4, y: p[1] - 56 })}<text x="${p[0] + 27}" y="${p[1] - 58}" text-anchor="middle" font-size="10.5" font-weight="700" fill="#1B2E44" font-family="Atkinson Hyperlegible, sans-serif">você</text></g>` : ''; })()}
  </svg>`;
}

function viewJornada() {
  const { weeks, current, label } = S.journey;
  const nowD = now();
  const upcoming = S.events.filter((e) => !e.done).sort((a, b) => new Date(a.date) - new Date(b.date));
  const past = S.events.filter((e) => e.done).sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 5);
  const late = upcoming.filter((e) => new Date(e.date) < nowD);
  const future = upcoming.filter((e) => new Date(e.date) >= nowD);
  return `
  ${top({ title: 'Sua jornada', sub: `${label} ${current} de ${weeks}. Cada pedra é uma semana atravessada.`, oto: { face: 'contente', size: 116 } })}
  <div class="body">
    <section class="block">
      <div class="river">${river()}</div>
      <p class="hint" style="text-align:center">Toque numa pedra para ver a semana.</p>
      ${current < weeks ? `<button class="btn ghost full" data-action="nextWeek">Fechar a ${label.toLowerCase()} ${current}</button>` : ''}
    </section>

    ${late.length ? `
    <section class="block">
      <div class="head"><div><p class="over">Já passou</p><h2 class="h">Você foi?</h2></div></div>
      <div class="card">${late.map(eventRow).join('')}</div>
      <p class="hint">Se não foi, tudo bem. Remarcar também é cuidado.</p>
    </section>` : ''}

    <section class="block">
      <div class="head"><div><p class="over">Agenda</p><h2 class="h">Próximos compromissos</h2></div></div>
      <div class="card">${future.map(eventRow).join('') || '<p class="hint" style="margin:0">Nada marcado.</p>'}</div>
      <button class="btn full" style="margin-top:12px" data-action="evNew">${ico('plus', 'i i-sm')} Adicionar consulta ou grupo</button>
    </section>

    <section class="block">
      <div class="card sand">
        <h3 class="h3">Resumo para consulta</h3>
        <p class="hint" style="margin:0 0 12px">Humor, sono, remédios e vontades dos últimos 7, 14 ou 30 dias, para facilitar a conversa com quem te acompanha.</p>
        <button class="btn" data-action="summary">${ico('book', 'i i-sm')} Gerar resumo</button>
      </div>
    </section>

    ${past.length ? `
    <section class="block">
      <h3 class="h3">Caminho feito</h3>
      <div class="card">${past.map(eventRow).join('')}</div>
    </section>` : ''}

    <p class="note">${ico('users', 'i i-sm')} CAPS, CAPS AD e grupos como Jogadores Anônimos, AA e NA são gratuitos. Pergunte na unidade de saúde mais perto de você.</p>
  </div>`;
}

/* ---------------- Remédios ---------------- */

function viewRemedios() {
  const k = dayKey();
  const doses = C.dosesOn(k);
  const taken = doses.filter((d) => d.taken).length;
  const s30 = C.summary(30);
  const se = S.sideEffects[k] || [];
  return `
  ${top({ title: 'Remédios', sub: 'Sua memória externa: o que já tomou hoje, e a que horas.', oto: { face: 'tranquilo', size: 116 } })}
  <div class="body">
    <section class="block">
      <div class="head"><div><p class="over">Hoje</p><h2 class="h">${taken} de ${doses.length} ${doses.length === 1 ? 'dose' : 'doses'}</h2></div></div>
      <div class="progress" aria-hidden="true"><span style="width:${doses.length ? (taken / doses.length) * 100 : 0}%"></span></div>
      <div class="card" style="margin-top:12px">${doses.map((d) => doseRow(d, false)).join('') || '<p class="hint" style="margin:0">Nenhum remédio cadastrado.</p>'}</div>
      <p class="hint">Ficou na dúvida se tomou? Toque no remédio marcado: o Maré mostra a hora exata, para evitar dose dupla.</p>
    </section>

    <section class="block">
      <div class="head"><h2 class="h">Seus remédios</h2></div>
      <div class="card">${S.meds.map((m) => {
    const perDay = m.times.length * (m.perDose || 1);
    const days = perDay ? Math.floor(m.stock / perDay) : 0;
    return `
        <div class="med">
          <div class="med-top">
            <span class="icon-btn" aria-hidden="true">${ico('pill')}</span>
            <div><b>${esc(m.name)} ${esc(m.dose)}</b><br><small class="hint">${esc(m.how || '')}</small></div>
            <button class="icon-btn" data-action="medEdit" data-id="${m.id}" aria-label="Editar ${esc(m.name)}">${ico('edit')}</button>
          </div>
          <div class="chips">${m.times.map((t) => `<span class="badge">${ico('clock', 'i i-xs')} ${t}</span>`).join('')}</div>
          <div class="med-stock"><span class="stock${days <= 7 ? ' low' : ''}">${m.stock} ${esc(m.unit || 'comprimidos')} · dá para ${days} ${days === 1 ? 'dia' : 'dias'}${days <= 7 ? '. Hora de pedir a receita' : ''}</span>
            <button class="link" data-action="restock" data-id="${m.id}">Repus</button></div>
        </div>`;
  }).join('')}</div>
      <button class="btn full" style="margin-top:12px" data-action="medNew">${ico('plus', 'i i-sm')} Adicionar remédio</button>
    </section>

    <section class="block">
      <div class="head"><div><p class="over">Para falar com o médico</p><h2 class="h">Como o corpo reagiu hoje?</h2></div></div>
      <div class="chips">${SIDE.map((x) => `<button class="chip" data-action="side" data-v="${x}" aria-pressed="${se.includes(x)}">${x}</button>`).join('')}</div>
      <p class="note" style="margin-top:12px">Não pare nem mude a dose por conta própria: alguns remédios precisam ser retirados aos poucos, com orientação médica.</p>
    </section>

    <section class="block">
      <div class="card">
        <p class="over">Últimos 30 dias</p>
        <p style="margin:2px 0 0">Você tomou tudo em <b>${s30.fullDays} dias</b>. Contamos o que deu certo, não o que faltou.</p>
      </div>
    </section>
  </div>`;
}

/* ---------------- Perfil ---------------- */

function sharedList(p) {
  const on = CATS.filter(([c]) => p.share?.[c]).map(([, t]) => t.toLowerCase());
  return on.length ? `Vê: ${on.join(', ')}` : 'Não vê nada, só recebe seus pedidos de ajuda';
}

function viewPerfil() {
  const hp = S.people.filter((p) => S.helpTo.includes(p.id));
  const isBets = S.user.cuidando.includes('Apostas');
  return `
  ${top({ title: esc(S.user.name), sub: 'Você decide o que cada pessoa vê. Sempre.', oto: { face: 'contente', size: 116 } })}
  <div class="body">
    <section class="block">
      <p class="over">O que você está cuidando</p>
      <div class="chips">${CUIDANDO.map((c) => `<button class="chip" data-action="cuidando" data-v="${c}" aria-pressed="${S.user.cuidando.includes(c)}">${c}</button>`).join('')}</div>
      <p class="hint">Isso ajusta as perguntas do check-in. Ninguém mais vê.</p>
    </section>

    <section class="block">
      <div class="head"><div><p class="over">Lontras guardam pedrinhas</p><h2 class="h">Sua coleção</h2></div></div>
      ${pebbleCollection()}
    </section>

    <section class="block">
      <div class="head"><div><p class="over">Sua rede</p><h2 class="h">Quem caminha junto</h2></div></div>
      <div class="card">${S.people.map((p) => `
        <button class="row row-btn" data-action="personOpen" data-id="${p.id}">
          <span class="avatar">${esc(p.name[0])}</span>
          <div><b>${esc(p.name)}</b> <span class="badge${p.role === 'apoio' ? ' sand' : ''}">${p.role === 'responsavel' ? 'Responsável' : 'Apoio'}</span>${p.active ? '' : ' <span class="badge sand">Pausado</span>'}<br><small>${esc(p.rel)} · ${p.role === 'responsavel' ? sharedList(p) : 'Recebe seus pedidos de ajuda'}</small></div>
          ${ico('right')}
        </button>`).join('')}</div>
      <button class="btn ghost full" style="margin-top:12px" data-action="personNew">${ico('plus', 'i i-sm')} Convidar alguém</button>
    </section>

    <section class="block">
      <div class="head"><div><p class="over">Para os dias em que falar trava</p><h2 class="h">Pedir ajuda sem falar</h2></div></div>
      <div class="card quote-card light-q">
        <p class="quote">“${esc(S.helpMsg)}”</p>
        <p class="hint" style="margin:6px 0 12px">Vai para: ${hp.length ? esc(hp.map((p) => p.name).join(', ')) : 'ninguém ainda'}</p>
        <button class="btn ghost sm" data-action="helpEdit">${ico('edit', 'i i-sm')} Editar</button>
      </div>
    </section>

    <section class="block">
      <div class="card sand">
        <p class="over">Feito nos dias bons</p>
        <h3 class="h3">Plano de crise</h3>
        <p class="hint" style="margin:0 0 12px">${S.plan.signs.length} sinais de alerta, ${S.plan.calm.length} coisas que acalmam, ${S.plan.phrases.length} frases e ${S.reasons.length} motivos. Nos dias ruins, é só abrir e seguir.</p>
        <div class="btn-row"><button class="btn sm" data-action="editPlan">Editar plano</button><button class="btn ghost sm" data-action="farol" data-s="plano">Ver como fica</button></div>
      </div>
    </section>

    ${isBets ? `
    <section class="block">
      <div class="head"><div><p class="over">Apostas</p><h2 class="h">Proteções práticas</h2></div></div>
      <p class="hint" style="margin:-4px 0 12px">Barreiras feitas com calma ajudam quando a vontade chega com pressa.</p>
      <div class="card">${PROT.map(([id, t, s]) => switchRow(t, s, `data-prot="${id}"`, S.protections[id])).join('')}</div>
    </section>` : ''}

    <section class="block">
      <div class="head"><div><p class="over">Privacidade</p><h2 class="h">Só você no controle</h2></div></div>
      <div class="card">
        ${switchRow('Bloquear o app com PIN', 'Pede o PIN sempre que o Maré abrir.', 'data-set="lock"', !!S.settings.lock)}
        ${switchRow('Modo discreto', 'Esconde nomes de remédios no Início e chama a aba de “Notas”.', 'data-set="discreet"', S.settings.discreet)}
        <button class="row row-btn" data-action="goTab" data-t="cofre"><span class="icon-btn" aria-hidden="true">${ico('lock')}</span><div><b>Cofre</b><br><small>${S.settings.vault ? 'Criado. Cifrado com seu PIN.' : 'Ainda não criado.'}</small></div>${ico('right')}</button>
      </div>
    </section>

    <section class="block">
      <div class="head"><h2 class="h">Conforto</h2></div>
      <div class="card">
        ${switchRow('Letra maior', '', 'data-set="bigText"', S.settings.bigText)}
        ${switchRow('Menos animação', 'Para dias em que movimento cansa.', 'data-set="calm"', S.settings.calm)}
        ${switchRow('Mostrar contador de dias', 'Algumas pessoas se motivam com ele; outras sentem culpa ao zerar. Você escolhe.', 'data-set="showCounter"', S.settings.showCounter)}
      </div>
    </section>

    <section class="block">
      <div class="head"><h2 class="h">Seus dados</h2></div>
      <div class="card">
        <p style="margin:0 0 12px">Nesta versão, tudo fica só neste aparelho. Nada é enviado para servidor nenhum.</p>
        <button class="btn ghost full" data-action="wipeAsk">${ico('trash', 'i i-sm')} Apagar tudo deste aparelho</button>
      </div>
    </section>

    <p class="note">${ico('shield', 'i i-sm')} O Maré não substitui tratamento. Em risco, ligue <a href="tel:188">188 (CVV)</a> ou <a href="tel:192">192 (SAMU)</a>.</p>
  </div>`;
}

/* ---------------- folhas (bottom sheets) ---------------- */

let curSheet = null;
let sheetFocus = null;

function openSheet(fn, ...args) {
  const first = !curSheet;
  const prevScroll = sheetRoot.querySelector('.panel')?.scrollTop || 0;
  if (first) sheetFocus = document.activeElement;
  curSheet = { fn, args };
  const { title, body } = fn(...args);
  sheetRoot.innerHTML = `
  <div class="overlay${first ? '' : ' still'}">
    <div class="panel" role="dialog" aria-modal="true" aria-label="${esc(title)}">
      <div class="grip"></div>
      <div class="panel-head"><h2>${title}</h2><button class="icon-btn" data-action="closeSheet" aria-label="Fechar">${ico('x')}</button></div>
      ${body}
    </div>
  </div>`;
  const panel = sheetRoot.querySelector('.panel');
  if (first) panel.querySelector('input:not([type=checkbox]):not([type=radio]), textarea, button')?.focus({ preventScroll: true });
  else panel.scrollTop = prevScroll;
}
const refreshSheet = () => curSheet && openSheet(curSheet.fn, ...curSheet.args);

function closeSheet() {
  const o = sheetRoot.querySelector('.overlay');
  if (!o) return false;
  curSheet = null;
  o.classList.add('out');
  setTimeout(() => { if (!curSheet) sheetRoot.innerHTML = ''; }, 200);
  sheetFocus?.focus?.();
  return true;
}

function takenSheet(key) {
  const [id] = key.split('@');
  const m = S.meds.find((x) => x.id === id);
  const t = S.doses[dayKey()]?.[key];
  return {
    title: 'Você já tomou',
    body: `
    <div class="card" style="text-align:center">
      <p style="margin:0"><b>${esc(m ? `${m.name} ${m.dose}` : 'Este remédio')}</b></p>
      <p class="big-num" style="margin:8px 0">${t ? hhmm(new Date(t)) : ''}</p>
      <p class="hint" style="margin:0">marcado hoje</p>
    </div>
    <p class="hint">Para não tomar duas vezes, confie nesse registro. Se ficou em dúvida, fale com seu médico ou farmacêutico antes de tomar de novo.</p>
    <div class="btn-col">
      <button class="btn full" data-action="closeSheet">Certo, já tomei</button>
      <button class="btn ghost full" data-action="undoDose" data-key="${key}">Marquei errado, desmarcar</button>
    </div>`,
  };
}

function summaryText(s) {
  const lines = [
    `Resumo do Maré: últimos ${s.n} dias`,
    `Check-ins: ${s.days} de ${s.n} dias`,
    s.humor != null ? `Humor médio: ${SEA[Math.round(s.humor)].name} (${fmt(s.humor)} de 5)` : null,
    s.ansiedade != null ? `Ansiedade média: ${fmt(s.ansiedade)} de 5` : null,
    s.sono != null ? `Sono médio: ${fmt(s.sono)} de 5` : null,
    s.energia != null ? `Energia média: ${fmt(s.energia)} de 5` : null,
    s.expected ? `Remédios: ${s.taken} de ${s.expected} doses (${Math.round((s.taken / s.expected) * 100)}%)` : null,
    s.se.length ? `Efeitos anotados: ${s.se.join(', ')}` : null,
    addiction().length ? `Vontades: ${s.cravings} registradas, ${s.crossed} atravessadas, ${s.relapses} recaídas` : null,
    s.topTrig.length ? `O que mais pesou: ${s.topTrig.join(', ')}` : null,
    `Consultas e grupos: ${s.evDone}`,
    ...s.shared.map((j) => `Escrito (${new Date(j.at).toLocaleDateString('pt-BR')}): ${j.text}`),
  ];
  return lines.filter(Boolean).join('\n');
}

function summarySheet() {
  const s = C.summary(ui.range);
  const kv = (k, v) => `<div class="kv"><span>${k}</span><b>${v}</b></div>`;
  return {
    title: 'Resumo para consulta',
    body: `
    <div class="seg" role="group" aria-label="Período">${[7, 14, 30].map((r) => `<button data-action="sumRange" data-n="${r}" aria-pressed="${ui.range === r}">${r} dias</button>`).join('')}</div>
    <div class="card">
      ${kv('Check-ins', `${s.days} de ${s.n} dias`)}
      ${s.humor != null ? kv('Humor médio', `<span class="kv-sea">${seaIcon(Math.round(s.humor))}${SEA[Math.round(s.humor)].name}</span>`) : ''}
      ${kv('Ansiedade média', `${fmt(s.ansiedade)} de 5`)}
      ${kv('Sono médio', `${fmt(s.sono)} de 5`)}
      ${kv('Energia média', `${fmt(s.energia)} de 5`)}
      ${s.expected ? kv('Remédios', `${s.taken} de ${s.expected} doses`) : ''}
      ${addiction().length ? kv('Vontades', `${s.cravings} · ${s.crossed} atravessadas · ${s.relapses} ${s.relapses === 1 ? 'recaída' : 'recaídas'}`) : ''}
      ${kv('Consultas e grupos', s.evDone)}
      ${kv('Dias com o básico feito', s.essDays)}
    </div>
    ${s.topTrig.length ? `<h3 class="h3" style="margin-top:16px">O que mais pesou</h3><div class="chips">${s.topTrig.map((t) => `<span class="badge sand">${esc(t)}</span>`).join('')}</div>` : ''}
    ${s.se.length ? `<h3 class="h3" style="margin-top:16px">Efeitos que você anotou</h3><p style="margin:0">${esc(s.se.join(', '))}</p>` : ''}
    ${s.shared.length ? `<h3 class="h3" style="margin-top:16px">Escritos que você marcou</h3>${s.shared.map((j) => `<p class="quote small">“${esc(j.text)}”</p>`).join('')}` : ''}
    ${s.next ? `<p class="note" style="margin-top:16px">${ico('cal', 'i i-sm')} Próximo: ${esc(s.next.title)}, ${new Date(s.next.date).getDate()} de ${MON[new Date(s.next.date).getMonth()]} às ${hhmm(new Date(s.next.date))}</p>` : ''}
    <div class="btn-col"><button class="btn full" data-action="shareSummary">${ico('share', 'i i-sm')} Enviar ou copiar</button></div>
    <p class="hint">O cofre e os escritos não marcados nunca entram no resumo.</p>`,
  };
}

function personSheet(id) {
  const p = person(id);
  if (!p) return { title: 'Pessoa', body: '' };
  const resp = p.role === 'responsavel';
  return {
    title: esc(p.name),
    body: `
    <p class="hint" style="margin-top:0">${esc(p.rel)}. ${resp ? `${esc(p.name)} só vê o que estiver ligado aqui. Você muda quando quiser, e ${esc(p.name)} não é avisado de cada mudança.` : `${esc(p.name)} não vê seus registros. Só recebe seus pedidos de ajuda.`}</p>
    ${resp ? `
    <h3 class="h3">O que ${esc(p.name)} pode ver</h3>
    <div class="card">${CATS.map(([c, t, s]) => switchRow(t, s, `data-share="${c}" data-p="${p.id}"`, p.share?.[c])).join('')}</div>
    <h3 class="h3" style="margin-top:18px">Quando avisar</h3>
    <div class="radio">${[['semanal', 'Resumo semanal', 'Uma vez por semana, sem tempo real'], ['diario', 'Resumo diário', 'Um resumo curto por dia'], ['pedidos', 'Só quando eu pedir ajuda', 'Nada automático']].map(([v, t, s]) => `
      <label><input type="radio" name="alerts" value="${v}" data-p="${p.id}" ${p.alerts === v ? 'checked' : ''}><span>${t}<small>${s}</small></span></label>`).join('')}</div>
    <div class="btn-col"><button class="btn full" data-action="preview" data-id="${p.id}">${ico('eye', 'i i-sm')} Ver o que ${esc(p.name)} recebe</button></div>` : ''}
    <label class="row" style="margin-top:8px"><div><b>Recebe meus pedidos de ajuda</b></div><span class="switch"><input type="checkbox" data-helpto="${p.id}" ${S.helpTo.includes(p.id) ? 'checked' : ''}><span></span></span></label>
    <p class="note">${ico('lock', 'i i-sm')} O cofre nunca é compartilhado, com ninguém.</p>
    <div class="btn-row" style="margin-top:12px">
      <button class="btn ghost sm" data-action="personPause" data-id="${p.id}">${p.active ? 'Pausar compartilhamento' : 'Retomar'}</button>
      <button class="btn ghost sm" data-action="personRemove" data-id="${p.id}">Remover da rede</button>
    </div>`,
  };
}

function previewSheet(id) {
  const p = person(id);
  const s = C.summary(7);
  const sh = p.share || {};
  const off = (t) => `<div class="kv off"><span>${t}</span><b>Não compartilhado</b></div>`;
  const kv = (t, v) => `<div class="kv"><span>${t}</span><b>${v}</b></div>`;
  return {
    title: `O que ${esc(p.name)} recebe`,
    body: `
    <p class="hint" style="margin-top:0">${p.alerts === 'pedidos' ? `${esc(p.name)} não recebe resumos, só seus pedidos de ajuda. Se recebesse, seria assim:` : `Prévia do ${p.alerts === 'diario' ? 'resumo diário' : 'resumo semanal'}, exatamente como ${esc(p.name)} veria.`}</p>
    <div class="card preview">
      <p class="over">Maré · resumo de ${esc(S.user.name)}</p>
      ${sh.humor ? kv('Como está o mar', s.humor != null ? SEA[Math.round(s.humor)].name : 'Sem registros') : off('Humor')}
      ${sh.remedios ? kv('Remédios', s.expected ? `${Math.round((s.taken / s.expected) * 100)}% das doses` : 'Sem doses') : off('Remédios')}
      ${sh.consultas ? kv('Consultas e grupos', `${s.evDone} na semana`) : off('Consultas')}
      ${sh.fissuras ? kv('Vontades', `${s.cravings} · ${s.crossed} atravessadas`) : off('Vontades')}
      ${sh.checklist ? kv('O básico do dia', `${s.essDays} de 7 dias`) : off('O básico do dia')}
      ${sh.escritos ? kv('Escritos marcados', s.shared.length) : off('Escritos')}
      ${s.sos ? kv('Pedidos de ajuda', s.sos) : ''}
    </div>
    <p class="hint">Diário, áudios, cofre e o que você escreve sobre recaídas nunca aparecem aqui.</p>
    <div class="btn-col"><button class="btn ghost full" data-action="personOpen" data-id="${p.id}">Ajustar o que ${esc(p.name)} vê</button></div>`,
  };
}

function personForm() {
  return {
    title: 'Convidar alguém',
    body: `
    <form data-form="person">
      <label class="field">Nome<input type="text" name="name" required maxlength="40"></label>
      <label class="field">Quem é para você<input type="text" name="rel" placeholder="mãe, amigo, parceira, terapeuta…" maxlength="40"></label>
      <label class="field">Celular <small>Opcional. Usado só para abrir o WhatsApp no seu pedido de ajuda.</small><input type="tel" name="phone" inputmode="tel" placeholder="(85) 9 0000-0000"></label>
      <div class="radio" style="margin-bottom:14px">
        <label><input type="radio" name="role" value="apoio" checked><span>Apoio<small>Só recebe seus pedidos de ajuda</small></span></label>
        <label><input type="radio" name="role" value="responsavel"><span>Responsável<small>Também recebe um resumo do que você escolher</small></span></label>
      </div>
      <button class="btn full">Adicionar</button>
    </form>
    <p class="hint">Nesta versão, o convite fica só no seu aparelho. Você escolhe depois o que compartilhar.</p>`,
  };
}

function helpForm() {
  return {
    title: 'Pedir ajuda sem falar',
    body: `
    <form data-form="help">
      <label class="field">A mensagem <small>Escreva num dia bom. No dia ruim, é só tocar e enviar.</small>
        <textarea name="msg" maxlength="300" required>${esc(S.helpMsg)}</textarea></label>
      <p class="q-t">Vai para</p>
      <div class="radio" style="margin-bottom:14px">${S.people.map((p) => `<label><input type="checkbox" name="to" value="${p.id}" ${S.helpTo.includes(p.id) ? 'checked' : ''}><span>${esc(p.name)}<small>${esc(p.rel)}</small></span></label>`).join('')}</div>
      <button class="btn full">Guardar</button>
    </form>`,
  };
}

function listEditor(f, title, hint, placeholder) {
  const arr = f === 'reasons' ? S.reasons : S.plan[f];
  return `
  <h3 class="h3" style="margin-top:18px">${title}</h3>
  <p class="hint" style="margin:-4px 0 8px">${hint}</p>
  <div class="list-edit">${arr.map((x, i) => `<div><span>${esc(x)}</span><button class="icon-btn" data-action="planDel" data-f="${f}" data-i="${i}" aria-label="Remover: ${esc(x)}">${ico('x')}</button></div>`).join('')}</div>
  <form class="inline-add" data-form="planAdd" data-f="${f}"><input type="text" name="v" maxlength="120" placeholder="${placeholder}" aria-label="Adicionar em ${esc(title)}"><button class="icon-btn" aria-label="Adicionar">${ico('plus')}</button></form>`;
}

function planSheet() {
  return {
    title: 'Plano de crise',
    body: `
    <p class="hint" style="margin-top:0">Monte com calma, num dia bom. Nos dias ruins, você só abre e segue o seu próprio mapa.</p>
    ${listEditor('signs', '1. Sinais de que não estou bem', 'O que você percebe em você antes de piorar.', 'Ex.: paro de responder mensagens')}
    ${listEditor('calm', '2. O que me acalma', 'Coisas pequenas e possíveis.', 'Ex.: banho morno')}
    ${listEditor('phrases', '3. Frases para mim', 'Suas, ou de pessoas queridas.', 'Ex.: Isso vai passar. (eu)')}
    <h3 class="h3" style="margin-top:18px">4. Um lugar seguro</h3>
    <form class="inline-add" data-form="place"><input type="text" name="v" value="${esc(S.plan.place)}" maxlength="120" aria-label="Lugar seguro"><button class="icon-btn" aria-label="Guardar lugar">${ico('check')}</button></form>
    ${listEditor('reasons', 'Meus motivos para parar', 'Aparecem no Farol quando a vontade chegar.', 'Ex.: quero voltar a confiar em mim')}
    <p class="hint" style="margin-top:18px">Quem chamar vem da sua rede de apoio e do pedido de ajuda.</p>`,
  };
}

function eventForm(id) {
  const e = id ? S.events.find((x) => x.id === id) : null;
  const d = e ? new Date(e.date) : addDays(now(), 1);
  return {
    title: e ? 'Editar compromisso' : 'Novo compromisso',
    body: `
    <form data-form="event">
      <input type="hidden" name="id" value="${e?.id || ''}">
      <label class="field">O quê<input type="text" name="title" required maxlength="60" value="${esc(e?.title || '')}" placeholder="Psicóloga, grupo, CAPS…"></label>
      <label class="field">Tipo<select name="type">${EV_TYPES.map(([v, t]) => `<option value="${v}" ${e?.type === v ? 'selected' : ''}>${t}</option>`).join('')}</select></label>
      <div class="grid2">
        <label class="field">Dia<input type="date" name="date" required value="${dayKey(d)}"></label>
        <label class="field">Hora<input type="time" name="time" required value="${e ? hhmm(d) : '19:00'}"></label>
      </div>
      <label class="field">Onde<input type="text" name="place" maxlength="60" value="${esc(e?.place || '')}" placeholder="Online, endereço…"></label>
      <label class="field">Preparar ou levar <small>Opcional</small><input type="text" name="prep" maxlength="100" value="${esc(e?.prep || '')}" placeholder="Documentos, resumo, jejum…"></label>
      <button class="btn full">Guardar</button>
    </form>
    ${e ? `<button class="btn ghost full" style="margin-top:10px" data-action="evRemove" data-id="${e.id}">Remover</button>` : ''}`,
  };
}

function weekSheet(w) {
  const { current, label } = S.journey;
  const evs = S.events.filter((e) => e.week === w).sort((a, b) => new Date(a.date) - new Date(b.date));
  const msg = w < current ? 'Semana atravessada. Ela faz parte do seu caminho.' : w === current ? 'Você está aqui. Um dia de cada vez.' : 'Ainda vem. Não precisa pensar nela agora.';
  return {
    title: `${label} ${w}`,
    body: `<p class="hint" style="margin-top:0">${msg}</p><div class="card">${evs.map(eventRow).join('') || '<p class="hint" style="margin:0">Sem compromissos registrados nesta semana.</p>'}</div>`,
  };
}

function medForm(id) {
  const m = id ? S.meds.find((x) => x.id === id) : null;
  return {
    title: m ? `Editar ${esc(m.name)}` : 'Novo remédio',
    body: `
    <form data-form="med">
      <input type="hidden" name="id" value="${m?.id || ''}">
      <label class="field">Nome<input type="text" name="name" required maxlength="40" value="${esc(m?.name || '')}"></label>
      <div class="grid2">
        <label class="field">Dose<input type="text" name="dose" maxlength="20" value="${esc(m?.dose || '')}" placeholder="50 mg"></label>
        <label class="field">Estoque<input type="number" name="stock" min="0" max="999" value="${m?.stock ?? 30}"></label>
      </div>
      <label class="field">Horários <small>Separe com vírgula: 08:00, 20:00</small><input type="text" name="times" required value="${esc(m?.times.join(', ') || '08:00')}"></label>
      <label class="field">Como tomar <small>Opcional</small><input type="text" name="how" maxlength="60" value="${esc(m?.how || '')}" placeholder="Com comida, em jejum…"></label>
      <button class="btn full">Guardar</button>
    </form>
    ${m ? `<button class="btn ghost full" style="margin-top:10px" data-action="medRemove" data-id="${m.id}">Remover este remédio</button>` : ''}
    <p class="hint">Mudanças de dose são decididas com seu médico. Aqui você só registra.</p>`,
  };
}

function pinSheet(kind) {
  return {
    title: kind === 'lock' ? 'Bloquear o app' : 'Criar cofre',
    body: `
    <p class="hint" style="margin-top:0">Escolha 4 números. Não use sua data de nascimento.</p>
    <form data-form="pin" data-kind="${kind}" class="pin-form">
      <input type="password" name="p1" inputmode="numeric" pattern="[0-9]{4}" maxlength="4" placeholder="PIN" aria-label="Novo PIN" required>
      <input type="password" name="p2" inputmode="numeric" pattern="[0-9]{4}" maxlength="4" placeholder="Repita" aria-label="Repita o PIN" required>
      <button class="btn full">Ligar bloqueio</button>
    </form>
    <p class="hint">Se esquecer o PIN, a única saída é apagar os dados deste aparelho.</p>`,
  };
}

function wipeSheet() {
  return {
    title: 'Apagar tudo?',
    body: `
    <p style="margin-top:0">Isso apaga deste aparelho seus registros, diário, áudios, cofre, remédios e rede de apoio. <b>Não dá para desfazer.</b></p>
    <div class="btn-col"><button class="btn full" data-action="closeSheet">Manter meus dados</button><button class="btn ghost full" data-action="wipe">Apagar tudo</button></div>`,
  };
}

/* ---------------- ações ---------------- */

function setCheckin(k, patch) {
  S.checkins[k] = { ...(S.checkins[k] || {}), ...patch, at: new Date().toISOString() };
  save();
}

function undoDose(key) {
  const k = dayKey();
  const [id] = key.split('@');
  const m = S.meds.find((x) => x.id === id);
  if (S.doses[k]?.[key]) {
    delete S.doses[k][key];
    if (m) m.stock += m.perDose || 1;
    save();
  }
  closeSheet();
  render();
}

const actions = {
  ...farolActions,
  closeSheet: () => closeSheet(),

  quick: (d, el) => {
    const n = Number(d.n);
    const k = dayKey();
    burstFrom(el, n >= 4 ? 'sparkle' : 'bubbles', 8);
    setCheckin(k, { humor: n });
    (S.quick[k] ||= []).push({ at: new Date().toISOString(), mar: n });
    save();
    if (isFarolOpen()) {
      document.querySelectorAll('#bsea button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.n === d.n)));
      toast('Anotado. Obrigado por contar.');
      return;
    }
    render();
    const r = MOOD_REACT[n];
    otoReact({ ...r, line: null });
    if (n === 1) toast(r.line, { label: 'Só boiar', fn: () => actions.boiarOn() });
    else if (n === 2) toast(r.line, { label: 'Respirar', fn: () => openFarol('respirar') });
    else say(r.line);
  },

  boiarOn: () => { S.boiar = true; save(); location.hash = '#inicio'; render(); window.scrollTo(0, 0); view.querySelector('h1')?.focus({ preventScroll: true }); },
  boiarOff: () => { S.boiar = false; ui.frase = null; save(); render(); otoReact({ face: 'contente', anim: 'jump', line: 'Que bom. Seguimos no seu ritmo.' }); },
  frase: () => {
    const pool = [...S.plan.phrases, ...S.reasons];
    ui.frase = pool.length ? pool[Math.floor(Math.random() * pool.length)] : 'Dias pesados passam. Fazer o mínimo hoje já é suficiente.';
    render();
  },

  dose: (d, el) => {
    const k = dayKey();
    const day = (S.doses[k] ||= {});
    if (day[d.key]) { openSheet(takenSheet, d.key); return; }
    const [id] = d.key.split('@');
    const m = S.meds.find((x) => x.id === id);
    day[d.key] = Date.now();
    if (m) m.stock = Math.max(0, m.stock - (m.perDose || 1));
    burstFrom(el, 'bubbles', 10);
    ui.just = d.key;
    save(); render();
    otoReact({ face: 'orgulhoso', anim: 'nod', fx: null });
    toast(`Anotado: tomado às ${hhmm(new Date())}.`, { label: 'Desfazer', fn: () => undoDose(d.key) });
  },
  undoDose: (d) => undoDose(d.key),
  doseGroup: (d, el) => {
    const k = dayKey();
    const day = (S.doses[k] ||= {});
    const keys = d.keys.split(',').filter((key) => !day[key]);
    keys.forEach((key) => {
      day[key] = Date.now();
      const m = S.meds.find((x) => x.id === key.split('@')[0]);
      if (m) m.stock = Math.max(0, m.stock - (m.perDose || 1));
    });
    burstFrom(el, 'bubbles', 12);
    save(); render();
    toast(`Anotado às ${hhmm(new Date())}. Isso é cuidado.`, { label: 'Desfazer', fn: () => keys.forEach(undoDose) });
  },

  tri: (d, el) => {
    const k = dayKey();
    const store = d.g === 'ess' ? S.essentials : S.lightDone;
    const day = (store[k] ||= {});
    day[d.id] = day[d.id] === d.v ? undefined : d.v;
    if (day[d.id] === 'feito') burstFrom(el, 'sparkle', 9);
    ui.just = `${d.g}:${d.id}`;
    save(); render();
    if (day[d.id] === 'feito') otoReact({ face: 'orgulhoso', anim: 'jump', fx: null, line: d.g === 'ess' ? ESS_MSG[d.id] : 'Feito. Uma de cada vez.' });
    else if (day[d.id] === 'nao') otoReact({ face: 'junto', anim: 'nod', fx: null, line: 'Tudo bem. Amanhã é outro dia.' });
  },
  boiarOtoTap: (d, el) => {
    burstFrom(el, 'hearts', 5);
    el.classList.remove('r-nod'); void el.offsetWidth; el.classList.add('r-nod');
    toast(['Tô boiando aqui do seu lado.', 'Sem pressa nenhuma.', 'A água segura a gente.'][Math.floor(Math.random() * 3)]);
  },
  otoTap: () => {
    if (petted) { petted = false; return; }
    const faces = ['contente', 'piscando', 'orgulhoso', 'surpreso'];
    const anims = ['jump', 'wiggle', 'nod', 'spin'];
    const i = Math.floor(Math.random() * 4);
    otoReact({ face: faces[i], anim: anims[i], fx: i === 3 ? 'sparkle' : 'bubbles', line: OTO_LINES[Math.floor(Math.random() * OTO_LINES.length)] });
  },
  pebbleOpen: (d, el) => {
    const k = dayKey();
    const h = hashDay(k);
    S.pebbles[k] = { c: h % 8, v: h % 4, m: Math.floor(h / 7) % PEBBLE_MSGS.length };
    save();
    burstFrom(el.querySelector('.pebble-wrap'), 'sparkle', 14);
    ui.just = 'pebble';
    render();
    otoReact({ face: 'orgulhoso', anim: 'jump', fx: null, line: 'Achei essa no fundo do rio. É sua.' });
  },
  pebbleShow: (d, el) => {
    const p = S.pebbles[d.k]; const dt = C.parseKey(d.k);
    burstFrom(el, 'sparkle', 6);
    toast(`${dt.getDate()} de ${MON[dt.getMonth()]}: ${PEBBLE_MSGS[p.m % PEBBLE_MSGS.length]}`);
  },
  goPebbles: () => { location.hash = '#perfil'; setTimeout(() => document.getElementById('pedrinhas')?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 350); },
  goalDel: (d) => { S.lightGoals = S.lightGoals.filter((g) => g.id !== d.id); save(); render(); },

  goTab: (d) => { ui.tab = d.t; if (location.hash !== '#diario') location.hash = '#diario'; else render(); },
  tab: (d) => { ui.tab = d.t; render(); },
  day: (d) => { ui.day = d.k; render(); },
  ckMood: (d, el) => { burstFrom(el, Number(d.n) >= 4 ? 'sparkle' : 'bubbles', 8); setCheckin(ui.day, { humor: Number(d.n) }); render(); },
  ck: (d) => { setCheckin(ui.day, { [d.f]: Number(d.n) }); render(); },
  ckChip: (d) => {
    const c = S.checkins[ui.day] || {};
    const list = c.pesou || [];
    setCheckin(ui.day, { pesou: list.includes(d.v) ? list.filter((x) => x !== d.v) : [...list, d.v] });
    render();
  },

  prompt: (d) => { ui.prompt = d.v; render(); },
  saveJournal: () => {
    const text = ui.draft.trim();
    if (!text) { toast('Escreva alguma coisa, mesmo que curta.'); return; }
    S.journal.unshift({ id: uid(), at: new Date().toISOString(), prompt: ui.prompt, text, share: ui.jshare });
    burstFrom(document.querySelector('[data-action=saveJournal]'), 'bubbles', 10);
    ui.draft = ''; save(); render();
    toast(ui.jshare ? 'Guardado. Vai aparecer no resumo para consulta.' : 'Guardado. Só você vê.');
  },
  jdel: (d) => {
    const i = S.journal.findIndex((j) => j.id === d.id);
    if (i < 0) return;
    const [removed] = S.journal.splice(i, 1);
    save(); render();
    toast('Escrito apagado.', { label: 'Desfazer', fn: () => { S.journal.splice(i, 0, removed); save(); render(); } });
  },
  rec: async () => {
    if (ui.rec) { ui.rec.stop(); return; }
    if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) { toast('Este navegador não grava áudio.'); return; }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mr = new MediaRecorder(stream);
      const chunks = [];
      mr.ondataavailable = (e) => chunks.push(e.data);
      mr.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        const id = uid();
        await putAudio(id, new Blob(chunks, { type: mr.mimeType }));
        S.journal.unshift({ id, at: new Date().toISOString(), prompt: ui.prompt, text: '', audio: true, share: false });
        ui.rec = null; save(); render();
        toast('Áudio guardado neste aparelho.');
      };
      mr.start();
      ui.rec = mr; render();
    } catch {
      ui.rec = null;
      toast('Sem acesso ao microfone. Dá para liberar nas permissões do navegador.');
    }
  },
  play: async (d) => {
    const b = await getAudio(d.id);
    if (!b) { toast('Áudio não encontrado neste aparelho.'); return; }
    new Audio(URL.createObjectURL(b)).play();
  },

  vaultSave: async () => {
    const text = ui.vdraft.trim();
    if (!text || !ui.vaultKey) return;
    ui.vaultItems.push({ id: uid(), at: new Date().toISOString(), text });
    await writeVault(ui.vaultKey, ui.vaultItems);
    ui.vdraft = ''; render();
    toast('Guardado no cofre.');
  },
  vaultDel: async (d) => {
    ui.vaultItems = ui.vaultItems.filter((v) => v.id !== d.id);
    await writeVault(ui.vaultKey, ui.vaultItems);
    render();
  },
  vaultLock: () => { ui.vaultKey = null; ui.vaultItems = []; render(); toast('Cofre trancado.'); },

  range: (d) => { ui.range = Number(d.n); render(); },
  summary: () => openSheet(summarySheet),
  sumRange: (d) => { ui.range = Number(d.n); refreshSheet(); },
  shareSummary: async () => {
    const text = summaryText(C.summary(ui.range));
    try {
      if (navigator.share) { await navigator.share({ title: 'Resumo do Maré', text }); return; }
      await navigator.clipboard.writeText(text);
      toast('Resumo copiado. É só colar na conversa.');
    } catch { /* cancelado */ }
  },

  week: (d) => openSheet(weekSheet, Number(d.w)),
  nextWeek: () => {
    const j = S.journey;
    if (j.current >= j.weeks) return;
    j.current++; save(); render();
    burstFrom(view.querySelector('.stone.current'), 'sparkle', 14);
    otoReact({ face: 'orgulhoso', anim: 'jump', fx: 'bubbles' });
    toast(`Mais uma pedra atravessada. ${j.label} ${j.current} começa agora.`, { label: 'Desfazer', fn: () => { j.current--; save(); render(); } });
  },
  evNew: () => openSheet(eventForm),
  evEdit: (d) => openSheet(eventForm, d.id),
  evDone: (d, el) => {
    const e = S.events.find((x) => x.id === d.id);
    if (!e) return;
    if (!e.done) burstFrom(el, 'sparkle', 9);
    e.done = !e.done; save(); render();
    if (curSheet) refreshSheet();
    if (e.done) toast('Você foi. Isso é cuidado.');
  },
  evRemove: (d) => { S.events = S.events.filter((e) => e.id !== d.id); save(); closeSheet(); render(); toast('Compromisso removido.'); },

  medNew: () => openSheet(medForm),
  medEdit: (d) => openSheet(medForm, d.id),
  medRemove: (d) => {
    const i = S.meds.findIndex((m) => m.id === d.id);
    const [m] = S.meds.splice(i, 1);
    save(); closeSheet(); render();
    toast(`${m.name} removido.`, { label: 'Desfazer', fn: () => { S.meds.splice(i, 0, m); save(); render(); } });
  },
  restock: (d) => {
    const m = S.meds.find((x) => x.id === d.id);
    m.stock += 30; save(); render();
    toast(`Estoque de ${m.name}: +30.`, { label: 'Desfazer', fn: () => { m.stock -= 30; save(); render(); } });
  },
  side: (d) => {
    const k = dayKey();
    const list = S.sideEffects[k] || [];
    S.sideEffects[k] = list.includes(d.v) ? list.filter((x) => x !== d.v) : [...list, d.v];
    save(); render();
  },

  cuidando: (d) => {
    const c = S.user.cuidando;
    S.user.cuidando = c.includes(d.v) ? c.filter((x) => x !== d.v) : [...c, d.v];
    save(); render();
  },
  personOpen: (d) => openSheet(personSheet, d.id),
  personNew: () => openSheet(personForm),
  personPause: (d) => {
    const p = person(d.id);
    p.active = !p.active; save(); refreshSheet(); render();
    toast(p.active ? `${p.name} volta a receber o que você escolheu.` : `Pausado. ${p.name} não recebe nada até você retomar.`);
  },
  personRemove: (d) => {
    const i = S.people.findIndex((p) => p.id === d.id);
    const [p] = S.people.splice(i, 1);
    const hadHelp = S.helpTo.includes(p.id);
    S.helpTo = S.helpTo.filter((x) => x !== p.id);
    save(); closeSheet(); render();
    toast(`${p.name} saiu da sua rede.`, { label: 'Desfazer', fn: () => { S.people.splice(i, 0, p); if (hadHelp) S.helpTo.push(p.id); save(); render(); } });
  },
  preview: (d) => openSheet(previewSheet, d.id),
  helpEdit: () => openSheet(helpForm),
  editPlan: () => { closeFarol(); openSheet(planSheet); },
  planDel: (d) => {
    const arr = d.f === 'reasons' ? S.reasons : S.plan[d.f];
    arr.splice(Number(d.i), 1); save(); refreshSheet(); render();
  },

  wipeAsk: () => openSheet(wipeSheet),
  wipe: () => wipe(),
};

const forms = {
  goal: (f) => {
    const t = f.get('t').trim();
    if (!t) return;
    S.lightGoals.push({ id: uid(), t }); save(); render();
  },
  event: (f) => {
    const [h, mi] = f.get('time').split(':').map(Number);
    const d = C.parseKey(f.get('date')); d.setHours(h, mi, 0, 0);
    const today = new Date(); today.setHours(0, 0, 0, 0);
    const week = Math.max(1, Math.min(S.journey.weeks, S.journey.current + Math.floor((d - today) / (7 * 864e5))));
    const data = { title: f.get('title').trim(), type: f.get('type'), date: d.toISOString(), place: f.get('place').trim(), prep: f.get('prep').trim(), week };
    const id = f.get('id');
    if (id) Object.assign(S.events.find((e) => e.id === id), data);
    else S.events.push({ id: uid(), done: false, ...data });
    save(); closeSheet(); render();
    toast(id ? 'Compromisso atualizado.' : 'Compromisso na agenda.');
  },
  med: (f) => {
    const times = (f.get('times').match(/\d{1,2}:\d{2}/g) || []).map((t) => { const [h, m] = t.split(':'); return `${pad(Math.min(23, +h))}:${pad(Math.min(59, +m))}`; });
    if (!times.length) { toast('Coloque pelo menos um horário, como 08:00.'); return; }
    const data = { name: f.get('name').trim(), dose: f.get('dose').trim(), stock: Math.max(0, Number(f.get('stock')) || 0), times: [...new Set(times)].sort(), how: f.get('how').trim() };
    const id = f.get('id');
    if (id) Object.assign(S.meds.find((m) => m.id === id), data);
    else S.meds.push({ id: uid(), perDose: 1, unit: 'comprimidos', ...data });
    save(); closeSheet(); render();
    toast(id ? 'Remédio atualizado.' : `${data.name} adicionado.`);
  },
  person: (f) => {
    const role = f.get('role');
    const p = {
      id: uid(), name: f.get('name').trim(), rel: f.get('rel').trim() || 'rede de apoio', phone: f.get('phone').trim(), role, active: true,
      share: role === 'responsavel' ? { humor: true, remedios: true, consultas: true, fissuras: false, checklist: false, escritos: false } : {},
      alerts: role === 'responsavel' ? 'semanal' : 'pedidos',
    };
    S.people.push(p); S.helpTo.push(p.id);
    save(); render();
    openSheet(personSheet, p.id);
    toast(`${p.name} está na sua rede.`);
  },
  help: (f) => {
    S.helpMsg = f.get('msg').trim() || S.helpMsg;
    S.helpTo = f.getAll('to');
    save(); closeSheet(); render();
    toast('Mensagem guardada.');
  },
  planAdd: (f, el) => {
    const v = f.get('v').trim();
    if (!v) return;
    (el.dataset.f === 'reasons' ? S.reasons : S.plan[el.dataset.f]).push(v);
    save(); refreshSheet(); render();
    sheetRoot.querySelector(`form[data-f="${el.dataset.f}"] input`)?.focus();
  },
  place: (f) => { S.plan.place = f.get('v').trim(); save(); render(); toast('Lugar seguro guardado.'); },
  pin: async (f, el) => {
    const p1 = f.get('p1'); const p2 = f.get('p2');
    if (!/^\d{4}$/.test(p1)) { toast('O PIN precisa ter 4 números.'); return; }
    if (p1 !== p2) { toast('Os dois PINs não estão iguais.'); return; }
    const rec = await makePin(p1);
    if (el.dataset.kind === 'lock') {
      S.settings.lock = rec;
      sessionStorage.setItem('mare:unlocked', '1');
      save(); closeSheet(); render();
      toast('Bloqueio ligado. O Maré vai pedir o PIN ao abrir.');
    } else {
      S.settings.vault = rec;
      ui.vaultKey = await unlock(p1, rec);
      ui.vaultItems = [];
      save(); closeSheet(); render();
      toast('Cofre criado. Só você abre.');
    }
  },
  vaultOpen: async (f) => {
    const key = await unlock(f.get('pin'), S.settings.vault);
    if (!key) { toast('PIN não confere.'); view.querySelector('.pin-form')?.classList.add('shake'); setTimeout(() => view.querySelector('.pin-form')?.classList.remove('shake'), 400); return; }
    ui.vaultKey = key;
    ui.vaultItems = await readVault(key);
    render();
  },
};

/* ---------------- eventos ---------------- */

document.addEventListener('click', (e) => {
  if (e.target.classList?.contains('overlay')) { closeSheet(); return; }
  const a = e.target.closest('[data-action]');
  if (!a) return;
  const fn = actions[a.dataset.action];
  if (!fn) return;
  if (!a.hasAttribute('data-keep')) e.preventDefault();
  fn(a.dataset, a, e);
});

/* ondinha no toque */
document.addEventListener('pointerdown', (e) => {
  const t = e.target.closest('.btn, .chip, .sea button, .big-choice > *, .content-card, .tri button, .scale button, .seg button, .pebble-card, .pill, .help-btn');
  if (!t || !motionOk()) return;
  const r = t.getBoundingClientRect();
  const sz = Math.max(r.width, r.height) * 1.6;
  const rip = document.createElement('span');
  rip.className = 'ripple';
  rip.style.cssText = `width:${sz}px;height:${sz}px;left:${e.clientX - r.left - sz / 2}px;top:${e.clientY - r.top - sz / 2}px`;
  t.appendChild(rip);
  rip.addEventListener('animationend', () => rip.remove());
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') { if (closeSheet()) return; closeFarol(); return; }
  if ((e.key === 'Enter' || e.key === ' ') && e.target.matches?.('[role=button][data-action]')) { e.preventDefault(); e.target.dispatchEvent(new MouseEvent('click', { bubbles: true })); }
});

document.addEventListener('submit', (e) => {
  const f = e.target.closest('[data-form]');
  if (!f) return;
  e.preventDefault();
  forms[f.dataset.form]?.(new FormData(f), f);
});

document.addEventListener('input', (e) => {
  const k = e.target.dataset?.input;
  if (k) ui[k] = e.target.value;
});

document.addEventListener('change', (e) => {
  const t = e.target;
  const ds = t.dataset || {};
  if (ds.ui) { ui[ds.ui] = t.checked; return; }
  if (ds.set) {
    if (ds.set === 'lock') {
      if (t.checked) { t.checked = false; openSheet(pinSheet, 'lock'); return; }
      S.settings.lock = null; save(); toast('Bloqueio desligado.'); return;
    }
    S.settings[ds.set] = t.checked;
    save(); applySettings(); render();
    return;
  }
  if (ds.prot) { S.protections[ds.prot] = t.checked; save(); if (t.checked) toast('Mais uma barreira no lugar.'); return; }
  if (ds.share) { person(ds.p).share[ds.share] = t.checked; save(); render(); return; }
  if (ds.helpto) {
    S.helpTo = t.checked ? [...new Set([...S.helpTo, ds.helpto])] : S.helpTo.filter((x) => x !== ds.helpto);
    save(); render(); return;
  }
  if (t.name === 'alerts' && ds.p) { person(ds.p).alerts = t.value; save(); }
});

/* ---------------- render e rotas ---------------- */

const VIEWS = { inicio: viewInicio, diario: viewDiario, jornada: viewJornada, remedios: viewRemedios, perfil: viewPerfil };
let lastRoute = null;

function route() {
  const r = location.hash.slice(1);
  return VIEWS[r] ? r : 'inicio';
}

function applySettings() {
  document.documentElement.classList.toggle('big-text', !!S.settings.bigText);
  document.documentElement.classList.toggle('calm', !!S.settings.calm);
}

let enterT;
function countUp() {
  if (!motionOk()) return;
  view.querySelectorAll('[data-count]').forEach((el) => {
    const to = Number(el.dataset.count); const t0 = performance.now();
    const step = (t) => { const k = Math.min(1, (t - t0) / 900); el.textContent = Math.round(to * (1 - (1 - k) ** 3)); if (k < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  });
}

function render() {
  const r = route();
  if (r !== 'diario' && ui.vaultKey) { ui.vaultKey = null; ui.vaultItems = []; }
  const boiar = r === 'inicio' && S.boiar;
  document.body.classList.toggle('boiar', boiar);
  view.innerHTML = boiar ? viewBoiar() : VIEWS[r]();
  ui.just = null;
  document.querySelectorAll('.nav a').forEach((a) => {
    if (a.dataset.route === r) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
  });
  const key = boiar ? 'boiar' : r;
  if (key !== lastRoute) {
    view.querySelectorAll('.body > *, .boiar-screen > *, .boiar-screen .big-choice > *').forEach((el, i) => el.style.setProperty('--i', i));
    view.classList.remove('enter'); void view.offsetWidth; view.classList.add('enter');
    clearTimeout(enterT); enterT = setTimeout(() => view.classList.remove('enter'), 1400);
    if (lastRoute) window.scrollTo(0, 0);
    lastRoute = key;
    countUp();
  }
  document.title = S.settings.discreet ? 'Notas' : `${TITLES[r]} · Maré`;
}
bus.render = render;

window.addEventListener('hashchange', () => { closeSheet(); render(); });

/* ---------------- abertura ---------------- */

function greetOto() {
  if (route() !== 'inicio' || S.boiar) return;
  ui.hi = true;
  otoReact({ face: isNight() ? 'tranquilo' : 'contente', anim: 'nod', fx: 'bubbles', hi: true, line: `${greet()}, ${S.user.name}. Que bom te ver por aqui.` });
  ui.hi = false;
  setTimeout(() => { const h = liveOto(); if (h && h.querySelector('.oto-hi')) h.innerHTML = oto({ face: h.dataset.face, size: Number(h.dataset.size) }); }, 2600);
}

function showSplash() {
  if (sessionStorage.getItem('mare:splash') || !motionOk()) { setTimeout(greetOto, 500); return; }
  sessionStorage.setItem('mare:splash', '1');
  const el = document.createElement('div');
  el.className = 'splash';
  el.setAttribute('aria-hidden', 'true');
  el.innerHTML = `
    <div class="splash-stage">
      <div class="splash-oto">${oto({ face: 'contente', size: 150, water: false, hi: true })}</div>
      <svg class="splash-water" viewBox="0 0 400 80" preserveAspectRatio="none"><path d="M0 30 Q25 18 50 30 T100 30 T150 30 T200 30 T250 30 T300 30 T350 30 T400 30 T450 30 T500 30 V80 H0Z" fill="#6FB6EA"/><path d="M0 44 Q25 34 50 44 T100 44 T150 44 T200 44 T250 44 T300 44 T350 44 T400 44 T450 44 T500 44 V80 H0Z" fill="#4E9FDC"/></svg>
      ${[0, 1, 2, 3, 4, 5].map((i) => `<i class="drop" style="--i:${i}"></i>`).join('')}
    </div>
    <h1 class="splash-name" aria-label="Maré">${markOnda({ size: 62, bg: false, draw: true })}${wordmark({ size: 58 })}</h1>
    <p class="splash-tag">Toda maré alta, um dia baixa.</p>`;
  document.body.appendChild(el);
  const end = () => { if (!el.isConnected || el.classList.contains('out')) return; el.classList.add('out'); setTimeout(() => { el.remove(); greetOto(); }, 500); };
  el.addEventListener('click', end);
  setTimeout(end, 2600);
}

/* ---------------- bloqueio por PIN ---------------- */

function showLock() {
  const root = document.getElementById('lock-root');
  let pin = '';
  const draw = (shake = false, forgot = false) => {
    root.innerHTML = `
    <div class="lock" role="dialog" aria-modal="true" aria-label="Maré bloqueado">
      ${oto({ face: 'tranquilo', size: 110 })}
      <h1 class="lock-t">${forgot ? 'Esqueceu o PIN?' : 'Digite seu PIN'}</h1>
      ${forgot ? `
        <p class="lock-p">Sem o PIN não dá para abrir: é isso que protege seus dados. Você pode apagar tudo deste aparelho e começar de novo.</p>
        <button class="btn light" data-lk="back">Tentar de novo</button>
        <button class="btn ghost-dark" data-lk="wipe">Apagar tudo e recomeçar</button>` : `
        <div class="pin-dots${shake ? ' shake' : ''}" aria-live="polite" aria-label="${pin.length} de 4 números">${[0, 1, 2, 3].map((i) => `<span class="${i < pin.length ? 'on' : ''}"></span>`).join('')}</div>
        <div class="keypad">${[1, 2, 3, 4, 5, 6, 7, 8, 9, '', 0, '⌫'].map((k) => (k === '' ? '<span></span>' : `<button data-k="${k}" aria-label="${k === '⌫' ? 'Apagar' : k}">${k}</button>`)).join('')}</div>
        <button class="link-light" data-lk="forgot">Esqueci o PIN</button>`}
    </div>`;
  };
  const press = async (k) => {
    if (k === '⌫') { pin = pin.slice(0, -1); draw(); return; }
    if (pin.length >= 4) return;
    pin += k; draw();
    if (pin.length === 4) {
      const ok = await unlock(pin, S.settings.lock);
      if (ok) { sessionStorage.setItem('mare:unlocked', '1'); root.innerHTML = ''; document.removeEventListener('keydown', onKey); view.focus(); }
      else { pin = ''; draw(true); }
    }
  };
  const onKey = (e) => { if (/^\d$/.test(e.key)) press(e.key); else if (e.key === 'Backspace') press('⌫'); };
  root.addEventListener('click', (e) => {
    const b = e.target.closest('[data-k],[data-lk]');
    if (!b) return;
    if (b.dataset.k) press(b.dataset.k);
    else if (b.dataset.lk === 'forgot') draw(false, true);
    else if (b.dataset.lk === 'back') { pin = ''; draw(); }
    else if (b.dataset.lk === 'wipe') { if (b.dataset.sure) wipe(); else { b.dataset.sure = '1'; b.textContent = 'Toque de novo para apagar tudo'; } }
  });
  document.addEventListener('keydown', onKey);
  draw();
}

/* ---------------- início ---------------- */

applySettings();
render();
showSplash();
if (S.settings.lock && !sessionStorage.getItem('mare:unlocked')) showLock();

if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}

// Atualiza "ainda não marcado" e afins com o passar do tempo, sem atrapalhar quem está digitando.
setInterval(() => {
  const busy = document.activeElement?.matches?.('input, textarea, select') || curSheet || isFarolOpen() || ui.rec;
  if (!busy && route() === 'inicio') render();
}, 60000);
