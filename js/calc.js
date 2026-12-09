// Cálculos do Maré: doses do dia, dias de cuidado, resumo para consulta e padrões.

import { S, dayKey, addDays } from './store.js';
import { fmt, WD_FULL } from './ui.js';

export const parseKey = (k) => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); };

export function lastDays(n) {
  const out = [];
  for (let i = n - 1; i >= 0; i--) out.push(dayKey(addDays(new Date(), -i)));
  return out;
}

export function dosesOn(k) {
  const out = [];
  for (const m of S.meds) {
    for (const t of m.times) {
      const key = `${m.id}@${t}`;
      out.push({ med: m, time: t, key, taken: S.doses[k]?.[key] || null });
    }
  }
  return out.sort((a, b) => a.time.localeCompare(b.time));
}

export const isPast = (t) => {
  const [h, m] = t.split(':').map(Number);
  const n = new Date();
  return n.getHours() * 60 + n.getMinutes() > h * 60 + m;
};

/** Um dia "de cuidado" é qualquer dia com qualquer gesto: registro, remédio, o básico, um escrito. */
export function caredOn(k) {
  if (S.checkins[k]) return true;
  if (S.doses[k] && Object.keys(S.doses[k]).length) return true;
  const e = S.essentials[k];
  if (e && Object.values(e).includes('feito')) return true;
  const l = S.lightDone[k];
  if (l && Object.values(l).includes('feito')) return true;
  return S.journal.some((j) => dayKey(new Date(j.at)) === k);
}

export function month() {
  const t = new Date();
  const first = new Date(t.getFullYear(), t.getMonth(), 1);
  const last = new Date(t.getFullYear(), t.getMonth() + 1, 0).getDate();
  const days = [];
  for (let d = 1; d <= last; d++) {
    const k = dayKey(new Date(t.getFullYear(), t.getMonth(), d));
    days.push({ k, d, future: d > t.getDate(), today: d === t.getDate(), cared: d <= t.getDate() && caredOn(k) });
  }
  return { offset: first.getDay(), days, cared: days.filter((x) => x.cared).length };
}

export function monthCravings() {
  const t = new Date();
  const list = S.cravings.filter((c) => { const d = new Date(c.at); return d.getMonth() === t.getMonth() && d.getFullYear() === t.getFullYear(); });
  return { total: list.length, crossed: list.filter((c) => c.outcome !== 'recaida').length, relapses: list.filter((c) => c.outcome === 'recaida').length };
}

export function lastRelapse() {
  const r = S.cravings.filter((c) => c.outcome === 'recaida').map((c) => new Date(c.at)).sort((a, b) => b - a)[0];
  if (!r) return null;
  const a = new Date(r); a.setHours(0, 0, 0, 0);
  const b = new Date(); b.setHours(0, 0, 0, 0);
  return Math.round((b - a) / 864e5);
}

export function summary(n) {
  const keys = lastDays(n);
  const today = dayKey();
  const cks = keys.map((k) => S.checkins[k]).filter(Boolean);
  const avg = (f) => { const v = cks.map((c) => c[f]).filter((x) => x != null); return v.length ? v.reduce((a, b) => a + b, 0) / v.length : null; };

  let expected = 0; let taken = 0; let fullDays = 0;
  for (const k of keys) {
    const ds = dosesOn(k).filter((d) => k !== today || isPast(d.time) || d.taken);
    const t = ds.filter((d) => d.taken).length;
    expected += ds.length; taken += t;
    if (ds.length && t === ds.length) fullDays++;
  }

  const since = addDays(new Date(), -(n - 1)); since.setHours(0, 0, 0, 0);
  const inRange = (iso) => new Date(iso) >= since;
  const cr = S.cravings.filter((c) => inRange(c.at));
  const trig = {};
  cr.forEach((c) => (c.triggers || []).forEach((t) => { trig[t] = (trig[t] || 0) + 1; }));
  cks.forEach((c) => (c.pesou || []).forEach((t) => { trig[t] = (trig[t] || 0) + 1; }));

  const now = new Date();
  return {
    n,
    days: cks.length,
    humor: avg('humor'), ansiedade: avg('ansiedade'), sono: avg('sono'), energia: avg('energia'), vontade: avg('vontade'),
    expected, taken, fullDays,
    cravings: cr.length,
    crossed: cr.filter((c) => c.outcome !== 'recaida').length,
    relapses: cr.filter((c) => c.outcome === 'recaida').length,
    topTrig: Object.entries(trig).sort((a, b) => b[1] - a[1]).slice(0, 4).map((x) => x[0]),
    se: [...new Set(keys.flatMap((k) => S.sideEffects[k] || []))],
    shared: S.journal.filter((j) => j.share && j.text && inRange(j.at)),
    evDone: S.events.filter((e) => e.done && inRange(e.date)).length,
    next: S.events.filter((e) => !e.done && new Date(e.date) > now).sort((a, b) => new Date(a.date) - new Date(b.date))[0] || null,
    essDays: keys.filter((k) => S.essentials[k] && Object.values(S.essentials[k]).includes('feito')).length,
    sos: S.sos.filter((x) => inRange(x.at)).length,
  };
}

const joinWd = (idx) => {
  const names = idx.map((i) => (i === 0 || i === 6 ? 'aos ' : 'às ') + WD_FULL[i].replace('-feira', '') + 's');
  return names.length > 1 ? `${names.slice(0, -1).join(', ')} e ${names.at(-1)}` : names[0];
};

export function patterns(n = 30) {
  const list = lastDays(n).map((k) => ({ k, c: S.checkins[k], wd: parseKey(k).getDay() })).filter((x) => x.c);
  const m = (arr, f) => { const v = arr.map((x) => x.c[f]).filter((y) => y != null); return v.length ? v.reduce((a, b) => a + b, 0) / v.length : null; };
  const out = [];

  const bad = list.filter((x) => x.c.sono <= 2);
  const good = list.filter((x) => x.c.sono >= 4);
  if (bad.length >= 2 && good.length >= 2) {
    const a = m(bad, 'ansiedade'); const b = m(good, 'ansiedade');
    if (a - b >= 0.7) out.push({ id: 'sono', text: `Depois de noites mal dormidas, sua ansiedade fica mais alta: ${fmt(a)} contra ${fmt(b)} nas noites boas.` });
  }

  const byWd = Array.from({ length: 7 }, (_, wd) => m(list.filter((x) => x.wd === wd), 'vontade') || 0);
  const all = m(list, 'vontade') || 0;
  const max = Math.max(...byWd);
  const top = byWd.map((v, i) => [v, i]).filter(([v]) => v >= all + 0.6 && v >= max - 0.4).map(([, i]) => i);
  if (top.length && top.length < 4) out.push({ id: 'wd', text: `Sua vontade costuma subir ${joinWd(top)}. Vale combinar algo para esses dias.` });

  return { out, byWd, all, count: list.length };
}
