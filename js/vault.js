// Cofre e bloqueio do app: PIN → chave AES-GCM (PBKDF2). Nada sai do aparelho.

const enc = new TextEncoder();
const dec = new TextDecoder();
const b64 = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf)));
const unb64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));

async function keyFrom(pin, salt) {
  const base = await crypto.subtle.importKey('raw', enc.encode(pin), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt, iterations: 150000, hash: 'SHA-256' },
    base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt'],
  );
}

async function seal(key, obj) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const data = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, enc.encode(JSON.stringify(obj)));
  return { iv: b64(iv), data: b64(data) };
}

async function open(key, box) {
  const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(box.iv) }, key, unb64(box.data));
  return JSON.parse(dec.decode(plain));
}

/** Cria um "selo" de PIN: guarda sal + um valor de prova cifrado. */
export async function makePin(pin) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const key = await keyFrom(pin, salt);
  return { salt: b64(salt), proof: await seal(key, 'ok') };
}

/** Confere o PIN. Devolve a chave quando certo, null quando errado. */
export async function unlock(pin, rec) {
  try {
    const key = await keyFrom(pin, unb64(rec.salt));
    return (await open(key, rec.proof)) === 'ok' ? key : null;
  } catch { return null; }
}

const VKEY = 'mare:vault';

export async function readVault(key) {
  const raw = localStorage.getItem(VKEY);
  if (!raw) return [];
  try { return await open(key, JSON.parse(raw)); } catch { return []; }
}

export async function writeVault(key, entries) {
  localStorage.setItem(VKEY, JSON.stringify(await seal(key, entries)));
}

/* ---------- áudios do diário (IndexedDB, ficam no aparelho) ---------- */

function db() {
  return new Promise((res, rej) => {
    const r = indexedDB.open('mare-audio', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('clips');
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error);
  });
}

export async function putAudio(id, blob) {
  const d = await db();
  return new Promise((res, rej) => {
    const tx = d.transaction('clips', 'readwrite');
    tx.objectStore('clips').put(blob, id);
    tx.oncomplete = res; tx.onerror = () => rej(tx.error);
  });
}

export async function getAudio(id) {
  const d = await db();
  return new Promise((res) => {
    const r = d.transaction('clips').objectStore('clips').get(id);
    r.onsuccess = () => res(r.result || null);
    r.onerror = () => res(null);
  });
}
