'use strict';

/* =========================================================
   Sıradaki — bölümler, sıralı listeler, tarihler ve takvim
   Tüm veriler tarayıcıda (localStorage) saklanır.
   ========================================================= */

/* ---------- Sabitler ---------- */
const STORE_KEY = 'siradaki:v1';
const APP_VERSION = '1.6.0'; // sw.js'teki VERSION ile aynı olmalı

const TYPES = {
  book:  { label: 'Kitap',       emoji: '📚', search: 'book',  progress: 'Sayfa', placeholder: 'Kitap adını yaz, Enter’a bas…' },
  movie: { label: 'Film / Dizi', emoji: '🎬', search: 'movie', progress: 'Bölüm', placeholder: 'Film ya da dizi adını yaz…' },
  test:  { label: 'Test kitabı', emoji: '📝', search: 'book',  progress: 'Test',  placeholder: 'Test kitabının adını yaz…' },
  other: { label: 'Genel',       emoji: '📌', search: 'any',   progress: 'Adım',  placeholder: 'Yeni bir şey ekle…' },
};

const COLORS = ['#5b4cf0', '#e5484d', '#f59e0b', '#12a594', '#0b84d8', '#d6409f', '#8e4ec6', '#64748b'];
const NOTE_COLORS = ['', '#f5c542', '#ff9f43', '#ff7ab6', '#a78bfa', '#4aa8ff', '#3dd68c'];
const EMOJIS = ['📚', '🎬', '📝', '📺', '🎮', '🎧', '🎵', '🎨', '✈️', '🍳', '🏋️', '🌱', '💼', '🧩', '⭐', '📌'];
const MONTHS = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
const MONTHS_SHORT = ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara'];
const WEEKDAYS = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'];
const WEEKDAYS_LONG = ['Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi', 'Pazar'];

const ICON = {
  grip: '<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><circle cx="9" cy="6" r="1.6"/><circle cx="15" cy="6" r="1.6"/><circle cx="9" cy="12" r="1.6"/><circle cx="15" cy="12" r="1.6"/><circle cx="9" cy="18" r="1.6"/><circle cx="15" cy="18" r="1.6"/></svg>',
  check: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
  edit: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/></svg>',
  close: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  left: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"/></svg>',
  list: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M8 6h13M8 12h13M8 18h13M3.5 6h.01M3.5 12h.01M3.5 18h.01"/></svg>',
  shelf: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 21h20"/><rect x="4" y="5" width="4" height="16" rx="1"/><rect x="9" y="8" width="4" height="13" rx="1"/><path d="M15.2 9.3l3.8-1 3 12-3.8 1z"/></svg>',
  right: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18l6-6-6-6"/></svg>',
};

/* ---------- Yardımcılar ---------- */
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}
function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
function safeImg(u) {
  return typeof u === 'string' && /^(https?:\/\/|data:image\/)/i.test(u) ? u : '';
}
function safeColor(c) {
  return typeof c === 'string' && /^#[0-9a-f]{3,8}$/i.test(c) ? c : COLORS[0];
}
function lower(s) {
  return String(s || '').toLocaleLowerCase('tr');
}
function initials(title) {
  const w = String(title || '?').trim().split(/\s+/).filter(Boolean);
  return ((w[0]?.[0] || '?') + (w[1]?.[0] || '')).toLocaleUpperCase('tr');
}

/* ---------- Tarih ---------- */
const pad = (n) => String(n).padStart(2, '0');
function toISO(d) {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}
function parseISO(s) {
  const [y, m, d] = s.split('-').map(Number);
  return new Date(y, m - 1, d);
}
function todayISO() {
  return toISO(new Date());
}
function addDays(iso, n) {
  const d = parseISO(iso);
  d.setDate(d.getDate() + n);
  return toISO(d);
}
function daysBetween(a, b) {
  return Math.round((parseISO(b) - parseISO(a)) / 86400000);
}
function fmtDate(iso, withYear) {
  const d = parseISO(iso);
  const sameYear = d.getFullYear() === new Date().getFullYear();
  return `${d.getDate()} ${MONTHS_SHORT[d.getMonth()]}${withYear || !sameYear ? ' ' + d.getFullYear() : ''}`;
}
function fmtLong(iso) {
  const d = parseISO(iso);
  return `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}, ${WEEKDAYS_LONG[(d.getDay() + 6) % 7]}`;
}
function dueInfo(due) {
  const n = daysBetween(todayISO(), due);
  if (n < 0) return { cls: 'overdue', text: `${-n} gün gecikti` };
  if (n === 0) return { cls: 'today', text: 'Bugün' };
  if (n === 1) return { cls: 'soon', text: 'Yarın' };
  if (n <= 7) return { cls: 'soon', text: `${n} gün kaldı` };
  return { cls: '', text: fmtDate(due) };
}

/* ---------- Durum ---------- */
function defaultState() {
  const now = Date.now();
  return {
    version: 1,
    collections: [
      { id: uid(), name: 'Okumak istediğim kitaplar', emoji: '📚', color: COLORS[0], type: 'book', createdAt: now },
      { id: uid(), name: 'İzlenecek filmler', emoji: '🎬', color: COLORS[1], type: 'movie', createdAt: now },
      { id: uid(), name: 'Çözülecek test kitapları', emoji: '📝', color: COLORS[3], type: 'test', createdAt: now },
    ],
    items: [],
    notes: [],
    settings: { theme: 'system', autoCover: true },
  };
}

function load() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (raw) {
      const s = JSON.parse(raw);
      if (s && Array.isArray(s.collections) && Array.isArray(s.items)) {
        s.settings = { theme: 'system', autoCover: true, ...(s.settings || {}) };
        if (!Array.isArray(s.notes)) s.notes = [];
        return s;
      }
    }
  } catch (e) { /* bozuk veri ya da erişim yok: varsayılanla başla */ }
  return defaultState();
}

/* ---------- Kalıcı depolama ----------
   Veriler iki yere yazılır: localStorage (asıl) + IndexedDB (yedek kopya).
   Biri silinirse diğerinden geri yüklenir. Ayrıca tarayıcıdan
   "kalıcı depolama" izni istenir; böylece yer açmak için silinmez. */
function idb(mode, fn) {
  return new Promise((resolve, reject) => {
    if (!('indexedDB' in window)) { reject(new Error('IndexedDB yok')); return; }
    const open = indexedDB.open('siradaki', 1);
    open.onupgradeneeded = () => open.result.createObjectStore('kv');
    open.onerror = () => reject(open.error);
    open.onsuccess = () => {
      const db = open.result;
      const tx = db.transaction('kv', mode);
      const req = fn(tx.objectStore('kv'));
      tx.oncomplete = () => { db.close(); resolve(req?.result); };
      tx.onerror = tx.onabort = () => { db.close(); reject(tx.error); };
    };
  });
}
const idbGet = () => idb('readonly', (s) => s.get(STORE_KEY));
const idbSet = (value) => idb('readwrite', (s) => s.put(value, STORE_KEY));
let mirrorReady = false; // yedek kopya kontrol edilmeden üzerine yazma

function save() {
  const json = JSON.stringify(state);
  if (mirrorReady) idbSet(json).catch(() => {});
  try {
    localStorage.setItem(STORE_KEY, json);
    return true;
  } catch (e) {
    toast('Kaydedilemedi: depolama dolmuş olabilir. Yüklediğin büyük resimleri kaldırmayı dene.');
    return false;
  }
}

function isValidData(s) {
  return s && Array.isArray(s.collections) && Array.isArray(s.items);
}

async function initStorage(hadLocal) {
  if (!hadLocal) {
    try {
      const raw = await idbGet();
      const s = raw && JSON.parse(raw);
      if (isValidData(s)) {
        state = { ...s, settings: { ...defaultState().settings, ...(s.settings || {}) } };
        applyTheme();
        render();
        toast('Verilerin yedek kopyadan geri yüklendi');
      }
    } catch (e) { /* yedek kopya yok */ }
  }
  mirrorReady = true;
  save();
  try {
    if (navigator.storage?.persist) {
      ui.persisted = (await navigator.storage.persisted()) || (await navigator.storage.persist());
    }
  } catch (e) { ui.persisted = false; }
}

const hadLocalData = (() => {
  try { return localStorage.getItem(STORE_KEY) !== null; } catch (e) { return false; }
})();
let state = load();
const ui = {
  query: '',
  sort: 'manual',
  showDone: false,
  calMonth: null,
  calSelected: todayISO(),
  calHidden: new Set(),
  lastCollection: null,
  persisted: null,
};

const getCol = (id) => state.collections.find((c) => c.id === id);
const getItem = (id) => state.items.find((i) => i.id === id);
const typeOf = (col) => TYPES[col?.type] || TYPES.other;
function itemsOf(cid) {
  return state.items.filter((i) => i.collectionId === cid).sort((a, b) => a.order - b.order);
}
function nextOrder(cid) {
  return state.items.filter((i) => i.collectionId === cid).reduce((m, i) => Math.max(m, i.order), -1) + 1;
}

/* ---------- Kapak arama (anahtarsız, açık API'ler) ---------- */
async function getJSON(url) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), 8000);
  try {
    const r = await fetch(url, { signal: ctrl.signal });
    if (!r.ok) throw new Error(r.status);
    return await r.json();
  } finally {
    clearTimeout(t);
  }
}

// Vikipedi'de arar; sayfanın ana görseli (filmlerde genelde afiş) kapak olarak gelir.
function searchWikipedia(lang, text) {
  const url = `https://${lang}.wikipedia.org/w/api.php?action=query&format=json&origin=*`
    + `&generator=search&gsrsearch=${encodeURIComponent(text)}&gsrlimit=8`
    + `&prop=pageimages%7Cdescription&piprop=thumbnail&pithumbsize=500&pilicense=any`;
  return getJSON(url).then((j) =>
    Object.values(j.query?.pages || {})
      .sort((a, b) => a.index - b.index)
      .filter((p) => p.thumbnail?.source && !/\.svg/i.test(p.thumbnail.source)) // logo/şemaları atla
      .map((p) => ({ title: p.title, sub: p.description || 'Vikipedi', img: p.thumbnail.source })));
}

async function searchCovers(query, kind) {
  const q = encodeURIComponent(query.trim());
  if (!q) return [];
  const jobs = [];
  if (kind === 'movie' || kind === 'any') {
    jobs.push(getJSON(`https://itunes.apple.com/search?term=${q}&media=movie&entity=movie&limit=12`).then((j) =>
      (j.results || []).filter((r) => r.artworkUrl100).map((r) => ({
        title: r.trackName, sub: [(r.releaseDate || '').slice(0, 4), 'Film'].filter(Boolean).join(' · '),
        img: r.artworkUrl100.replace(/\d+x\d+bb/, '600x600bb'),
      }))));
    jobs.push(searchWikipedia('en', `${query.trim()} film`));
    jobs.push(searchWikipedia('tr', `${query.trim()} film`));
    jobs.push(getJSON(`https://itunes.apple.com/search?term=${q}&media=tvShow&entity=tvSeason&limit=6`).then((j) =>
      (j.results || []).filter((r) => r.artworkUrl100).map((r) => ({
        title: r.collectionName, sub: 'Dizi',
        img: r.artworkUrl100.replace(/\d+x\d+bb/, '600x600bb'),
      }))));
  }
  if (kind === 'book' || kind === 'any') {
    jobs.push(getJSON(`https://www.googleapis.com/books/v1/volumes?q=${q}&maxResults=16&printType=books`).then((j) =>
      (j.items || []).map((it) => it.volumeInfo || {}).filter((v) => v.imageLinks?.thumbnail).map((v) => ({
        title: v.title, sub: (v.authors || []).join(', '),
        img: v.imageLinks.thumbnail.replace(/^http:/, 'https:').replace('&edge=curl', ''),
      }))));
    jobs.push(getJSON(`https://openlibrary.org/search.json?q=${q}&limit=10&fields=title,author_name,cover_i`).then((j) =>
      (j.docs || []).filter((d) => d.cover_i).map((d) => ({
        title: d.title, sub: (d.author_name || []).slice(0, 2).join(', '),
        img: `https://covers.openlibrary.org/b/id/${d.cover_i}-M.jpg`,
      }))));
  }
  const settled = await Promise.allSettled(jobs);
  const seen = new Set();
  return settled.flatMap((s) => (s.status === 'fulfilled' ? s.value : [])).filter((r) => {
    if (seen.has(r.img)) return false;
    seen.add(r.img);
    return true;
  });
}

function autoCover(item) {
  const col = getCol(item.collectionId);
  if (!state.settings.autoCover || !col || col.type === 'other') return;
  searchCovers(item.title, typeOf(col).search).then((res) => {
    const live = getItem(item.id);
    if (!res.length || !live || live.image) return;
    live.image = res[0].img;
    save();
    refresh();
    localizeCovers();
  }).catch(() => {});
}

// İnternetteki kapağı indirip küçültür ve uygulamanın içine kaydedilecek hale getirir.
// Böylece kapak her seferinde internetten yüklenmez, anında görünür (çevrimdışı da).
async function toLocalImage(url, max = 360) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), 12000);
  try {
    const r = await fetch(url, { mode: 'cors', signal: ctrl.signal, referrerPolicy: 'no-referrer' });
    if (!r.ok) throw new Error(r.status);
    const blob = await r.blob();
    if (!blob.type.startsWith('image/')) throw new Error('resim değil');
    return await readImageFile(blob, max);
  } finally {
    clearTimeout(t);
  }
}

// İnternet bağlantılı kapakları sırayla uygulamanın içine alır.
const coverFailed = new Set();
let localizing = false;
let localizeAgain = false;
async function localizeCovers() {
  if (localizing) { localizeAgain = true; return; }
  localizing = true;
  try {
    do {
      localizeAgain = false;
      for (const it of [...state.items]) {
        const url = it.image;
        if (!/^https?:\/\//i.test(url || '') || coverFailed.has(url)) continue;
        try {
          const data = await toLocalImage(url);
          const live = getItem(it.id);
          if (live && live.image === url) { live.image = data; save(); }
        } catch (e) {
          coverFailed.add(url); // izin vermeyen site: önbellekten gösterilmeye devam eder
        }
      }
    } while (localizeAgain);
  } finally {
    localizing = false;
  }
}

function readImageFile(file, max = 420) {
  return new Promise((resolve, reject) => {
    const fr = new FileReader();
    fr.onerror = reject;
    fr.onload = () => {
      const img = new Image();
      img.onerror = reject;
      img.onload = () => {
        const scale = Math.min(1, max / Math.max(img.width, img.height));
        const cv = document.createElement('canvas');
        cv.width = Math.round(img.width * scale);
        cv.height = Math.round(img.height * scale);
        cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);
        resolve(cv.toDataURL('image/jpeg', 0.82));
      };
      img.src = fr.result;
    };
    fr.readAsDataURL(file);
  });
}

/* ---------- Yönlendirme ---------- */
const app = $('#app');

function currentRoute() {
  const parts = (location.hash.slice(1) || '/').split('/').filter(Boolean);
  if (parts[0] === 'c' && parts[1]) return { name: 'collection', id: parts[1] };
  if (parts[0] === 'takvim') return { name: 'calendar' };
  if (parts[0] === 'notlar') return { name: 'notes' };
  return { name: 'home' };
}

function render() {
  const r = currentRoute();
  if (!Array.isArray(state.notes)) state.notes = [];
  const tab = r.name === 'calendar' || r.name === 'notes' ? r.name : 'home';
  $$('.tabs a').forEach((a) => a.classList.toggle('active', a.dataset.tab === tab));
  if (r.name === 'collection') renderCollection(r.id);
  else if (r.name === 'calendar') renderCalendar();
  else if (r.name === 'notes') renderNotes();
  else renderHome();
}

// Sayfanın tamamını yeniden çizmeden güncelle (arama kutusu odağı korunur)
function refresh() {
  const r = currentRoute();
  if (r.name === 'collection' && $('#list-area')) updateCollectionList(r.id);
  else if (r.name === 'notes' && $('#notes-area')) updateNotes();
  else render();
}

window.addEventListener('hashchange', () => {
  closeModal();
  ui.query = '';
  render();
  window.scrollTo(0, 0);
});

/* ---------- Ana sayfa ---------- */
function renderHome() {
  const today = todayISO();
  const pending = state.items.filter((i) => !i.done && getCol(i.collectionId));
  const dated = pending.filter((i) => i.due).sort((a, b) => a.due.localeCompare(b.due));
  const overdue = dated.filter((i) => i.due < today).length;
  const week = dated.filter((i) => { const n = daysBetween(today, i.due); return n >= 0 && n <= 7; }).length;
  const upcoming = dated.filter((i) => daysBetween(today, i.due) <= 14).slice(0, 6);

  app.innerHTML = `
    <section class="hero">
      <div>
        <h1>Hoş geldin 👋</h1>
        <p class="muted">${fmtLong(today)}</p>
      </div>
      <div class="stats">
        <div class="stat"><b>${pending.length}</b><span>bekleyen</span></div>
        <div class="stat ${week ? 'warn' : ''}"><b>${week}</b><span>7 gün içinde</span></div>
        <div class="stat ${overdue ? 'danger' : ''}"><b>${overdue}</b><span>gecikmiş</span></div>
      </div>
    </section>

    ${upcoming.length ? `
    <section class="block">
      <div class="section-head">
        <h2>Yaklaşan bitiş tarihleri</h2>
        <a class="link" href="#/takvim">Takvimde gör →</a>
      </div>
      <ul class="mini-list">${upcoming.map(miniRow).join('')}</ul>
    </section>` : ''}

    <section class="block">
      <div class="section-head"><h2>Bölümler</h2></div>
      <div class="grid">
        ${state.collections.map(collectionCard).join('')}
        <button class="card add-card" data-action="new-collection">
          <span class="plus">+</span><span>Yeni bölüm</span>
        </button>
      </div>
    </section>`;
}

function miniRow(i) {
  const c = getCol(i.collectionId);
  const d = dueInfo(i.due);
  return `
    <li>
      <button class="mini" data-action="edit-item" data-id="${i.id}" style="--c:${safeColor(c.color)}">
        <span class="dot"></span>
        <span class="mini-title">${esc(i.title)}</span>
        <span class="mini-col">${esc(c.emoji)} ${esc(c.name)}</span>
        <span class="chip due ${d.cls}">${d.text}</span>
      </button>
    </li>`;
}

function collectionCard(c) {
  const its = itemsOf(c.id);
  const done = its.filter((i) => i.done).length;
  const pct = its.length ? Math.round((done / its.length) * 100) : 0;
  const next = its.find((i) => !i.done);
  const covers = its.filter((i) => !i.done && safeImg(i.image)).slice(0, 3);
  return `
    <a class="card col-card" href="#/c/${c.id}" style="--c:${safeColor(c.color)}">
      <div class="col-card-top">
        <span class="col-emoji">${esc(c.emoji)}</span>
        <div class="cover-stack">${covers.map((i) => `<img src="${esc(i.image)}" alt="" referrerpolicy="no-referrer">`).join('')}</div>
      </div>
      <h3>${esc(c.name)}</h3>
      <p class="muted small">${its.length ? `${done} / ${its.length} tamamlandı` : 'Henüz boş — ilk öğeni ekle'}</p>
      <div class="bar"><span style="width:${pct}%"></span></div>
      ${next ? `<p class="next small"><span class="muted">Sıradaki:</span> ${esc(next.title)}</p>` : ''}
    </a>`;
}

/* ---------- Bölüm (liste) sayfası ---------- */
function renderCollection(id) {
  const c = getCol(id);
  if (!c) { location.hash = '#/'; return; }
  ui.lastCollection = id;
  const t = typeOf(c);

  app.innerHTML = `
    <section class="col-head" style="--c:${safeColor(c.color)}">
      <a href="#/" class="back">${ICON.left} Bölümler</a>
      <div class="col-title">
        <span class="col-emoji big">${esc(c.emoji)}</span>
        <div class="col-title-text">
          <h1>${esc(c.name)}</h1>
          <p class="muted small" id="col-summary"></p>
        </div>
        <button class="icon-btn" data-action="edit-collection" data-id="${c.id}" title="Bölümü düzenle" aria-label="Bölümü düzenle">${ICON.edit}</button>
      </div>
      <div class="bar"><span id="col-bar"></span></div>
    </section>

    <form class="quick-add" id="quick-add" autocomplete="off">
      <input name="title" placeholder="${esc(t.placeholder)}" maxlength="200" aria-label="Hızlı ekle">
      <button type="submit" class="btn primary">Ekle</button>
      <button type="button" class="btn" data-action="new-item" data-col="${c.id}">Ayrıntılı…</button>
    </form>

    <div class="toolbar">
      <input type="search" id="search" placeholder="Bu bölümde ara…" aria-label="Ara">
      <select id="sort" aria-label="Sıralama">
        <option value="manual">Benim sıram</option>
        <option value="due">Bitiş tarihine göre</option>
        <option value="name">İsme göre (A–Z)</option>
      </select>
      <div class="view-seg" role="group" aria-label="Görünüm">
        <button type="button" data-action="set-view" data-view="list" title="Liste görünümü" aria-label="Liste görünümü">${ICON.list}</button>
        <button type="button" data-action="set-view" data-view="shelf" title="Raf görünümü" aria-label="Raf görünümü">${ICON.shelf}</button>
      </div>
    </div>

    <div id="list-area"></div>`;

  $('#sort').value = ui.sort;
  $('#search').value = ui.query;

  $('#quick-add').addEventListener('submit', (e) => {
    e.preventDefault();
    const input = e.target.title;
    const title = input.value.trim();
    if (!title) { input.focus(); return; }
    const item = {
      id: uid(), collectionId: c.id, title, image: '', due: '', note: '',
      current: 0, total: 0, rating: 0, done: false, doneAt: null,
      order: nextOrder(c.id), createdAt: Date.now(),
    };
    state.items.push(item);
    save();
    input.value = '';
    updateCollectionList(c.id);
    autoCover(item);
  });
  $('#search').addEventListener('input', (e) => { ui.query = e.target.value; updateCollectionList(c.id); });
  $('#sort').addEventListener('change', (e) => { ui.sort = e.target.value; updateCollectionList(c.id); });

  updateCollectionList(c.id);
}

function updateCollectionList(cid) {
  const c = getCol(cid);
  if (!c) return;
  const all = itemsOf(cid);
  const pending = all.filter((i) => !i.done);
  const done = all.filter((i) => i.done).sort((a, b) => (b.doneAt || 0) - (a.doneAt || 0));
  const rank = new Map(pending.map((i, n) => [i.id, n + 1]));

  const q = lower(ui.query.trim());
  const match = (i) => !q || lower(i.title).includes(q) || lower(i.note).includes(q);
  let view = pending.filter(match);
  if (ui.sort === 'due') view = [...view].sort((a, b) => (a.due || '9999').localeCompare(b.due || '9999'));
  if (ui.sort === 'name') view = [...view].sort((a, b) => a.title.localeCompare(b.title, 'tr'));
  const doneView = done.filter(match);
  const shelf = c.view === 'shelf';
  const canDrag = ui.sort === 'manual' && !q && !shelf;
  $$('.view-seg button').forEach((b) => {
    const on = b.dataset.view === (shelf ? 'shelf' : 'list');
    b.classList.toggle('on', on);
    b.setAttribute('aria-pressed', on);
  });

  const pct = all.length ? Math.round((done.length / all.length) * 100) : 0;
  $('#col-summary').textContent = all.length
    ? `${pending.length} bekleyen · ${done.length} tamamlandı · %${pct}`
    : typeOf(c).label;
  $('#col-bar').style.width = pct + '%';

  let html = '';
  if (!all.length) {
    html = `<div class="empty">
      <div class="empty-emoji">${esc(c.emoji)}</div>
      <p><b>Bu bölüm henüz boş.</b></p>
      <p class="muted">Yukarıdaki kutuya bir isim yazıp Enter’a bas. ${c.type !== 'other' ? 'Kapağını internetten otomatik bulmaya çalışırım.' : ''}</p>
    </div>`;
  } else {
    if (view.length && shelf) {
      html += shelfHTML(view, (i) => rank.get(i.id));
    } else if (view.length) {
      html += `<ol class="list" id="pending-list" data-col="${cid}">${view.map((i) => itemRow(i, rank.get(i.id), canDrag)).join('')}</ol>`;
      if (!canDrag && ui.sort !== 'manual') html += `<p class="hint">Sürükleyerek sıralamak için “Benim sıram”ı seç.</p>`;
    } else if (pending.length) {
      html += `<p class="muted center pad">Aramana uyan bekleyen öğe yok.</p>`;
    } else {
      html += `<div class="empty small-empty"><div class="empty-emoji">🎉</div><p><b>Hepsi bitti!</b> Bu bölümde bekleyen bir şey kalmadı.</p></div>`;
    }
    if (doneView.length) {
      html += `
        <button class="done-toggle" data-action="toggle-show-done" aria-expanded="${ui.showDone}">
          <span>Tamamlananlar (${doneView.length})</span><span class="caret">${ui.showDone ? '▴' : '▾'}</span>
        </button>
        ${ui.showDone ? (shelf ? shelfHTML(doneView, () => null) : `<ol class="list done-list">${doneView.map((i) => itemRow(i, null, false)).join('')}</ol>`) : ''}`;
    }
  }
  $('#list-area').innerHTML = html;
  const list = $('#pending-list');
  if (list && canDrag) enableDrag(list);
}

function itemRow(i, num, canDrag) {
  const c = getCol(i.collectionId);
  const t = typeOf(c);
  const img = safeImg(i.image);
  const d = !i.done && i.due ? dueInfo(i.due) : null;
  const prog = i.total > 0 ? Math.min(100, Math.round(((i.current || 0) / i.total) * 100)) : null;
  const meta = [
    d ? `<span class="chip due ${d.cls}">📅 ${d.text}</span>` : '',
    i.done && i.doneAt ? `<span class="chip ok">✓ ${fmtDate(toISO(new Date(i.doneAt)))}</span>` : '',
    prog !== null ? `<span class="chip">${i.current || 0} / ${i.total} ${lower(t.progress)}</span>` : '',
    i.rating ? `<span class="chip stars-chip">${'★'.repeat(i.rating)}</span>` : '',
    i.note ? `<span class="note">${esc(i.note)}</span>` : '',
  ].join('');
  return `
    <li class="item ${i.done ? 'is-done' : ''} ${d?.cls === 'overdue' ? 'is-overdue' : ''}" data-id="${i.id}" style="--c:${safeColor(c.color)}">
      ${canDrag ? `<button class="handle" aria-label="Sırayı değiştirmek için sürükle" title="Sürükle">${ICON.grip}</button>` : '<span class="handle-spacer"></span>'}
      <span class="num">${num ?? ''}</span>
      <div class="cover">${img ? `<img src="${esc(img)}" alt="" referrerpolicy="no-referrer">` : `<span>${esc(initials(i.title))}</span>`}</div>
      <button class="item-body" data-action="edit-item" data-id="${i.id}">
        <span class="title">${esc(i.title)}</span>
        ${meta ? `<span class="meta">${meta}</span>` : ''}
        ${prog !== null ? `<span class="bar thin"><span style="width:${prog}%"></span></span>` : ''}
      </button>
      <button class="check ${i.done ? 'on' : ''}" data-action="toggle-done" data-id="${i.id}"
        aria-label="${i.done ? 'Tamamlanmadı olarak işaretle' : 'Tamamlandı olarak işaretle'}" title="${i.done ? 'Geri al' : 'Bitti'}">${ICON.check}</button>
    </li>`;
}

/* ---------- Raf görünümü ---------- */
function shelfHTML(items, numOf) {
  return `<ol class="shelf">${items.map((i) => shelfBook(i, numOf(i))).join('')}</ol>`;
}

function shelfBook(i, num) {
  const c = getCol(i.collectionId);
  const img = safeImg(i.image);
  const d = !i.done && i.due ? dueInfo(i.due) : null;
  const prog = i.total > 0 ? Math.min(100, Math.round(((i.current || 0) / i.total) * 100)) : null;
  const label = [num ? `${num}.` : '', i.title, d ? `(${d.text})` : '', i.done ? '(tamamlandı)' : ''].filter(Boolean).join(' ');
  const urgent = d && ['overdue', 'today', 'soon'].includes(d.cls);
  return `
    <li class="shelf-slot" style="--c:${safeColor(c.color)}">
      <button class="book ${i.done ? 'is-done' : ''}" data-action="edit-item" data-id="${i.id}" title="${esc(i.title)}" aria-label="${esc(label)}">
        <span class="book-cover">
          ${img ? `<img src="${esc(img)}" alt="" referrerpolicy="no-referrer" loading="lazy">` : `<span class="book-blank">${esc(i.title)}</span>`}
          ${num ? `<span class="book-num">${num}</span>` : ''}
          ${i.done ? `<span class="book-done">${ICON.check}</span>` : ''}
          ${urgent ? `<span class="book-due ${d.cls}">${esc(d.text)}</span>` : ''}
          ${prog !== null && !i.done ? `<span class="book-prog"><span style="width:${prog}%"></span></span>` : ''}
        </span>
        <span class="book-title">${esc(i.title)}</span>
      </button>
    </li>`;
}

/* ---------- Sürükle-bırak (fare + dokunmatik) ---------- */
function enableDrag(list) {
  list.addEventListener('pointerdown', (e) => {
    const handle = e.target.closest('.handle');
    if (!handle || e.button > 0) return;
    e.preventDefault();
    const li = handle.closest('.item');
    const rect = li.getBoundingClientRect();
    const offsetY = e.clientY - rect.top;
    const ph = document.createElement('li');
    ph.className = 'placeholder';
    ph.style.height = rect.height + 'px';
    li.after(ph);
    Object.assign(li.style, { position: 'fixed', left: rect.left + 'px', top: rect.top + 'px', width: rect.width + 'px', zIndex: 50 });
    li.classList.add('dragging');
    handle.setPointerCapture(e.pointerId);

    let lastY = e.clientY;
    let raf = 0;
    const scrollLoop = () => {
      const edge = 70;
      let dy = 0;
      if (lastY < edge) dy = -Math.ceil((edge - lastY) / 6);
      else if (lastY > innerHeight - edge) dy = Math.ceil((lastY - (innerHeight - edge)) / 6);
      if (dy) { window.scrollBy(0, dy); place(); }
      raf = requestAnimationFrame(scrollLoop);
    };
    const place = () => {
      li.style.top = lastY - offsetY + 'px';
      const siblings = $$('.item:not(.dragging)', list);
      const before = siblings.find((s) => {
        const r = s.getBoundingClientRect();
        return lastY < r.top + r.height / 2;
      });
      if (before) { if (before.previousElementSibling !== ph) list.insertBefore(ph, before); }
      else if (list.lastElementChild !== ph) list.appendChild(ph);
      renumber(list);
    };
    const move = (ev) => { lastY = ev.clientY; place(); };
    const up = () => {
      cancelAnimationFrame(raf);
      handle.removeEventListener('pointermove', move);
      handle.removeEventListener('pointerup', up);
      handle.removeEventListener('pointercancel', up);
      ph.replaceWith(li);
      ['position', 'left', 'top', 'width', 'zIndex'].forEach((p) => { li.style[p] = ''; });
      li.classList.remove('dragging');
      commitOrder(list);
    };
    handle.addEventListener('pointermove', move);
    handle.addEventListener('pointerup', up);
    handle.addEventListener('pointercancel', up);
    raf = requestAnimationFrame(scrollLoop);
  });
}

function renumber(list) {
  let n = 0;
  Array.from(list.children).forEach((el) => {
    if (el.classList.contains('placeholder')) { n++; return; }
    if (el.classList.contains('dragging')) return;
    $('.num', el).textContent = ++n;
  });
  const ph = $('.placeholder', list);
  const drag = $('.dragging', list);
  if (ph && drag) $('.num', drag).textContent = Array.from(list.children).filter((x) => !x.classList.contains('dragging')).indexOf(ph) + 1;
}

function commitOrder(list) {
  const cid = list.dataset.col;
  const ids = $$('.item', list).map((el) => el.dataset.id);
  const rest = itemsOf(cid).filter((i) => !ids.includes(i.id));
  ids.forEach((id, n) => { getItem(id).order = n; });
  rest.forEach((i, n) => { i.order = ids.length + n; });
  save();
  updateCollectionList(cid);
}

/* ---------- Takvim ---------- */
function renderCalendar() {
  if (!ui.calMonth) { const d = new Date(); ui.calMonth = { y: d.getFullYear(), m: d.getMonth() }; }
  const { y, m } = ui.calMonth;
  const today = todayISO();
  const first = new Date(y, m, 1);
  const offset = (first.getDay() + 6) % 7;
  const daysInMonth = new Date(y, m + 1, 0).getDate();
  const cellCount = Math.ceil((offset + daysInMonth) / 7) * 7;
  const start = toISO(new Date(y, m, 1 - offset));

  const visible = state.items.filter((i) => i.due && getCol(i.collectionId) && !ui.calHidden.has(i.collectionId));
  const byDay = {};
  visible.forEach((i) => { (byDay[i.due] ||= []).push(i); });
  Object.values(byDay).forEach((arr) => arr.sort((a, b) => a.done - b.done || a.title.localeCompare(b.title, 'tr')));

  let cells = '';
  for (let k = 0; k < cellCount; k++) {
    const iso = addDays(start, k);
    const inMonth = parseISO(iso).getMonth() === m;
    const list = byDay[iso] || [];
    const shown = list.slice(0, 3);
    const late = list.some((i) => !i.done && iso < today);
    cells += `
      <div class="day ${inMonth ? '' : 'out'} ${iso === today ? 'today' : ''} ${iso === ui.calSelected ? 'selected' : ''} ${late ? 'late' : ''}"
           data-action="select-day" data-day="${iso}" role="button" tabindex="0" aria-label="${fmtLong(iso)}, ${list.length} öğe">
        <span class="day-num">${parseISO(iso).getDate()}</span>
        <div class="day-items">
          ${shown.map((i) => `<span class="ev ${i.done ? 'done' : ''}" data-action="edit-item" data-id="${i.id}" style="--c:${safeColor(getCol(i.collectionId).color)}" title="${esc(i.title)}">${esc(i.title)}</span>`).join('')}
          ${list.length > 3 ? `<span class="more">+${list.length - 3}</span>` : ''}
        </div>
      </div>`;
  }

  const selItems = (byDay[ui.calSelected] || []);
  const monthPrefix = `${y}-${pad(m + 1)}`;
  const monthDays = Object.keys(byDay).filter((d) => d.startsWith(monthPrefix)).sort();
  const undated = state.items.filter((i) => !i.done && !i.due && getCol(i.collectionId)).length;

  app.innerHTML = `
    <section class="cal-head">
      <div class="cal-nav">
        <button class="icon-btn" data-action="cal-prev" aria-label="Önceki ay">${ICON.left}</button>
        <h1>${MONTHS[m]} <span class="muted">${y}</span></h1>
        <button class="icon-btn" data-action="cal-next" aria-label="Sonraki ay">${ICON.right}</button>
      </div>
      <button class="btn" data-action="cal-today">Bugün</button>
    </section>

    <div class="legend">
      ${state.collections.map((c) => `
        <button class="legend-chip ${ui.calHidden.has(c.id) ? 'off' : ''}" data-action="cal-toggle-col" data-id="${c.id}" style="--c:${safeColor(c.color)}" aria-pressed="${!ui.calHidden.has(c.id)}">
          <span class="dot"></span>${esc(c.emoji)} ${esc(c.name)}
        </button>`).join('')}
    </div>

    <div class="calendar">
      ${WEEKDAYS.map((w) => `<div class="wd">${w}</div>`).join('')}
      ${cells}
    </div>

    <section class="block day-panel">
      <div class="section-head">
        <h2>${fmtLong(ui.calSelected)}</h2>
        <button class="btn primary small" data-action="new-item" data-due="${ui.calSelected}">+ Bu güne ekle</button>
      </div>
      ${selItems.length
        ? `<ul class="agenda">${selItems.map(agendaRow).join('')}</ul>`
        : `<p class="muted">Bu güne bitecek bir şey yok.</p>`}
    </section>

    <section class="block">
      <div class="section-head"><h2>${MONTHS[m]} ayında bitecekler</h2></div>
      ${monthDays.length ? monthDays.map((d) => `
        <div class="agenda-day">
          <div class="agenda-date ${d === today ? 'is-today' : ''}"><b>${parseISO(d).getDate()}</b><span>${WEEKDAYS[(parseISO(d).getDay() + 6) % 7]}</span></div>
          <ul class="agenda">${byDay[d].map(agendaRow).join('')}</ul>
        </div>`).join('') : `<p class="muted">Bu ay için tarih verilmiş bir şey yok. Listelerindeki öğelere “bitiş tarihi” ekleyince burada görünür.</p>`}
      ${undated ? `<p class="hint">Tarihi olmayan ${undated} bekleyen öğen var.</p>` : ''}
    </section>`;
}

function agendaRow(i) {
  const c = getCol(i.collectionId);
  const d = !i.done ? dueInfo(i.due) : null;
  const img = safeImg(i.image);
  return `
    <li>
      <button class="agenda-row ${i.done ? 'is-done' : ''}" data-action="edit-item" data-id="${i.id}" style="--c:${safeColor(c.color)}">
        <span class="agenda-cover">${img ? `<img src="${esc(img)}" alt="" referrerpolicy="no-referrer">` : esc(c.emoji)}</span>
        <span class="agenda-text"><span class="title">${esc(i.title)}</span><span class="muted small">${esc(c.name)}</span></span>
        ${i.done ? '<span class="chip ok">✓ Bitti</span>' : `<span class="chip due ${d.cls}">${d.text}</span>`}
      </button>
    </li>`;
}

/* ---------- Notlar ---------- */
function noteDate(ts) {
  const d = new Date(ts);
  return toISO(d) === todayISO() ? `${pad(d.getHours())}:${pad(d.getMinutes())}` : fmtDate(toISO(d));
}

function renderNotes() {
  app.innerHTML = `
    <section class="notes-head">
      <div>
        <h1>Notlar</h1>
        <p class="muted small" id="notes-count"></p>
      </div>
      <button class="btn primary" data-action="new-note">+ Yeni not</button>
    </section>
    <div class="toolbar">
      <input type="search" id="note-search" placeholder="Notlarda ara…" aria-label="Notlarda ara">
    </div>
    <div id="notes-area"></div>`;
  const search = $('#note-search');
  search.value = ui.noteQuery || '';
  search.addEventListener('input', () => { ui.noteQuery = search.value; updateNotes(); });
  updateNotes();
}

function updateNotes() {
  const q = lower((ui.noteQuery || '').trim());
  const all = [...state.notes].sort((a, b) => b.updatedAt - a.updatedAt);
  const list = all.filter((n) => !q || lower(n.title).includes(q) || lower(n.text).includes(q));
  const pinned = list.filter((n) => n.pinned);
  const other = list.filter((n) => !n.pinned);
  $('#notes-count').textContent = all.length ? `${all.length} not` : '';

  let html = '';
  if (!all.length) {
    html = `<div class="empty">
      <div class="empty-emoji">🗒️</div>
      <p><b>Henüz not yok.</b></p>
      <p class="muted">Aklına gelenleri, ders notlarını, sevdiğin alıntıları buraya yaz.</p>
      <p class="empty-cta"><button class="btn primary" data-action="new-note">+ İlk notunu yaz</button></p>
    </div>`;
  } else if (!list.length) {
    html = '<p class="muted center pad">Aramana uyan not yok.</p>';
  } else {
    if (pinned.length) html += `<h2 class="notes-sub">📌 Sabitlenenler</h2><div class="notes-grid">${pinned.map(noteCard).join('')}</div>`;
    if (other.length) html += `${pinned.length ? '<h2 class="notes-sub">Diğer notlar</h2>' : ''}<div class="notes-grid">${other.map(noteCard).join('')}</div>`;
  }
  $('#notes-area').innerHTML = html;
}

function noteCard(n) {
  return `
    <button class="note-card ${n.color ? 'tinted' : ''}" data-action="edit-note" data-id="${n.id}" style="--n:${n.color ? safeColor(n.color) : '#6d5dfc'}">
      ${n.pinned ? '<span class="pin" title="Sabitlendi">📌</span>' : ''}
      ${n.title ? `<span class="note-title">${esc(n.title)}</span>` : ''}
      ${n.text ? `<span class="note-text">${esc(n.text)}</span>` : ''}
      <span class="note-date">${noteDate(n.updatedAt)}</span>
    </button>`;
}

function openNoteModal(id) {
  let note = id ? state.notes.find((n) => n.id === id) : null;
  if (id && !note) return;
  const draft = note
    ? { title: note.title, text: note.text, color: note.color, pinned: note.pinned }
    : { title: '', text: '', color: '', pinned: false };
  let dirty = false;
  let deleted = false;
  let timer = 0;

  // Yazdıkça otomatik kaydet
  const commit = () => {
    clearTimeout(timer);
    if (!dirty || deleted) return;
    dirty = false;
    if (!note) {
      if (!draft.title.trim() && !draft.text.trim()) return;
      note = { id: uid(), createdAt: Date.now(), updatedAt: Date.now(), ...draft };
      state.notes.push(note);
    } else {
      Object.assign(note, draft, { updatedAt: Date.now() });
    }
    save();
    const st = $('#note-status');
    if (st) st.textContent = '✓ Kaydedildi';
  };
  const change = () => {
    dirty = true;
    const st = $('#note-status');
    if (st) st.textContent = 'Kaydediliyor…';
    clearTimeout(timer);
    timer = setTimeout(commit, 400);
  };

  const html = `
    <div class="form note-form">
      <div class="modal-head">
        <h2>${note ? 'Not' : 'Yeni not'}</h2>
        <div class="head-actions">
          <button type="button" class="icon-btn pin-btn" id="note-pin" title="Sabitle" aria-label="Sabitle">📌</button>
          <button type="button" class="icon-btn" data-close aria-label="Kapat">${ICON.close}</button>
        </div>
      </div>
      <div class="modal-body">
        <input class="note-title-input" id="note-title" placeholder="Başlık" maxlength="120" aria-label="Başlık">
        <textarea class="note-textarea" id="note-text" placeholder="Notunu yaz…" aria-label="Not"></textarea>
        <div class="swatches" id="note-colors">
          ${NOTE_COLORS.map((c) => `<button type="button" class="swatch ${c ? '' : 'none'}" data-color="${c}" style="--c:${c || 'transparent'}" aria-label="${c ? 'Renk' : 'Renksiz'}"></button>`).join('')}
        </div>
      </div>
      <div class="modal-foot">
        ${note ? '<button type="button" class="btn danger ghost" id="note-del">Sil</button>' : ''}
        <span class="muted small note-status" id="note-status">${note ? 'Son düzenleme: ' + noteDate(note.updatedAt) : 'Yazdıkça kaydedilir'}</span>
        <span class="spacer"></span>
        <button type="button" class="btn primary" data-close>Bitti</button>
      </div>
    </div>`;

  openModal(html, (m) => {
    m.classList.add('note-modal');
    const title = $('#note-title', m);
    const text = $('#note-text', m);
    title.value = draft.title;
    text.value = draft.text;
    const drawLook = () => {
      m.classList.toggle('tinted', !!draft.color);
      m.style.setProperty('--n', draft.color || 'transparent');
      $$('#note-colors .swatch', m).forEach((b) => b.classList.toggle('on', b.dataset.color === draft.color));
      $('#note-pin', m).classList.toggle('on', draft.pinned);
      $('#note-pin', m).setAttribute('aria-pressed', String(draft.pinned));
    };
    drawLook();
    title.addEventListener('input', () => { draft.title = title.value; change(); });
    text.addEventListener('input', () => { draft.text = text.value; change(); });
    title.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); text.focus(); } });
    $('#note-colors', m).addEventListener('click', (e) => {
      const b = e.target.closest('[data-color]');
      if (!b) return;
      draft.color = b.dataset.color;
      drawLook();
      change();
    });
    $('#note-pin', m).addEventListener('click', () => {
      draft.pinned = !draft.pinned;
      drawLook();
      change();
    });
    $('#note-del', m)?.addEventListener('click', () => {
      deleted = true;
      const idx = state.notes.indexOf(note);
      const removed = note;
      if (idx >= 0) state.notes.splice(idx, 1);
      save();
      closeModal();
      toast('Not silindi', { label: 'Geri al', run: () => { state.notes.splice(idx, 0, removed); save(); refresh(); } });
    });
    (note ? text : title).focus();
  }, () => {
    commit();
    if (currentRoute().name === 'notes') refresh();
  });
}

/* ---------- Modal ---------- */
let modalOnClose = null;
function openModal(html, onMount, onClose) {
  modalOnClose = onClose || null;
  const root = $('#modal-root');
  root.innerHTML = `<div class="overlay"><div class="modal" role="dialog" aria-modal="true">${html}</div></div>`;
  const overlay = $('.overlay', root);
  const modal = $('.modal', root);
  let downOnOverlay = false;
  overlay.addEventListener('pointerdown', (e) => { downOnOverlay = e.target === overlay; });
  overlay.addEventListener('click', (e) => { if (downOnOverlay && e.target === overlay) closeModal(); });
  $$('[data-close]', modal).forEach((b) => b.addEventListener('click', closeModal));
  document.body.classList.add('modal-open');
  onMount?.(modal);
  return modal;
}
function closeModal() {
  const fn = modalOnClose;
  modalOnClose = null;
  $('#modal-root').innerHTML = '';
  document.body.classList.remove('modal-open');
  fn?.();
}

/* ---------- Öğe ekle / düzenle ---------- */
function openItemModal({ id, collectionId, due } = {}) {
  if (!state.collections.length) { toast('Önce bir bölüm oluşturmalısın.'); openCollectionModal(); return; }
  const existing = id ? getItem(id) : null;
  const startCol = existing?.collectionId
    || (getCol(collectionId) && collectionId)
    || (getCol(ui.lastCollection) && ui.lastCollection)
    || state.collections[0].id;
  const draft = existing
    ? { ...existing }
    : { title: '', image: '', due: due || '', note: '', current: 0, total: 0, rating: 0, done: false, collectionId: startCol };

  const html = `
    <form class="form" id="item-form" novalidate>
      <div class="modal-head">
        <h2>${existing ? 'Düzenle' : 'Yeni ekle'}</h2>
        <button type="button" class="icon-btn" data-close aria-label="Kapat">${ICON.close}</button>
      </div>
      <div class="modal-body">
        <div class="item-form-grid">
          <div class="cover-edit">
            <div class="cover-preview" id="cover-preview"></div>
            <div class="cover-actions">
              <button type="button" class="btn small" id="cover-search-btn">🔎 Kapak bul</button>
              <label class="btn small">📁 Yükle<input type="file" accept="image/*" id="cover-file" hidden></label>
              <button type="button" class="btn small" id="cover-url-btn">🔗 Bağlantı</button>
              <button type="button" class="btn small ghost" id="cover-clear">Kaldır</button>
            </div>
          </div>
          <div class="fields">
            <label class="field"><span>Ad</span><input name="title" maxlength="200" required></label>
            <label class="field"><span>Bölüm</span>
              <select name="collectionId">${state.collections.map((c) => `<option value="${c.id}">${esc(c.emoji)} ${esc(c.name)}</option>`).join('')}</select>
            </label>
            <div class="field"><span>Bitiş tarihi <small class="muted">(şu tarihe kadar bitecek)</small></span>
              <input type="date" name="due">
              <div class="quick-dates">
                <button type="button" data-days="0">Bugün</button>
                <button type="button" data-days="1">Yarın</button>
                <button type="button" data-days="7">1 hafta</button>
                <button type="button" data-days="30">1 ay</button>
                <button type="button" data-days="">Tarih yok</button>
              </div>
            </div>
            <div class="field"><span id="progress-label">İlerleme</span>
              <div class="progress-row">
                <input type="number" name="current" min="0" inputmode="numeric" aria-label="Yapılan">
                <span>/</span>
                <input type="number" name="total" min="0" inputmode="numeric" placeholder="toplam" aria-label="Toplam">
              </div>
            </div>
          </div>
        </div>

        <div class="search-panel" id="search-panel" hidden>
          <div class="search-row">
            <input type="search" id="cover-q" placeholder="Ne arayalım?">
            <button type="button" class="btn primary" id="cover-go">Ara</button>
          </div>
          <div class="results" id="cover-results"></div>
        </div>

        <label class="field"><span>Not</span><textarea name="note" rows="3" placeholder="Kim önerdi, nerede izlerim, hangi konulardan…"></textarea></label>
        <div class="field-row">
          <div class="field"><span>Puanın</span><div class="stars" id="stars">${[1, 2, 3, 4, 5].map((n) => `<button type="button" data-star="${n}" aria-label="${n} yıldız">★</button>`).join('')}</div></div>
          <label class="switch"><input type="checkbox" name="done"><span>Tamamlandı</span></label>
        </div>
      </div>
      <div class="modal-foot">
        ${existing ? '<button type="button" class="btn danger ghost" id="del-item">Sil</button>' : ''}
        <span class="spacer"></span>
        <button type="button" class="btn" data-close>Vazgeç</button>
        <button type="submit" class="btn primary">Kaydet</button>
      </div>
    </form>`;

  openModal(html, (m) => {
    const f = $('#item-form', m);
    f.title.value = draft.title;
    f.collectionId.value = draft.collectionId;
    f.due.value = draft.due || '';
    f.current.value = draft.current || '';
    f.total.value = draft.total || '';
    f.note.value = draft.note || '';
    f.done.checked = !!draft.done;

    const preview = $('#cover-preview', m);
    const drawCover = () => {
      const img = safeImg(draft.image);
      preview.innerHTML = img
        ? `<img src="${esc(img)}" alt="Kapak" referrerpolicy="no-referrer">`
        : `<span>${esc(initials(f.title.value || '?'))}</span><small>Kapak yok</small>`;
      preview.style.setProperty('--c', safeColor(getCol(f.collectionId.value)?.color));
    };
    const syncType = () => {
      const t = typeOf(getCol(f.collectionId.value));
      $('#progress-label', m).textContent = `İlerleme (${lower(t.progress)})`;
      drawCover();
    };
    syncType();
    f.collectionId.addEventListener('change', syncType);
    f.title.addEventListener('input', () => { if (!draft.image) drawCover(); });

    // yıldızlar
    const drawStars = () => $$('#stars button', m).forEach((b) => b.classList.toggle('on', +b.dataset.star <= draft.rating));
    drawStars();
    $('#stars', m).addEventListener('click', (e) => {
      const b = e.target.closest('[data-star]');
      if (!b) return;
      draft.rating = draft.rating === +b.dataset.star ? 0 : +b.dataset.star;
      drawStars();
    });

    // hızlı tarih
    $$('.quick-dates button', m).forEach((b) => b.addEventListener('click', () => {
      f.due.value = b.dataset.days === '' ? '' : addDays(todayISO(), +b.dataset.days);
    }));

    // kapak
    const panel = $('#search-panel', m);
    const qInput = $('#cover-q', m);
    const results = $('#cover-results', m);
    const runSearch = async () => {
      const q = qInput.value.trim();
      if (!q) { qInput.focus(); return; }
      results.innerHTML = '<p class="muted">Aranıyor…</p>';
      const list = await searchCovers(q, typeOf(getCol(f.collectionId.value)).search);
      if (!list.length) {
        results.innerHTML = '<p class="muted">Sonuç bulunamadı (ya da internet bağlantısı yok). Farklı bir yazımla dene veya resim yükle.</p>';
        return;
      }
      results.innerHTML = list.slice(0, 24).map((r, n) => `
        <button type="button" class="result" data-n="${n}" title="${esc(r.title)}">
          <img src="${esc(r.img)}" alt="" loading="lazy" referrerpolicy="no-referrer">
          <span class="r-title">${esc(r.title)}</span>
          <span class="r-sub">${esc(r.sub || '')}</span>
        </button>`).join('');
      results.onclick = (e) => {
        const b = e.target.closest('.result');
        if (!b) return;
        const r = list[+b.dataset.n];
        draft.image = r.img;
        if (!f.title.value.trim()) f.title.value = r.title;
        drawCover();
        panel.hidden = true;
      };
    };
    $('#cover-search-btn', m).addEventListener('click', () => {
      panel.hidden = !panel.hidden;
      if (!panel.hidden) {
        qInput.value = f.title.value.trim();
        if (qInput.value) runSearch(); else qInput.focus();
      }
    });
    $('#cover-go', m).addEventListener('click', runSearch);
    qInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); runSearch(); } });
    $('#cover-file', m).addEventListener('change', async (e) => {
      const file = e.target.files[0];
      if (!file) return;
      try { draft.image = await readImageFile(file); drawCover(); } catch { toast('Bu resim okunamadı.'); }
    });
    $('#cover-url-btn', m).addEventListener('click', () => {
      const u = prompt('Resim bağlantısını yapıştır (https://…):', draft.image && !draft.image.startsWith('data:') ? draft.image : '');
      if (u === null) return;
      if (u.trim() && !safeImg(u.trim())) { toast('Geçerli bir resim bağlantısı değil.'); return; }
      draft.image = u.trim();
      drawCover();
    });
    $('#cover-clear', m).addEventListener('click', () => { draft.image = ''; drawCover(); });

    // sil
    $('#del-item', m)?.addEventListener('click', () => { closeModal(); deleteItem(existing.id); });

    // kaydet
    f.addEventListener('submit', (e) => {
      e.preventDefault();
      const title = f.title.value.trim();
      if (!title) { f.title.focus(); f.title.classList.add('invalid'); return; }
      const colId = f.collectionId.value;
      const total = Math.max(0, parseInt(f.total.value, 10) || 0);
      const current = Math.max(0, parseInt(f.current.value, 10) || 0);
      const done = f.done.checked;
      const data = {
        title, collectionId: colId, image: draft.image, due: f.due.value || '',
        note: f.note.value.trim(), total, current: total ? Math.min(current, total) : current,
        rating: draft.rating, done,
      };
      if (existing) {
        if (existing.collectionId !== colId) data.order = nextOrder(colId);
        if (done && !existing.done) data.doneAt = Date.now();
        if (!done) data.doneAt = null;
        Object.assign(existing, data);
      } else {
        state.items.push({ id: uid(), ...data, doneAt: done ? Date.now() : null, order: nextOrder(colId), createdAt: Date.now() });
      }
      save();
      closeModal();
      refresh();
      toast(existing ? 'Kaydedildi' : 'Eklendi');
      localizeCovers();
    });

    if (!existing) f.title.focus();
  });
}

function deleteItem(id) {
  const idx = state.items.findIndex((i) => i.id === id);
  if (idx < 0) return;
  const [removed] = state.items.splice(idx, 1);
  save();
  refresh();
  toast(`“${removed.title}” silindi`, { label: 'Geri al', run: () => { state.items.splice(idx, 0, removed); save(); refresh(); } });
}

function toggleDone(id) {
  const i = getItem(id);
  if (!i) return;
  i.done = !i.done;
  i.doneAt = i.done ? Date.now() : null;
  if (i.done && i.total) i.current = i.total;
  save();
  refresh();
  if (i.done) {
    toast(`“${i.title}” tamamlandı 🎉`, { label: 'Geri al', run: () => { i.done = false; i.doneAt = null; save(); refresh(); } });
  }
}

/* ---------- Bölüm ekle / düzenle ---------- */
function openCollectionModal(id) {
  const existing = id ? getCol(id) : null;
  const used = new Set(state.collections.map((c) => c.color));
  const freeColor = COLORS.find((c) => !used.has(c)) || COLORS[state.collections.length % COLORS.length];
  const draft = existing ? { ...existing } : { name: '', emoji: '📌', color: freeColor, type: 'other' };
  const count = existing ? state.items.filter((i) => i.collectionId === id).length : 0;

  const html = `
    <form class="form" id="col-form" novalidate>
      <div class="modal-head">
        <h2>${existing ? 'Bölümü düzenle' : 'Yeni bölüm'}</h2>
        <button type="button" class="icon-btn" data-close aria-label="Kapat">${ICON.close}</button>
      </div>
      <div class="modal-body">
        <label class="field"><span>Bölüm adı</span><input name="name" maxlength="60" placeholder="ör. İzlenecek diziler, Gezilecek yerler…" required></label>
        <div class="field"><span>Türü <small class="muted">(kapak aramasını ve ilerleme birimini belirler)</small></span>
          <div class="seg" id="type-seg">
            ${Object.entries(TYPES).map(([k, t]) => `<button type="button" data-type="${k}">${t.emoji} ${t.label}</button>`).join('')}
          </div>
        </div>
        <div class="field"><span>Simge</span>
          <div class="emoji-row">
            <input name="emoji" class="emoji-input" maxlength="4" aria-label="Simge">
            <div class="emoji-picks">${EMOJIS.map((e) => `<button type="button" data-emoji="${e}">${e}</button>`).join('')}</div>
          </div>
        </div>
        <div class="field"><span>Renk</span>
          <div class="swatches">
            ${COLORS.map((c) => `<button type="button" class="swatch" data-color="${c}" style="--c:${c}" aria-label="Renk ${c}"></button>`).join('')}
            <label class="swatch custom" title="Özel renk"><input type="color" id="color-custom" aria-label="Özel renk">+</label>
          </div>
        </div>
      </div>
      <div class="modal-foot">
        ${existing ? `<button type="button" class="btn danger ghost" id="del-col">Bölümü sil</button>` : ''}
        <span class="spacer"></span>
        <button type="button" class="btn" data-close>Vazgeç</button>
        <button type="submit" class="btn primary">${existing ? 'Kaydet' : 'Oluştur'}</button>
      </div>
    </form>`;

  openModal(html, (m) => {
    const f = $('#col-form', m);
    f.name.value = draft.name;
    f.emoji.value = draft.emoji;
    const drawType = () => $$('#type-seg button', m).forEach((b) => b.classList.toggle('on', b.dataset.type === draft.type));
    const drawColor = () => {
      $$('.swatch[data-color]', m).forEach((b) => b.classList.toggle('on', b.dataset.color === draft.color));
      $('#color-custom', m).value = safeColor(draft.color).length === 7 ? draft.color : '#5b4cf0';
    };
    drawType();
    drawColor();
    $('#type-seg', m).addEventListener('click', (e) => {
      const b = e.target.closest('[data-type]');
      if (!b) return;
      const prevEmoji = typeOf(draft).emoji;
      draft.type = b.dataset.type;
      if (!f.emoji.value || f.emoji.value === prevEmoji || f.emoji.value === '📌') f.emoji.value = TYPES[draft.type].emoji;
      drawType();
    });
    $('.emoji-picks', m).addEventListener('click', (e) => {
      const b = e.target.closest('[data-emoji]');
      if (b) f.emoji.value = b.dataset.emoji;
    });
    $('.swatches', m).addEventListener('click', (e) => {
      const b = e.target.closest('[data-color]');
      if (b) { draft.color = b.dataset.color; drawColor(); }
    });
    $('#color-custom', m).addEventListener('input', (e) => { draft.color = e.target.value; drawColor(); });

    $('#del-col', m)?.addEventListener('click', () => {
      const msg = count
        ? `“${existing.name}” bölümü ve içindeki ${count} öğe silinecek. Emin misin?`
        : `“${existing.name}” bölümü silinsin mi?`;
      if (!confirm(msg)) return;
      state.collections = state.collections.filter((c) => c.id !== id);
      state.items = state.items.filter((i) => i.collectionId !== id);
      save();
      closeModal();
      location.hash = '#/';
      render();
      toast('Bölüm silindi');
    });

    f.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = f.name.value.trim();
      if (!name) { f.name.focus(); f.name.classList.add('invalid'); return; }
      const data = { name, emoji: f.emoji.value.trim() || TYPES[draft.type].emoji, color: safeColor(draft.color), type: draft.type };
      if (existing) {
        Object.assign(existing, data);
        save();
        closeModal();
        render();
      } else {
        const c = { id: uid(), ...data, createdAt: Date.now() };
        state.collections.push(c);
        save();
        closeModal();
        location.hash = `#/c/${c.id}`;
      }
    });
    f.name.focus();
  });
}

/* ---------- Ayarlar ---------- */
function applyTheme() {
  const t = state.settings.theme;
  if (t === 'light' || t === 'dark') document.documentElement.dataset.theme = t;
  else delete document.documentElement.dataset.theme;
}

function openSettings() {
  const bytes = new Blob([localStorage.getItem(STORE_KEY) || '']).size;
  const html = `
    <div class="form">
      <div class="modal-head">
        <h2>Ayarlar</h2>
        <button type="button" class="icon-btn" data-close aria-label="Kapat">${ICON.close}</button>
      </div>
      <div class="modal-body">
        <div class="field"><span>Görünüm</span>
          <div class="seg" id="theme-seg">
            <button type="button" data-theme="system">Sistem</button>
            <button type="button" data-theme="light">☀️ Açık</button>
            <button type="button" data-theme="dark">🌙 Koyu</button>
          </div>
        </div>
        <label class="switch"><input type="checkbox" id="auto-cover"><span>Hızlı eklerken kapağı otomatik bul</span></label>

        <div class="field"><span>Yedekleme</span>
          <p class="muted small">Veriler sadece bu tarayıcıda saklanır. Başka cihaza taşımak ya da kaybetmemek için yedek al.</p>
          <div class="btn-row">
            <button type="button" class="btn" id="export">⬇️ Yedeği indir</button>
            <label class="btn">⬆️ Yedekten yükle<input type="file" accept="application/json,.json" id="import" hidden></label>
          </div>
          <p class="muted small">${state.collections.length} bölüm · ${state.items.length} öğe · ${state.notes.length} not · ${(bytes / 1024).toFixed(0)} KB kullanılıyor</p>
          <p class="small" id="last-backup">${state.settings.lastBackup
            ? `Son yedek: ${fmtDate(toISO(new Date(state.settings.lastBackup)), true)}`
            : '⚠️ Henüz hiç yedek almadın.'}</p>
        </div>

        <div class="field"><span>Kayıt durumu</span>
          <p class="small">${ui.persisted
            ? '🔒 Kalıcı kayıt açık: iPad verilerini yer açmak için silmez.'
            : '🔓 Tarayıcı kalıcı kayıt iznini henüz vermedi. Uygulamayı ana ekrandan açınca genelde verilir.'}</p>
          <p class="muted small">Her değişiklik anında iki ayrı yere kaydedilir; biri silinirse diğerinden geri gelir. Safari verilerini temizlemek ya da uygulamayı ana ekrandan silmek ikisini de siler, bu yüzden ara sıra yedek al.</p>
        </div>

        <div class="field"><span>Tehlikeli bölge</span>
          <button type="button" class="btn danger ghost" id="reset">Her şeyi sil ve baştan başla</button>
        </div>
        <p class="muted small center">Sıradaki · sürüm ${APP_VERSION}</p>
      </div>
    </div>`;

  openModal(html, (m) => {
    const drawTheme = () => $$('#theme-seg button', m).forEach((b) => b.classList.toggle('on', b.dataset.theme === state.settings.theme));
    drawTheme();
    $('#theme-seg', m).addEventListener('click', (e) => {
      const b = e.target.closest('[data-theme]');
      if (!b) return;
      state.settings.theme = b.dataset.theme;
      save();
      applyTheme();
      drawTheme();
    });
    const ac = $('#auto-cover', m);
    ac.checked = !!state.settings.autoCover;
    ac.addEventListener('change', () => { state.settings.autoCover = ac.checked; save(); });

    $('#export', m).addEventListener('click', () => {
      const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `siradaki-yedek-${todayISO()}.json`;
      state.settings.lastBackup = Date.now();
      save();
      $('#last-backup', m).textContent = `Son yedek: ${fmtDate(todayISO(), true)}`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    });
    $('#import', m).addEventListener('change', async (e) => {
      const file = e.target.files[0];
      if (!file) return;
      try {
        const data = JSON.parse(await file.text());
        if (!Array.isArray(data.collections) || !Array.isArray(data.items)) throw new Error('format');
        if (!confirm(`Yedekte ${data.collections.length} bölüm ve ${data.items.length} öğe var. Şu anki verilerin yerine geçsin mi?`)) return;
        state = { ...defaultState(), ...data, settings: { ...defaultState().settings, ...(data.settings || {}) } };
        save();
        applyTheme();
        closeModal();
        location.hash = '#/';
        render();
        toast('Yedek yüklendi');
      } catch {
        toast('Bu dosya geçerli bir Sıradaki yedeği değil.');
      }
    });
    $('#reset', m).addEventListener('click', () => {
      if (!confirm('Tüm bölümler ve öğeler silinecek. Bu geri alınamaz. Emin misin?')) return;
      state = defaultState();
      save();
      applyTheme();
      closeModal();
      location.hash = '#/';
      render();
    });
  });
}

/* ---------- Bildirim (toast) ---------- */
let toastTimer;
function toast(msg, action) {
  const t = $('#toast');
  t.innerHTML = `<span>${esc(msg)}</span>${action ? `<button type="button">${esc(action.label)}</button>` : ''}`;
  if (action) $('button', t).onclick = () => { action.run(); t.classList.remove('show'); };
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), action ? 6000 : 2500);
}

/* ---------- Genel olaylar ---------- */
const actions = {
  'settings': () => openSettings(),
  'new-collection': () => openCollectionModal(),
  'edit-collection': (el) => openCollectionModal(el.dataset.id),
  'new-item': (el) => openItemModal({ collectionId: el.dataset.col, due: el.dataset.due }),
  'edit-item': (el) => openItemModal({ id: el.dataset.id }),
  'toggle-done': (el) => toggleDone(el.dataset.id),
  'toggle-show-done': () => { ui.showDone = !ui.showDone; refresh(); },
  'new-note': () => openNoteModal(),
  'edit-note': (el) => openNoteModal(el.dataset.id),
  'select-day': (el) => { ui.calSelected = el.dataset.day; renderCalendar(); },
  'cal-prev': () => { const { y, m } = ui.calMonth; ui.calMonth = m ? { y, m: m - 1 } : { y: y - 1, m: 11 }; renderCalendar(); },
  'cal-next': () => { const { y, m } = ui.calMonth; ui.calMonth = m < 11 ? { y, m: m + 1 } : { y: y + 1, m: 0 }; renderCalendar(); },
  'set-view': (el) => {
    const c = getCol(currentRoute().id);
    if (!c) return;
    const v = el.dataset.view === 'shelf' ? 'shelf' : 'list';
    if ((c.view || 'list') === v) return;
    c.view = v;
    save();
    updateCollectionList(c.id);
    if (v === 'shelf' && ui.sort === 'manual') toast('Sırayı değiştirmek için liste görünümünde sürükle.');
  },
  'cal-today': () => { const d = new Date(); ui.calMonth = { y: d.getFullYear(), m: d.getMonth() }; ui.calSelected = todayISO(); renderCalendar(); },
  'cal-toggle-col': (el) => { const id = el.dataset.id; ui.calHidden.has(id) ? ui.calHidden.delete(id) : ui.calHidden.add(id); renderCalendar(); },
};

document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-action]');
  if (!el || el.closest('.modal')) return;
  const fn = actions[el.dataset.action];
  if (fn) { e.preventDefault(); fn(el, e); }
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && $('#modal-root').firstChild) { closeModal(); return; }
  if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('.day[data-action]')) {
    e.preventDefault();
    actions['select-day'](e.target);
  }
});

// Başka sekmede değişiklik olursa senkronla
window.addEventListener('storage', (e) => {
  if (e.key === STORE_KEY) { state = load(); applyTheme(); render(); }
});

/* ---------- Başlat ---------- */
applyTheme();
render();
save();
initStorage(hadLocalData).then(() => setTimeout(localizeCovers, 1500));

// Güncellendiyse haber ver
if (state.settings.seenVersion !== APP_VERSION) {
  if (state.settings.seenVersion || hadLocalData) toast(`Uygulama güncellendi ✨ Sürüm ${APP_VERSION}`);
  state.settings.seenVersion = APP_VERSION;
  save();
}

/* ---------- Otomatik güncelleme ----------
   Ana ekrandaki uygulama arka planda açık kalır; tekrar öne gelince
   ve yarım saatte bir yeni sürüm var mı diye bakılır. Yeni sürüm
   gelince sayfa kendiliğinden yenilenir (veriler yerinde kalır). */
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  const hadController = !!navigator.serviceWorker.controller;
  let reloading = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!hadController || reloading) return;
    if ($('#modal-root').firstChild) {
      toast('Yeni sürüm hazır', { label: 'Yenile', run: () => location.reload() });
      return;
    }
    reloading = true;
    location.reload();
  });
  navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then((reg) => {
    const check = () => reg.update().catch(() => {});
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') check(); });
    window.addEventListener('focus', check);
    setInterval(check, 30 * 60 * 1000);
  }).catch(() => {});
}
