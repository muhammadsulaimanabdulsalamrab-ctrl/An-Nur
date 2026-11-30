// ═══ STATE ═══
let BM = JSON.parse(localStorage.getItem('annur_bm') || '[]');
let REC = localStorage.getItem('annur_rec') || 'Alafasy_128kbps';
let FILT = 'all';
let AUD = null, AUDID = null;
let PLAY_QUEUE = [], PLAY_INDEX = -1, PLAY_SESSION = 0;
let PLAY_REQUEST = 0;
let PLAY_CONTINUOUS = false;
let CONTINUE_NEXT_SURAH = localStorage.getItem('annur_continuous') !== 'false';
let REPEAT_MODE = localStorage.getItem('annur_repeat_mode') || (localStorage.getItem('annur_repeat_surah') === 'true' ? 'surah' : 'off');
if (!['off', 'ayah', 'surah'].includes(REPEAT_MODE)) REPEAT_MODE = 'off';
let AUTO_SCROLL_AUDIO = localStorage.getItem('annur_audio_scroll') !== 'false';
let PLAY_MODE = 'single';
let LOOP_SURAH = 0, LOOP_START = 1, LOOP_END = 1;
let AUDIO_RATE = parseFloat(localStorage.getItem('annur_audio_rate') || '1');
let PRELOAD_AUD = null, PRELOAD_URL = '';
let STYPE = 'all';
let STM = null;
let CID = 0;
let SURAH_CACHE = {};
let QURAN_SEARCH_READY = null;
let QURAN_SEARCH_INDEX = [];
let QURAN_SEARCH_DB = null;
let SEARCH_SEQUENCE = 0;
let FONT_SIZE = parseInt(localStorage.getItem('annur_fs') || '18');
let TASBIH = parseInt(localStorage.getItem('annur_tas') || '0');
let TASBIH_TARGET = parseInt(localStorage.getItem('annur_tas_t') || '33');
let TASBIH_DHIKR = localStorage.getItem('annur_tas_d') || 'سُبْحَانَ اللَّهِ';
let TASBIH_TR = localStorage.getItem('annur_tas_tr') || 'SubhanAllah — Glory be to Allah';
let ACTIVE_SURAH_TRANSLATION = parseInt(localStorage.getItem('annur_surah_translation') || '20', 10);
let SURAH_TRANSLATION_CACHE = {};
let SURAH_OPEN_SEQUENCE = 0;
let OPEN_SURAH = 0;

const QURAN_VERSES = typeof FULL_QURAN !== 'undefined' && Array.isArray(FULL_QURAN) && FULL_QURAN.length
  ? FULL_QURAN
  : AYAT;
const SURAH_META = new Map(SURAHS.map((surah) => [surah.num, surah]));
const VERSE_LOOKUP = new Map(QURAN_VERSES.map((verse) => [`${verse.s}:${verse.a}`, verse]));
const AYAH_AUDIO_NUMBER = new Map(QURAN_VERSES.map((verse, index) => [`${verse.s}:${verse.a}`, index + 1]));

const SURAH_TRANSLATIONS = [
  { id: 20, label: 'English', source: 'Saheeh International' },
  { id: 234, label: 'Urdu', source: 'Fatah Muhammad Jalandhari' },
  { id: 31, label: 'French', source: 'Muhammad Hamidullah' },
  { id: 77, label: 'Turkish', source: 'Diyanet' },
  { id: 39, label: 'Malay', source: 'Abdullah Muhammad Basmeih' }
];

const HADITH_DATA = typeof HADITH_EXTRA !== 'undefined' && Array.isArray(HADITH_EXTRA)
  ? [...HADITH, ...HADITH_EXTRA]
  : HADITH;
const STORIES_DATA = typeof STORIES_LONG !== 'undefined' && Array.isArray(STORIES_LONG) && STORIES_LONG.length
  ? STORIES_LONG
  : STORIES;

const RECITERS = [
  { id: 'ar.alafasy', name: 'Mishary Alafasy', style: 'Murattal', bitrate: 128 },
  { id: 'ar.abdulbasit', name: 'Abdul Basit', style: 'Murattal', bitrate: 192 },
  { id: 'ar.minshawi', name: 'Al-Minshawi', style: 'Murattal', bitrate: 128 },
  { id: 'ar.husary', name: 'Mahmoud Al-Husary', style: 'Murattal', bitrate: 128 },
  { id: 'ar.sudais', name: 'Abdurrahmaan As-Sudais', style: 'Murattal', bitrate: 192 },
  { id: 'ar.shuraim', name: 'Saud Al-Shuraim', style: 'Murattal', bitrate: 128 },
  { id: 'ar.mahermuaiqly', name: 'Maher Al-Muaiqly', style: 'Murattal', bitrate: 128 },
  { id: 'ar.hudhaify', name: 'Ali Al-Hudhaify', style: 'Murattal', bitrate: 128 },
  { id: 'ar.ajamy', name: 'Ahmed Al-Ajamy', style: 'Murattal', bitrate: 128 },
  { id: 'ar.abdulbasitmujawwad', name: 'Abdul Basit', style: 'Mujawwad', bitrate: 192 },
  { id: 'ar.minshawimujawwad', name: 'Al-Minshawi', style: 'Mujawwad', bitrate: 64 }
];
// Migrate saved EveryAyah folder names to the corresponding CDN reciter editions.
REC = ({
  Alafasy_128kbps: 'ar.alafasy', Abdul_Basit_Murattal_192kbps: 'ar.abdulbasit',
  Minshawy_Murattal_128kbps: 'ar.minshawi', Minshawi_Murattal_128kbps: 'ar.minshawi',
  Husary_128kbps: 'ar.husary', 'Abdurrahmaan_As-Sudais_192kbps': 'ar.sudais',
  'Saood_ash-Shuraym_128kbps': 'ar.shuraim', Hudhaify_128kbps: 'ar.hudhaify',
  ahmed_ibn_ali_al_ajamy_128kbps: 'ar.ajamy', Abdul_Basit_Mujawwad_128kbps: 'ar.abdulbasitmujawwad',
  Minshawy_Mujawwad_192kbps: 'ar.minshawimujawwad', Maher_AlMuaiqly_128kbps: 'ar.mahermuaiqly',
  MaherAlMuaiqly128kbps: 'ar.mahermuaiqly'
})[REC] || REC;
if (!RECITERS.some((reciter) => reciter.id === REC)) REC = 'ar.alafasy';

const KAABA_LAT = 21.4225, KAABA_LNG = 39.8262;

// Juz each surah starts in (index = surah number, 1-based)
const SURAH_JUZ = [0,1,1,3,4,6,7,8,9,10,11,11,12,13,13,14,14,15,15,16,16,17,17,18,18,18,19,19,20,20,21,21,21,21,22,22,22,23,23,23,24,24,25,25,25,25,26,26,26,26,26,26,27,27,27,27,27,27,28,28,28,28,28,28,28,28,28,29,29,29,29,29,29,29,29,29,29,29,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30];

// Juz Arabic names
const JUZ_NAMES = ['','الم','سيقول','تلك','لن تنالوا','والمحصنات','لا يحب','وإذا سمعوا','ولو أننا','قال الملأ','واعلموا','يعتذرون','وما من دابة','وما أبرئ','ربما','سبحان الذي','قال ألم','اقترب','قد أفلح','وقال الذين','أمن خلق','ومن يقنت','ومن يقنت','وما لي','فمن أظلم','إليه يرد','حم','قال فما','لقد سمع','تبارك الذي','عم'];

// Merged duas (base + extra from content-plus.js)
const DUAS_DATA = typeof DUAS_EXTRA !== 'undefined' && Array.isArray(DUAS_EXTRA)
  ? [...DUAS, ...DUAS_EXTRA]
  : DUAS;

// Reading progress
let READ_SET = new Set(JSON.parse(localStorage.getItem('annur_read') || '[]'));

// ═══ TASBIH SEQUENCE ═══
const TASBIH_SEQ = [
  { ar: 'سُبْحَانَ اللَّهِ', tr: 'SubhanAllah — Glory be to Allah', target: 33 },
  { ar: 'الْحَمْدُ لِلَّهِ', tr: 'Alhamdulillah — Praise be to Allah', target: 33 },
  { ar: 'اللَّهُ أَكْبَرُ', tr: 'Allahu Akbar — Allah is Greatest', target: 34 }
];
let TASBIH_SEQ_IDX = parseInt(localStorage.getItem('annur_tas_seq') || '0');
let TASBIH_CYCLES = parseInt(localStorage.getItem('annur_tas_cycles_' + new Date().toDateString()) || '0');

// ═══ SAJDA VERSES ═══
const SAJDA_VERSES = new Set(['7:206','13:15','16:50','17:109','19:58','22:18','22:77','25:60','27:26','32:15','38:24','41:38','53:62','84:21','96:19']);

// ═══ HIJRI CALENDAR ═══
const HIJRI_MONTHS = ['Muharram','Safar','Rabi al-Awwal','Rabi al-Thani','Jumada al-Awwal','Jumada al-Thani','Rajab',"Sha'ban",'Ramadan','Shawwal',"Dhul Qi'dah",'Dhul Hijjah'];

// ═══ INIT ═══
document.addEventListener('DOMContentLoaded', () => {
  initQuranSearch().catch(() => {});
  initTheme();
  document.getElementById('tod').textContent = new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
  updateDynamicCopy();
  renderDaily();
  renderSurahGrid();
  renderNames();
  renderHadith();
  renderStories();
  renderBookmarks();
  loadTasbih();
  renderDuas();
  updateReadProgress();
  renderJuzGrid();
  renderHijriDate();
  renderEventsStrip();
  checkStreak();
  // Handle PWA shortcut ?p= param
  const urlP = new URLSearchParams(location.search).get('p');
  if (urlP) goPage(urlP);
});

function updateDynamicCopy() {
  const hadithCount = `${HADITH_DATA.length}+`;
  const storyCount = `${STORIES_DATA.length}+`;
  document.querySelectorAll('[data-hadith-count]').forEach((node) => { node.textContent = hadithCount; });
  document.querySelectorAll('[data-story-count]').forEach((node) => { node.textContent = storyCount; });
}

function closeMobile() { document.getElementById('mn').classList.remove('on'); }

// ═══ THEME ═══
function initTheme() {
  const theme = localStorage.getItem('annur_th') || 'light';
  document.documentElement.setAttribute('data-theme', theme);
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#0d1812' : '#f5f0e2');
}
function toggleTheme() {
  const c = document.documentElement.getAttribute('data-theme');
  const n = c === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', n);
  localStorage.setItem('annur_th', n);
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', n === 'dark' ? '#0d1812' : '#f5f0e2');
  toast(n === 'dark' ? 'Dark theme enabled' : 'Light theme enabled');
}

// ═══ NAV ═══
function goPage(p) {
  document.querySelectorAll('.page').forEach(x => x.classList.remove('on'));
  document.querySelectorAll('#nav .nb').forEach(x => x.classList.remove('on'));
  document.querySelectorAll('#nav .nav-more').forEach(menu => { menu.open = false; });
  const el = document.getElementById('page-' + p);
  if (el) el.classList.add('on');
  document.querySelectorAll('#nav .nb[data-p]').forEach(button => {
    button.classList.toggle('on', button.dataset.p === p);
  });
  document.querySelector('#nav .nav-more')?.querySelector('summary')?.classList.toggle('on', Boolean(document.querySelector('#nav .nav-more .nb.on')));
  document.querySelectorAll('#mn .nb').forEach(button => {
    button.classList.toggle('on', button.getAttribute('onclick')?.includes(`goPage('${p}')`));
  });
  // sync bottom nav
  document.querySelectorAll('.bn-i[data-p]').forEach(b => b.classList.toggle('on', b.dataset.p === p));
  window.scrollTo({ top: 0, behavior: 'smooth' });
  if (p === 'bookmarks') renderBookmarks();
  if (p === 'prayer') loadPrayerTimes();
  if (p === 'qibla') getQibla();
  if (p === 'duas') renderDuas(ACTIVE_DUA_CAT);
}

function focusSearch() {
  goPage('home');
  setTimeout(() => {
    const sq = document.getElementById('sq');
    if (sq) { sq.focus(); sq.scrollIntoView({ behavior: 'smooth', block: 'center' }); }
  }, 60);
}

function dayOfYear() {
  const d = new Date();
  return Math.floor((d - new Date(d.getFullYear(), 0, 0)) / 86400000);
}

function getSurahMeta(num) {
  return SURAH_META.get(num) || null;
}

function getVerseRecord(surah, ayah) {
  const verse = VERSE_LOOKUP.get(`${surah}:${ayah}`);
  if (!verse) return null;
  const meta = getSurahMeta(surah);
  return {
    ...verse,
    sn: verse.sn || meta?.en || '',
    sar: verse.sar || meta?.ar || '',
    rev: verse.rev || meta?.type || '',
    en: cleanTranslationText(verse.en),
    tr: cleanTranslationText(verse.tr)
  };
}

function enrichVerse(verse) {
  return getVerseRecord(verse.s, verse.a) || verse;
}

function isMeccan(revelation) {
  return String(revelation || '').toLowerCase().startsWith('mecc');
}

function revelationPill(revelation) {
  return isMeccan(revelation)
    ? '<span class="pill pg">Makki</span>'
    : '<span class="pill ps">Madani</span>';
}

function escapeAttr(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function cleanTranslationText(text) {
  return String(text || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/([A-Za-z\]])\d+/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();
}

// ═══ OFFLINE QURAN SEARCH ═══
const QURAN_SEARCH_DB_NAME = 'annur-quran-search';
const QURAN_SEARCH_DB_VERSION = 1;
const QURAN_SEARCH_CACHE_KEY = 'saheeh-international-v1';
const SEARCH_STOP_WORDS = new Set(['a','an','and','are','as','at','be','been','being','but','by','for','from','has','have','he','her','his','i','in','indeed','into','is','it','its','me','my','of','on','or','our','she','that','the','their','them','there','these','they','this','those','to','verily','was','we','were','which','who','will','with','you','your']);
const SEARCH_SYNONYMS = {
  burden: ['charge','impose','bear','capacity','ability'],
  can: ['capacity','ability','bear','afford'],
  more: ['beyond','capacity'],
  verily: ['indeed'],
  come: ['will','bring'],
  hardship: ['difficulty','ease'],
  ease: ['relief'],
  earth: ['world']
};
const SEARCH_SYNONYM_TARGETS = new Set(Object.values(SEARCH_SYNONYMS).flat().map(stemSearchWord));

function openQuranSearchDb() {
  if (!('indexedDB' in window)) return Promise.resolve(null);
  if (QURAN_SEARCH_DB) return Promise.resolve(QURAN_SEARCH_DB);
  return new Promise(resolve => {
    let request;
    try { request = indexedDB.open(QURAN_SEARCH_DB_NAME, QURAN_SEARCH_DB_VERSION); }
    catch (_) { resolve(null); return; }
    request.onupgradeneeded = () => {
      if (!request.result.objectStoreNames.contains('translations')) request.result.createObjectStore('translations', { keyPath: 'id' });
    };
    request.onsuccess = () => { QURAN_SEARCH_DB = request.result; resolve(QURAN_SEARCH_DB); };
    request.onerror = () => resolve(null);
  });
}

function readCachedQuranCorpus(db) {
  if (!db) return Promise.resolve(null);
  return new Promise(resolve => {
    try {
      const request = db.transaction('translations', 'readonly').objectStore('translations').get(QURAN_SEARCH_CACHE_KEY);
      request.onsuccess = () => resolve(request.result?.verses?.length === 6236 ? request.result.verses : null);
      request.onerror = () => resolve(null);
    } catch (_) { resolve(null); }
  });
}

function writeCachedQuranCorpus(db, verses) {
  if (!db || !verses?.length) return;
  try {
    const tx = db.transaction('translations', 'readwrite');
    tx.objectStore('translations').put({ id: QURAN_SEARCH_CACHE_KEY, verses, savedAt: Date.now() });
  } catch (_) { /* Search remains available from the bundled corpus. */ }
}

function buildQuranSearchIndex(verses) {
  QURAN_SEARCH_INDEX = verses.map(verse => {
    const text = cleanTranslationText(verse.en);
    return { verse, text, words: (text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').match(/[a-z]+/g) || []).map(stemSearchWord).filter(word => !SEARCH_STOP_WORDS.has(word) || SEARCH_SYNONYM_TARGETS.has(word)) };
  });
  return QURAN_SEARCH_INDEX;
}

function initQuranSearch() {
  if (QURAN_SEARCH_READY) return QURAN_SEARCH_READY;
  QURAN_SEARCH_READY = (async () => {
    const db = await openQuranSearchDb();
    const cached = await readCachedQuranCorpus(db);
    if (cached) return buildQuranSearchIndex(cached);

    // quran-full.js is already part of the offline app shell and contains all
    // 6,236 Saheeh International verses; persist only the searchable text.
    let corpus = Array.isArray(QURAN_VERSES) && QURAN_VERSES.length === 6236
      ? QURAN_VERSES.map(v => ({ s: v.s, a: v.a, en: cleanTranslationText(v.en) }))
      : null;

    // Fallback for deployments that do not include the bundled full corpus.
    if (!corpus) {
      try {
        const chapters = await Promise.all(SURAHS.map(async surah => {
          const response = await fetch(`https://api.quran.com/api/v4/quran/translations/131?chapter_number=${surah.num}`);
          if (!response.ok) throw new Error('Translation request failed');
          const data = await response.json();
          return (data.translations || []).map(entry => {
            const match = String(entry.verse_key || '').match(/^(\d+):(\d+)$/);
            return match ? { s: Number(match[1]), a: Number(match[2]), en: cleanTranslationText(entry.text) } : null;
          }).filter(Boolean);
        }));
        const fetched = chapters.flat();
        if (fetched.length === 6236) corpus = fetched;
      } catch (_) { /* Keep search available from curated local verses if offline. */ }
    }

    const localCorpus = corpus || QURAN_VERSES.map(v => ({ s: v.s, a: v.a, en: cleanTranslationText(v.en) }));
    writeCachedQuranCorpus(db, localCorpus);
    return buildQuranSearchIndex(localCorpus);
  })();
  return QURAN_SEARCH_READY;
}

function stemSearchWord(word) {
  let value = String(word || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z]/g, '');
  if (value.length > 5 && value.endsWith('ies')) value = value.slice(0, -3) + 'y';
  else if (value.length > 6 && value.endsWith('ing')) {
    value = value.slice(0, -3);
    if (value.endsWith('v')) value += 'e';
  }
  else if (value.length > 5 && value.endsWith('ed')) value = value.slice(0, -2);
  else if (value.length > 4 && value.endsWith('s') && !value.endsWith('ss')) value = value.slice(0, -1);
  return value;
}

function editDistance(a, b, max = 2) {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    let rowMin = i;
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      next[j] = Math.min(next[j - 1] + 1, prev[j] + 1, prev[j - 1] + cost);
      rowMin = Math.min(rowMin, next[j]);
    }
    if (rowMin > max) return max + 1;
    prev = next;
  }
  return prev[b.length];
}

function searchTerms(raw) {
  return (String(raw).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').match(/[a-z]+/g) || [])
    .map(stemSearchWord).filter(word => word.length > 1 && !SEARCH_STOP_WORDS.has(word));
}

function scoreSearchVerse(entry, terms) {
  const positions = [];
  let score = 0;
  for (const term of terms) {
    const candidates = [term, ...(SEARCH_SYNONYMS[term] || []).map(stemSearchWord)];
    let best = null;
    entry.words.forEach((word, index) => {
      let points = 0;
      if (candidates.includes(word)) points = word === term ? 5 : 3;
      else {
        const distance = candidates.reduce((min, candidate) => Math.min(min, editDistance(candidate, word, 1)), 2);
        if (distance === 1) points = 2;
      }
      if (points && (!best || points > best.points)) best = { index, points };
    });
    if (best) { score += best.points; positions.push(best.index); }
    else positions.push(-1);
  }
  const matched = positions.filter(index => index >= 0).length;
  if (!matched) return null;
  for (let i = 1; i < positions.length; i++) {
    if (positions[i - 1] >= 0 && positions[i] === positions[i - 1] + 1) score += 4;
  }
  score += matched / Math.max(terms.length, 1);
  return { score, matched };
}

function fuzzyAyahResults(raw, limit = 10) {
  const terms = searchTerms(raw);
  if (!terms.length) return [];
  return QURAN_SEARCH_INDEX.map(entry => {
    const result = scoreSearchVerse(entry, terms);
    return result ? { ...entry.verse, _score: result.score, _matched: result.matched } : null;
  }).filter(Boolean).sort((a, b) => b._score - a._score || b._matched - a._matched || a.s - b.s || a.a - b.a).slice(0, limit);
}

function highlightSearchText(text, query) {
  const terms = searchTerms(query);
  if (!terms.length) return escapeAttr(text);
  const synonyms = terms.flatMap(term => [term, ...(SEARCH_SYNONYMS[term] || []).map(stemSearchWord)]);
  return String(text).split(/([A-Za-zÀ-ÿĀ-ž]+)/g).map(part => {
    if (!/^[A-Za-zÀ-ÿĀ-ž]+$/.test(part)) return escapeAttr(part);
    const word = stemSearchWord(part);
    const matched = synonyms.some(term => word === term || editDistance(word, term, 1) === 1);
    return matched ? `<mark>${escapeAttr(part)}</mark>` : escapeAttr(part);
  }).join('');
}

// ═══ DAILY ═══
function renderDaily() {
  const day = dayOfYear();

  // Ayah
  const a = enrichVerse(QURAN_VERSES[day % QURAN_VERSES.length]);
  const pill = revelationPill(a.rev);
  const bmOn = BM.some(b => b.type === 'ayah' && b.s == a.s && b.a == a.a);
  document.getElementById('d-ayah').innerHTML = `
    <div class="de ac">✦ Ayah of the Day</div>
    <div class="da">${a.ar}</div>
    ${a.tr ? `<div class="trl on" style="display:block;margin:0 0 .75rem">${a.tr}</div>` : ''}
    <div class="dt">"${a.en}"</div>
    <div class="df">
      <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">${pill}<span style="font-size:13px;color:var(--t2);font-weight:500">${a.sn}</span><span style="font-size:12px;color:var(--t4)">${a.s}:${a.a}</span></div>
      <div style="display:flex;gap:6px">
        <button class="cb" onclick="playAyah('da',${a.s},${a.a})" title="Play"><svg width="11" height="12" viewBox="0 0 11 12" fill="currentColor"><path d="M2 1l8 5-8 5z"/></svg></button>
        <button class="cb ${bmOn ? 'bm' : ''}" id="bm-da" onclick="toggleBm('da','ayah',${a.s},${a.a})" title="Bookmark"><svg width="10" height="12" viewBox="0 0 10 12" fill="${bmOn ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"><path d="M1.5 1.5h7v9L5 8 1.5 10.5z"/></svg></button>
        <button class="share-btn" onclick="openShareAyah(${a.s},${a.a})" title="Share">
          <svg width="11" height="11" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><circle cx="9.5" cy="2.5" r="1.5"/><circle cx="2.5" cy="6" r="1.5"/><circle cx="9.5" cy="9.5" r="1.5"/><path d="M4 6.8l4 1.9M8 2.8L4 5"/></svg>
        </button>
      </div>
    </div>
    <div class="aw" id="aw-da">${audioHTML('da',a.s,a.a)}</div>`;

  // Name
  const n = NAMES[day % NAMES.length];
  document.getElementById('d-name').innerHTML = `
    <div class="de gd">✦ Name of Allah</div>
    <div class="name-ar">${n.ar}</div>
    <div class="name-tr">${n.tr}</div>
    <div class="name-mean">${n.mean}</div>
    <div class="name-desc">${n.desc}</div>
    <div style="text-align:center;margin-top:1rem"><span class="pill pg">#${n.n} of 99</span></div>`;

  // Hadith
  const h = HADITH_DATA[day % HADITH_DATA.length];
  const authP = h.auth === 'Sahih' ? '<span class="h-auth">✓ Sahih</span>' : '<span class="h-auth hasan">Hasan</span>';
  document.getElementById('d-hadith').innerHTML = `
    <div class="de sg">✦ Hadith of the Day</div>
    <div style="font-family:var(--fa);font-size:1.2rem;direction:rtl;text-align:right;color:var(--t1);margin-bottom:.9rem;line-height:1.9">${h.ar}</div>
    <div class="hadith-text">"${h.en}"</div>
    <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px">
      <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap">${authP}<span style="font-size:12px;color:var(--t4)">${h.src}</span></div>
      <span style="font-size:11.5px;color:var(--t4)">Narrated by ${h.narr}</span>
    </div>`;

  // Story
  const s = STORIES_DATA[day % STORIES_DATA.length];
  const short = s.body.split('\n\n')[0];
  document.getElementById('d-story').innerHTML = `
    <div class="de bl">✦ Story of the Day</div>
    <div style="display:flex;align-items:center;gap:11px;margin-bottom:1rem;flex-wrap:wrap"><span style="font-size:28px">${s.icon}</span><div><div style="font-family:var(--fd);font-size:1.1rem">${s.name}</div><div style="font-size:12px;color:var(--t4)">${s.sub}</div></div></div>
    <div class="story-txt">${short}</div>
    <button class="fc" style="font-size:12px" onclick="goPage('stories');setTimeout(()=>document.getElementById('story-${day % STORIES_DATA.length}')?.scrollIntoView({behavior:'smooth'}),100)">Read full →</button>`;
}

// ═══ SEARCH (all innerHTML uses local hardcoded data, not raw user input) ═══
function onInput() {
  const q = document.getElementById('sq').value.trim();
  clearTimeout(STM);
  if (!q) { clearSearch(); return; }
  STM = setTimeout(doSearch, 250);
}
function setFilter(btn, f) {
  FILT = f;
  SEARCH_SEQUENCE++;
  document.querySelectorAll('.fc[data-f]').forEach(c => c.classList.remove('on'));
  btn.classList.add('on');
  const q = document.getElementById('sq').value.trim();
  if (q) doSearch();
}
function clearSearch() {
  SEARCH_SEQUENCE++;
  clearTimeout(STM);
  document.getElementById('sq').value = '';
  document.getElementById('resSec').style.display = 'none';
  document.getElementById('homeContent').style.display = 'block';
}

function parseVerseRef(raw) {
  const m = raw.match(/^(\d{1,3})\s*[:\-]\s*(\d{1,3})$/);
  if (m) return { s: parseInt(m[1]), a: parseInt(m[2]) };
  const m2 = raw.match(/surah\s+(\d+)\s+(?:ayah|verse|v|a)\s*(\d+)/i);
  if (m2) return { s: parseInt(m2[1]), a: parseInt(m2[2]) };
  return null;
}

async function doSearch() {
  const raw = document.getElementById('sq').value.trim();
  const q = raw.toLowerCase();
  if (!q) { clearSearch(); return; }
  const sequence = ++SEARCH_SEQUENCE;
  document.getElementById('resSec').style.display = 'block';
  document.getElementById('homeContent').style.display = 'none';
  document.getElementById('ld').classList.add('on');
  document.getElementById('es').classList.remove('on');
  document.getElementById('rg').innerHTML = '';

  const ref = parseVerseRef(raw);
  if (ref && getVerseRecord(ref.s, ref.a)) {
    if (sequence !== SEARCH_SEQUENCE) return;
    document.getElementById('ld').classList.remove('on');
    document.getElementById('rc').textContent = 'Opening ayah…';
    await openSurah(ref.s, ref.a);
    return;
  }

  const r = { surahs: [], ayat: [], names: [], hadith: [], stories: [] };
  if (FILT === 'all' || FILT === 'ayat') {
    await initQuranSearch();
    if (sequence !== SEARCH_SEQUENCE || document.getElementById('sq').value.trim() !== raw) return;
    r.surahs = SURAHS.filter(s => s.en.toLowerCase().includes(q) || s.meaning.toLowerCase().includes(q)).slice(0, 4);
    r.ayat = fuzzyAyahResults(raw, 10).map(enrichVerse);
  }
  if (sequence !== SEARCH_SEQUENCE || document.getElementById('sq').value.trim() !== raw) return;
  if (FILT === 'all' || FILT === 'names') r.names = NAMES.filter(n => `${n.tr} ${n.mean} ${n.desc} ${n.ar}`.toLowerCase().includes(q)).slice(0, 8);
  if (FILT === 'all' || FILT === 'hadith') r.hadith = HADITH_DATA.filter(h => `${h.en} ${h.narr} ${h.cat} ${h.ar}`.toLowerCase().includes(q)).slice(0, 8);
  if (FILT === 'all' || FILT === 'stories') r.stories = STORIES_DATA.filter(s => `${s.name} ${s.sub} ${s.body} ${s.lesson}`.toLowerCase().includes(q)).slice(0, 5);

  const total = r.surahs.length + r.ayat.length + r.names.length + r.hadith.length + r.stories.length;
  document.getElementById('ld').classList.remove('on');
  document.getElementById('rc').textContent = total + ' found';
  document.getElementById('es').classList.toggle('on', total === 0);
  if (total === 0) return;

  const secHead = (label, n) => `<h3 style="font-family:var(--fd);font-size:.9rem;color:var(--t3);margin:1.5rem 0 .5rem;letter-spacing:.05em;text-transform:uppercase;display:flex;align-items:center;gap:8px">${label} <span style="font-weight:300;color:var(--t4)">(${n})</span></h3>`;
  let html = '';
  if (r.surahs.length) html += secHead('Surahs', r.surahs.length) + `<div class="sg2" style="margin-bottom:.5rem">${r.surahs.map(s => `<div class="sr2" onclick="openSurah(${s.num})"><div class="sn2">${s.num}</div><div class="sin"><div class="se">${s.en}</div><div class="ss">${s.meaning} · ${s.ayat} ayat</div></div><div class="sar2">${s.ar}</div></div>`).join('')}</div>`;
  if (r.ayat.length) html += secHead('Ayat', r.ayat.length) + `<div class="cs">${r.ayat.map(a => cardHTML(a, raw)).join('')}</div>`;
  if (r.names.length) html += secHead('Names of Allah', r.names.length) + `<div class="names-grid">${r.names.map(nameCard).join('')}</div>`;
  if (r.hadith.length) html += secHead('Hadith', r.hadith.length) + r.hadith.map(hadithCard).join('');
  if (r.stories.length) html += secHead('Stories', r.stories.length) + r.stories.map((s, i) => storyCard(s, i)).join('');
  document.getElementById('rg').innerHTML = html;
}

// ═══ SURAH GRID ═══
function renderSurahGrid(f = '', t = 'all') {
  const list = SURAHS.filter(s => {
    const nm = !f || s.en.toLowerCase().includes(f.toLowerCase()) || s.ar.includes(f) || s.meaning.toLowerCase().includes(f.toLowerCase());
    const tp = t === 'all' || s.type === t;
    return nm && tp;
  });
  document.getElementById('sg').innerHTML = list.map(s => `
    <div class="sr2" onclick="openSurah(${s.num})">
      ${READ_SET.has(s.num) ? `<div class="sr2-tick" title="Read">✓</div>` : ''}
      <div class="sn2">${s.num}</div>
      <div class="sin">
        <div class="se">${s.en}</div>
        <div class="ss">${s.meaning} · ${s.ayat} ayat</div>
        <span class="sr2-type">${s.type === 'Meccan' ? 'Makki' : 'Madani'}</span>
      </div>
      <div class="sar2">${s.ar}</div>
    </div>`).join('');
}
function filterSurahs(v) { renderSurahGrid(v, STYPE); }
function setSType(btn, t) {
  STYPE = t;
  document.querySelectorAll('[data-t]').forEach(b => b.classList.remove('on'));
  btn.classList.add('on');
  document.getElementById('juzGrid').style.display = 'none';
  document.getElementById('juzToggle')?.classList.remove('on');
  renderSurahGrid(document.getElementById('ssi').value, t);
}

// ═══ JUZ NAVIGATION ═══
let ACTIVE_JUZ = 0;
function renderJuzGrid() {
  const el = document.getElementById('juzGrid');
  if (!el) return;
  el.innerHTML = Array.from({ length: 30 }, (_, i) => i + 1).map(j => `
    <div class="juz-chip ${ACTIVE_JUZ === j ? 'on' : ''}" onclick="setJuz(${j})">
      <span>Juz ${j}</span>
      <span class="juz-sn">${JUZ_NAMES[j] || ''}</span>
    </div>`).join('');
}
function toggleJuzView() {
  const grid = document.getElementById('juzGrid');
  const btn = document.getElementById('juzToggle');
  const showing = grid.style.display !== 'none';
  grid.style.display = showing ? 'none' : 'grid';
  btn?.classList.toggle('on', !showing);
  if (showing) { ACTIVE_JUZ = 0; renderSurahGrid(document.getElementById('ssi').value, STYPE); }
}
function setJuz(j) {
  ACTIVE_JUZ = j;
  renderJuzGrid();
  const surahsInJuz = SURAHS.filter(s => SURAH_JUZ[s.num] === j);
  document.getElementById('sg').innerHTML = surahsInJuz.map(s => `
    <div class="sr2" onclick="openSurah(${s.num})">
      ${READ_SET.has(s.num) ? `<div class="sr2-tick" title="Read">✓</div>` : ''}
      <div class="sn2">${s.num}</div>
      <div class="sin">
        <div class="se">${s.en}</div>
        <div class="ss">${s.meaning} · ${s.ayat} ayat</div>
        <span class="sr2-type">${s.type === 'Meccan' ? 'Makki' : 'Madani'}</span>
      </div>
      <div class="sar2">${s.ar}</div>
    </div>`).join('');
}

// ═══ READING PROGRESS ═══
function markRead(surahNum) {
  if (READ_SET.has(surahNum)) return;
  READ_SET.add(surahNum);
  localStorage.setItem('annur_read', JSON.stringify([...READ_SET]));
  updateReadProgress();
  updateStreak();
}
function updateReadProgress() {
  const n = READ_SET.size;
  const pct = Math.round(n / 114 * 100);
  const el = document.getElementById('readCount');
  const fill = document.getElementById('readFill');
  if (el) el.textContent = n;
  if (fill) fill.style.width = pct + '%';
}
function resetReadProgress() {
  if (!confirm('Reset reading progress?')) return;
  READ_SET.clear();
  localStorage.removeItem('annur_read');
  updateReadProgress();
  renderSurahGrid(document.getElementById('ssi')?.value || '', STYPE);
  toast('Progress reset');
}

// ═══ INSPIRE ME ═══
function inspireMe() {
  const v = enrichVerse(QURAN_VERSES[Math.floor(Math.random() * QURAN_VERSES.length)]);
  const meta = getSurahMeta(v.s);
  document.getElementById('sq').value = `${v.s}:${v.a}`;
  document.getElementById('resSec').style.display = 'block';
  document.getElementById('homeContent').style.display = 'none';
  document.getElementById('rc').textContent = '1 found';
  document.getElementById('ld').classList.remove('on');
  document.getElementById('es').classList.remove('on');
  document.getElementById('rg').innerHTML = `
    <div class="svr-card">
      <div class="svr-label">✨ Inspired — ${meta?.en || ''} ${v.s}:${v.a}</div>
      ${cardHTML(v, '')}
    </div>`;
}

// ═══ JUMP TO VERSE ═══
function jumpToVerse(surahNum) {
  const inp = document.getElementById('jumpInp');
  if (!inp) return;
  const n = parseInt(inp.value);
  if (!n || n < 1) return;
  const card = document.getElementById(`card-fa${surahNum}_${n}`);
  if (card) {
    card.scrollIntoView({ behavior: 'smooth', block: 'center' });
    card.style.outline = '2px solid var(--ac)';
    setTimeout(() => card.style.outline = '', 1800);
  } else {
    toast(`Verse ${n} not found — try loading the surah first`);
  }
  inp.value = '';
}

// ═══ FULL SURAH VIEW (Quran.com API) ═══
async function openSurah(num, targetAyah = 0) {
  OPEN_SURAH = num;
  const openSequence = ++SURAH_OPEN_SEQUENCE;
  markRead(num);
  const meta = SURAHS.find(s => s.num === num);
  const fsv = document.getElementById('fullSurahView');
  fsv.classList.add('on');
  document.body.style.overflow = 'hidden';
  document.getElementById('fsTitle').innerHTML = `<span style="color:var(--t3)">${meta?.num}</span> &nbsp;${meta?.en} <span style="color:var(--t4);font-size:.85em">· ${meta?.meaning}</span>`;
  document.getElementById('fsAr').textContent = meta?.ar;
  document.getElementById('fsBody').innerHTML = `<div class="ld on"><div class="d"></div><div class="d"></div><div class="d"></div></div><div style="text-align:center;color:var(--t4);font-size:13px;margin-top:1rem">Loading ${meta.ayat} ayat from Quran.com…</div>`;

  try {
    const ayat = await fetchFullSurah(num);
    if (openSequence !== SURAH_OPEN_SEQUENCE) return;
    renderFullSurah(num, meta, ayat);
    if (targetAyah) {
      requestAnimationFrame(() => {
        if (openSequence !== SURAH_OPEN_SEQUENCE) return;
        const card = document.getElementById(`card-fa${num}_${targetAyah}`);
        card?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        if (card) {
          card.style.outline = '2px solid var(--ac)';
          setTimeout(() => { if (card.isConnected) card.style.outline = ''; }, 1800);
        }
      });
    }
  } catch (e) {
    if (openSequence !== SURAH_OPEN_SEQUENCE) return;
    document.getElementById('fsBody').innerHTML = `
      <div style="text-align:center;padding:2rem;color:var(--t3);font-size:14px;line-height:1.8">
        <div style="font-size:40px;margin-bottom:1rem">⚠️</div>
        <h3 style="font-family:var(--fd);font-weight:300;font-size:1.3rem;color:var(--t2);margin-bottom:.5rem">Couldn't load surah</h3>
        <p style="font-size:13px;color:var(--t4)">This usually works fine once deployed to Vercel or GitHub Pages.<br>In some preview environments, external API calls are blocked.</p>
        <a href="https://quran.com/${num}" target="_blank" style="display:inline-block;margin-top:1rem;padding:8px 18px;background:var(--ac);color:#fff;border-radius:9px;font-size:13px">Read on Quran.com →</a>
      </div>`;
  }
}

async function fetchFullSurah(num) {
  if (SURAH_CACHE[num]) return SURAH_CACHE[num];
  const localVerses = QURAN_VERSES.filter((verse) => verse.s === num);
  if (localVerses.length) {
    const verses = localVerses.map((verse) => ({
      key: verse.key || `${verse.s}:${verse.a}`,
      num: verse.a,
      ar: verse.ar,
      en: cleanTranslationText(verse.en),
      tr: cleanTranslationText(verse.tr)
    }));
    SURAH_CACHE[num] = verses;
    return verses;
  }

  const verses = [];
  let page = 1;
  let totalPages = 1;
  do {
    const res = await fetch(`https://api.quran.com/api/v4/verses/by_chapter/${num}?language=en&words=false&translations=20,57&fields=text_uthmani&per_page=50&page=${page}`);
    if (!res.ok) throw new Error(`Failed to fetch chapter ${num}`);
    const data = await res.json();
    totalPages = data.pagination?.total_pages || 1;
    verses.push(...(data.verses || []).map((verse) => {
      const translations = verse.translations || [];
      return {
        key: verse.verse_key,
        num: verse.verse_number,
        ar: verse.text_uthmani,
        en: cleanTranslationText(translations.find((entry) => entry.resource_id === 20)?.text || ''),
        tr: cleanTranslationText(translations.find((entry) => entry.resource_id === 57)?.text || '')
      };
    }));
    page += 1;
  } while (page <= totalPages);

  SURAH_CACHE[num] = verses;
  return verses;
}

function renderFullSurah(num, meta, verses) {
  const bism = num !== 1 && num !== 9 ? '<div class="bism-view">بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ</div>' : '';
  const pill = revelationPill(meta?.type);
  const html = `
    <div class="quran-view-head">
      <div><h2 style="font-family:var(--fd);font-size:1.5rem;font-weight:300;letter-spacing:-.03em;margin-bottom:5px">${meta.en}</h2><p style="font-size:13px;color:var(--t4)">${meta.meaning} · ${meta.ayat} ayat · ${pill}</p></div>
      <div style="font-family:var(--fa);font-size:2.2rem;color:var(--t2)">${meta.ar}</div>
    </div>
    <div class="quran-settings">
      <button class="qset" onclick="fontDec()">A−</button>
      <button class="qset" onclick="fontInc()">A+</button>
      <button class="qset on" id="trBtn" onclick="toggleSurahTr()">Transliteration</button>
      <select class="qset" id="surahTranslationSelect" onchange="changeSurahTranslation(${num}, this.value)" aria-label="Translation">
        ${SURAH_TRANSLATIONS.map((translation) => `<option value="${translation.id}" ${translation.id === ACTIVE_SURAH_TRANSLATION ? 'selected' : ''}>${translation.label}</option>`).join('')}
      </select>
      <label class="qset reciter-setting">Reciter <select class="reciter-select" aria-label="Reciter" onchange="chRec(this.value)">${reciterOptionsHtml()}</select></label>
      <button class="qset" id="continuousBtn" onclick="toggleContinuousPlayback()" aria-pressed="${CONTINUE_NEXT_SURAH}">${CONTINUE_NEXT_SURAH ? 'Continuous · On' : 'Continuous · Off'}</button>
      <button class="qset" id="autoScrollBtn" onclick="toggleAudioAutoScroll()" aria-pressed="${AUTO_SCROLL_AUDIO}">${AUTO_SCROLL_AUDIO ? 'Follow ayah · On' : 'Follow ayah · Off'}</button>
      <details class="qset repeat-range"><summary>Repeat range</summary><div class="repeat-range-menu"><label>From <input id="rangeStart" type="number" min="1" max="${meta.ayat}" value="1" aria-label="First ayah in repeat range"></label><label>To <input id="rangeEnd" type="number" min="1" max="${meta.ayat}" value="${meta.ayat}" aria-label="Last ayah in repeat range"></label><button onclick="playAyahRange(${num},${meta.ayat})">Play range</button></div></details>
      <button class="qset play-surah-btn" id="playSurahBtn" onclick="playFullSurah(${num})">${uiIcon('play', 14)} Play Surah</button>
      <button class="qset" onclick="downloadSurah(${num})">${uiIcon('download', 13)} Full Text</button>
      <button class="qset" onclick="downloadTransliteration(${num})">${uiIcon('download', 13)} Transliteration</button>
      <div class="jump-wrap">
        <input class="jump-inp" type="number" id="jumpInp" min="1" max="${meta.ayat}" placeholder="v#" title="Jump to verse" onkeydown="if(event.key==='Enter')jumpToVerse(${num})"/>
        <button class="jump-btn" onclick="jumpToVerse(${num})">Go</button>
      </div>
    </div>
    ${bism}
    <div class="cs" id="fullAyat">${verses.map(v => fullAyahCard(num, v, meta)).join('')}</div>`;
  document.getElementById('fsBody').innerHTML = html;
  applyFontSize();
  updatePlaySurahButton();
  if (ACTIVE_SURAH_TRANSLATION !== 20) {
    changeSurahTranslation(num, ACTIVE_SURAH_TRANSLATION, true);
  }
}

let SHOW_TR = true;
function toggleSurahTr() {
  SHOW_TR = !SHOW_TR;
  document.querySelectorAll('.full-tr').forEach(e => e.style.display = SHOW_TR ? 'block' : 'none');
  const btn = document.getElementById('trBtn');
  if (btn) btn.classList.toggle('on', SHOW_TR);
}

async function fetchChapterTranslation(num, translationId) {
  if (translationId === 20) {
    const verses = SURAH_CACHE[num] || await fetchFullSurah(num);
    return Object.fromEntries(verses.map((verse) => [verse.num, verse.en]));
  }
  SURAH_TRANSLATION_CACHE[num] ||= {};
  if (SURAH_TRANSLATION_CACHE[num][translationId]) return SURAH_TRANSLATION_CACHE[num][translationId];

  const byVerse = {};
  let page = 1;
  let totalPages = 1;
  do {
    const res = await fetch(`https://api.quran.com/api/v4/verses/by_chapter/${num}?language=en&words=false&translations=${translationId}&fields=text_uthmani&per_page=50&page=${page}`);
    if (!res.ok) throw new Error(`Failed translation fetch for chapter ${num}`);
    const data = await res.json();
    totalPages = data.pagination?.total_pages || 1;
    for (const verse of data.verses || []) {
      byVerse[verse.verse_number] = cleanTranslationText(verse.translations?.[0]?.text || '');
    }
    page += 1;
  } while (page <= totalPages);

  SURAH_TRANSLATION_CACHE[num][translationId] = byVerse;
  return byVerse;
}

async function changeSurahTranslation(num, translationId, silent = false) {
  const id = parseInt(translationId, 10);
  ACTIVE_SURAH_TRANSLATION = id;
  localStorage.setItem('annur_surah_translation', String(id));
  const select = document.getElementById('surahTranslationSelect');
  if (select && String(select.value) !== String(id)) select.value = String(id);

  try {
    const translations = await fetchChapterTranslation(num, id);
    document.querySelectorAll('.full-en[data-verse]').forEach((node) => {
      const verseNumber = Number(node.dataset.verse);
      node.textContent = translations[verseNumber] || '';
    });
    if (!silent) {
      const label = SURAH_TRANSLATIONS.find((translation) => translation.id === id)?.label || 'Translation';
      toast(`${label} loaded`);
    }
  } catch (error) {
    if (!silent) toast('Could not load that translation');
  }
}

function downloadSurah(num) {
  const verses = SURAH_CACHE[num];
  if (!verses) { toast('Load the surah first'); return; }
  const meta = SURAHS.find(s => s.num === num);
  const translationLabel = SURAH_TRANSLATIONS.find((translation) => translation.id === ACTIVE_SURAH_TRANSLATION)?.label || 'English';
  let txt = `${meta.en} (${meta.ar}) — ${meta.meaning}\n`;
  txt += `Translation: ${translationLabel}\n`;
  txt += `${'═'.repeat(50)}\n\n`;
  const activeTranslations = {};
  document.querySelectorAll('.full-en[data-verse]').forEach((node) => {
    activeTranslations[Number(node.dataset.verse)] = node.textContent.trim();
  });
  verses.forEach(v => {
    txt += `[${num}:${v.num}]\n`;
    txt += `${v.ar}\n`;
    if (v.tr) txt += `${v.tr}\n`;
    txt += `${activeTranslations[v.num] || v.en}\n\n`;
  });
  txt += `\nAn Nur · an-nur-eosin.vercel.app`;
  const blob = new Blob([txt], { type: 'text/plain;charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `${meta.en.replace(/[^a-z0-9]/gi,'_')}_Quran.txt`;
  a.click();
  toast('Downloading…');
}

function downloadTransliteration(num) {
  const verses = SURAH_CACHE[num];
  if (!verses) { toast('Load the surah first'); return; }
  const meta = SURAHS.find(s => s.num === num);
  let txt = `An Nur\n`;
  txt += `${meta.en} (${meta.ar}) — Transliteration Edition\n`;
  txt += `${meta.meaning}\n`;
  txt += `${'═'.repeat(50)}\n\n`;
  verses.forEach((v) => {
    txt += `[${num}:${v.num}]\n`;
    txt += `${v.tr || ''}\n\n`;
  });
  txt += `Read online: an-nur-eosin.vercel.app\n`;
  txt += `Built as sadaqah jariyah.\n`;
  const blob = new Blob([txt], { type: 'text/plain;charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `${meta.en.replace(/[^a-z0-9]/gi, '_')}_Transliteration_AnNur.txt`;
  a.click();
  toast('Transliteration downloading…');
}

function fullAyahCard(surahNum, v, meta) {
  const uid = 'fa' + surahNum + '_' + v.num;
  const bmOn = BM.some(b => b.type === 'ayah' && b.s == surahNum && b.a == v.num);
  const isSajda = SAJDA_VERSES.has(`${surahNum}:${v.num}`);
  return `<div class="card" id="card-${uid}">
    <div class="ch">
      <div class="cm"><span class="cs2" style="font-size:13px;font-weight:600;color:var(--t2)">${surahNum}:${v.num}</span>${isSajda ? '<span class="sajda-badge" title="Prostration required">سجدة</span>' : ''}</div>
      <div class="cbs">
        <button class="cb ${bmOn ? 'bm' : ''}" id="bm-${uid}" onclick="toggleBm('${uid}','ayah',${surahNum},${v.num})" title="Bookmark"><svg width="10" height="12" viewBox="0 0 10 12" fill="${bmOn ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"><path d="M1.5 1.5h7v9L5 8 1.5 10.5z"/></svg></button>
        <button class="cb" onclick="playAyah('${uid}',${surahNum},${v.num})" title="Play"><svg width="11" height="12" viewBox="0 0 11 12" fill="currentColor"><path d="M2 1l8 5-8 5z"/></svg></button>
        <button class="cb" onclick="openReflections(${surahNum},${v.num})" title="Reflections" aria-label="Open reflections">${uiIcon('message', 14)}</button>
        <button class="share-btn" onclick="openShareAyah(${surahNum},${v.num})" title="Share ${meta.en} ${surahNum}:${v.num}">
          <svg width="11" height="11" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><circle cx="9.5" cy="2.5" r="1.5"/><circle cx="2.5" cy="6" r="1.5"/><circle cx="9.5" cy="9.5" r="1.5"/><path d="M4 6.8l4 1.9M8 2.8L4 5"/></svg>
        </button>
      </div>
    </div>
    <div class="arabic full-ar">${v.ar}</div>
    ${v.tr ? `<div class="full-tr" style="font-size:13px;color:var(--t3);font-style:italic;line-height:1.7;margin-bottom:.75rem;display:${SHOW_TR?'block':'none'}">${v.tr}</div>` : ''}
    <div class="trs full-en" data-verse="${v.num}">${v.en}</div>
    <div class="aw" id="aw-${uid}">${audioHTML(uid,surahNum,v.num)}</div>
  </div>`;
}

function closeSurah() {
  document.getElementById('fullSurahView').classList.remove('on');
  document.body.style.overflow = '';
}

function fontInc() { FONT_SIZE = Math.min(30, FONT_SIZE + 2); localStorage.setItem('annur_fs', FONT_SIZE); applyFontSize(); }
function fontDec() { FONT_SIZE = Math.max(14, FONT_SIZE - 2); localStorage.setItem('annur_fs', FONT_SIZE); applyFontSize(); }
function applyFontSize() {
  document.querySelectorAll('.full-ar').forEach(e => e.style.fontSize = (FONT_SIZE + 6) + 'px');
  document.querySelectorAll('.full-en').forEach(e => e.style.fontSize = FONT_SIZE + 'px');
}

async function playFullSurah(num) {
  const current = PLAY_QUEUE[PLAY_INDEX];
  if (AUD && PLAY_MODE === 'surah' && current?.s === num) {
    toggleMiniPP();
    return;
  }
  const request = ++PLAY_REQUEST;
  try {
    const track = { s: num, a: 1, uid: `fa${num}_1` };
    PLAY_QUEUE = [track];
    PLAY_INDEX = 0;
    PLAY_MODE = 'surah';
    PLAY_CONTINUOUS = CONTINUE_NEXT_SURAH;
    if (request !== PLAY_REQUEST) return;
    toast(`Preparing ${getSurahMeta(num)?.en || 'surah'} recitation…`);
    await startQueueTrack(PLAY_INDEX);
  } catch (error) {
    console.error('Unable to start surah playback:', error);
    toast('This surah could not be prepared for playback.');
  }
}

function updatePlaySurahButton() {
  const button = document.getElementById('playSurahBtn');
  if (!button) return;
  const activeTrack = PLAY_QUEUE[PLAY_INDEX];
  const isPlayingThisSurah = Boolean(PLAY_MODE === 'surah' && activeTrack?.s === OPEN_SURAH && AUD && !AUD.paused);
  button.innerHTML = `${uiIcon(isPlayingThisSurah ? 'pause' : 'play', 14)} ${isPlayingThisSurah ? 'Pause Surah' : 'Play Surah'}`;
  button.setAttribute('aria-label', isPlayingThisSurah ? 'Pause this surah' : 'Play this surah ayah by ayah');
}

function toggleContinuousPlayback() {
  CONTINUE_NEXT_SURAH = !CONTINUE_NEXT_SURAH;
  localStorage.setItem('annur_continuous', String(CONTINUE_NEXT_SURAH));
  const button = document.getElementById('continuousBtn');
  const modeText = CONTINUE_NEXT_SURAH ? 'Continuous · On' : 'Continuous · Off';
  [button, document.getElementById('mpContinuous')].filter(Boolean).forEach((control) => {
    control.textContent = modeText;
    control.setAttribute('aria-pressed', String(CONTINUE_NEXT_SURAH));
  });
  if (PLAY_QUEUE.length) PLAY_CONTINUOUS = CONTINUE_NEXT_SURAH;
  toast(CONTINUE_NEXT_SURAH ? 'Continuous recitation is on' : 'Continuous recitation is off');
}

// ═══ NAMES ═══
function renderNames(filter = '') {
  const f = filter.toLowerCase();
  const list = f ? NAMES.filter(n => n.tr.toLowerCase().includes(f) || n.mean.toLowerCase().includes(f) || n.desc.toLowerCase().includes(f)) : NAMES;
  document.getElementById('ng').innerHTML = list.map(nameCard).join('');
}
function filterNames(v) { renderNames(v); }
function nameCard(n) {
  return `<div class="ncard" onclick="openName(${n.n})"><div class="n-num">${n.n}</div><div class="n-ar">${n.ar}</div><div class="n-tr">${n.tr}</div><div class="n-mn">${n.mean}</div></div>`;
}
function openName(num) {
  const n = NAMES.find(x => x.n === num);
  if (!n) return;
  const bmOn = BM.some(b => b.type === 'name' && b.n === num);
  const fsv = document.getElementById('fullSurahView');
  fsv.classList.add('on');
  document.body.style.overflow = 'hidden';
  document.getElementById('fsTitle').innerHTML = `Name <span style="color:var(--t3)">#${n.n}</span>`;
  document.getElementById('fsAr').textContent = '';
  document.getElementById('fsBody').innerHTML = `
    <div style="background:var(--bg3);border:.5px solid var(--bd2);border-radius:var(--r3);padding:2.5rem 2rem;box-shadow:var(--sh2);text-align:center">
      <div style="display:inline-block;font-size:12px;color:var(--gd);background:var(--gds);border:.5px solid var(--gdb);border-radius:20px;padding:4px 14px;margin-bottom:1.5rem">Name ${n.n} of 99</div>
      <div style="font-family:var(--fa);font-size:clamp(3rem,8vw,5rem);color:var(--t1);line-height:1.2;margin-bottom:1rem">${n.ar}</div>
      <div style="font-family:var(--fd);font-size:2rem;font-weight:300;color:var(--gd);letter-spacing:-.02em;margin-bottom:.5rem">${n.tr}</div>
      <div style="font-size:16px;color:var(--t2);font-style:italic;margin-bottom:1.5rem">${n.mean}</div>
      <div style="font-size:14.5px;color:var(--t2);line-height:1.8;max-width:600px;margin:0 auto;font-weight:300">${n.desc}</div>
      <button class="fc ${bmOn ? 'on' : ''}" style="margin-top:2rem;padding:8px 16px" onclick="toggleBm('nv','name',${num},0);this.classList.toggle('on')">${bmOn ? 'Bookmarked ✓' : 'Bookmark'}</button>
    </div>`;
}

// ═══ HADITH ═══
function renderHadith(filter = '') {
  const f = filter.toLowerCase();
  const list = f ? HADITH_DATA.filter(h => (h.en + ' ' + h.narr + ' ' + h.cat + ' ' + h.src).toLowerCase().includes(f)) : HADITH_DATA;
  document.getElementById('hg').innerHTML = list.map(h => hadithCard(h, HADITH_DATA.indexOf(h))).join('');
}
function filterHadith(v) { renderHadith(v); }
function hadithCard(h, idx = HADITH_DATA.indexOf(h)) {
  const uid = 'h' + (++CID);
  const bmOn = BM.some(b => b.type === 'hadith' && b.en === h.en);
  const authP = h.auth === 'Sahih' ? '<span class="h-auth">✓ Sahih</span>' : '<span class="h-auth hasan">Hasan</span>';
  return `<div class="hcard">
    <div class="h-head">
      ${authP}
      <span class="h-src">${h.src}</span>
      ${h.num ? `<span class="pill pa">40 Nawawi #${h.num}</span>` : ''}
      <span class="pill pb">${h.cat}</span>
      <button class="cb ${bmOn ? 'bm' : ''}" id="bm-${uid}" onclick="toggleBmHadith('${uid}',\`${h.en.replace(/`/g, '').substring(0, 80)}\`)" style="margin-left:auto"><svg width="10" height="12" viewBox="0 0 10 12" fill="${bmOn ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"><path d="M1.5 1.5h7v9L5 8 1.5 10.5z"/></svg></button>
    </div>
    <div class="h-ar">${h.ar}</div>
    <div class="h-txt">"${h.en}"</div>
    <div class="h-narr">Narrated by ${h.narr}</div>
    <div style="margin-top:.75rem">
      <button class="share-btn" onclick="openShare('hadith',${idx})">
        <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><circle cx="9.5" cy="2.5" r="1.5"/><circle cx="2.5" cy="6" r="1.5"/><circle cx="9.5" cy="9.5" r="1.5"/><path d="M4 6.8l4 1.9M8 2.8L4 5"/></svg>
        Share
      </button>
    </div>
  </div>`;
}
function toggleBmHadith(uid, snippet) {
  const h = HADITH_DATA.find(x => x.en.substring(0, 80) === snippet);
  if (!h) return;
  const i = BM.findIndex(b => b.type === 'hadith' && b.en === h.en);
  if (i === -1) { BM.push({ type: 'hadith', en: h.en }); toast('Saved ✓'); }
  else { BM.splice(i, 1); toast('Removed'); }
  localStorage.setItem('annur_bm', JSON.stringify(BM));
  const btn = document.getElementById('bm-' + uid);
  if (btn) {
    const on = BM.some(b => b.type === 'hadith' && b.en === h.en);
    btn.classList.toggle('bm', on);
    btn.querySelector('svg').setAttribute('fill', on ? 'currentColor' : 'none');
  }
}

// ═══ STORIES ═══
function renderStories() {
  document.getElementById('stg').innerHTML = STORIES_DATA.map((s, i) => storyCard(s, i)).join('');
}
function storyCard(s, idx) {
  const paras = s.body.split('\n\n').map(p => `<p>${p}</p>`).join('');
  const isLong = s.body.split('\n\n').length > 2;
  return `<div class="story-card" id="story-${idx}">
    <div class="story-head">
      <div class="story-ico">${s.icon}</div>
      <div>
        <div class="story-title">${s.name}</div>
        <div class="story-sub">${s.sub}</div>
      </div>
    </div>
    <div class="story-body${isLong ? ' coll' : ''}" id="sbody-${idx}">${paras}</div>
    ${isLong ? `<button class="story-expand" id="sexp-${idx}" onclick="toggleStory(${idx})">
      Read full story
      <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><path d="M2 4l4 4 4-4"/></svg>
    </button>` : ''}
    <div class="story-lesson"><strong>Reflection:</strong> ${s.lesson}</div>
  </div>`;
}
function toggleStory(idx) {
  const body = document.getElementById('sbody-' + idx);
  const btn = document.getElementById('sexp-' + idx);
  const isOpen = !body.classList.contains('coll');
  body.classList.toggle('coll', isOpen);
  btn.classList.toggle('open', !isOpen);
  btn.innerHTML = (isOpen ? 'Read full story' : 'Show less') +
    `<svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><path d="${isOpen ? 'M2 4l4 4 4-4' : 'M2 8l4-4 4 4'}"/></svg>`;
  if (isOpen) document.getElementById('story-' + idx)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

// ═══ BOOKMARKS ═══
function renderBookmarks() {
  document.getElementById('bmc').textContent = BM.length + ' saved';
  if (!BM.length) {
    document.getElementById('bg2').innerHTML = '';
    document.getElementById('be').style.display = 'block';
    return;
  }
  document.getElementById('be').style.display = 'none';
  let html = '';
  const aBm = BM.filter(b => b.type === 'ayah');
  const nBm = BM.filter(b => b.type === 'name');
  const hBm = BM.filter(b => b.type === 'hadith');
  if (aBm.length) {
    const matched = aBm.map(b => getVerseRecord(b.s, b.a)).filter(Boolean);
    if (matched.length) html += `<h3 style="font-family:var(--fd);font-size:.95rem;color:var(--t3);margin:1rem 0 .5rem">Ayat (${matched.length})</h3><div class="cs">${matched.map(a => cardHTML(a)).join('')}</div>`;
  }
  if (nBm.length) {
    const matched = nBm.map(b => NAMES.find(n => n.n === b.n)).filter(Boolean);
    html += `<h3 style="font-family:var(--fd);font-size:.95rem;color:var(--t3);margin:1.5rem 0 .5rem">Names (${matched.length})</h3><div class="names-grid">${matched.map(nameCard).join('')}</div>`;
  }
  if (hBm.length) {
    const matched = hBm.map(b => HADITH_DATA.find(h => h.en === b.en)).filter(Boolean);
    html += `<h3 style="font-family:var(--fd);font-size:.95rem;color:var(--t3);margin:1.5rem 0 .5rem">Hadith (${matched.length})</h3>${matched.map(hadithCard).join('')}`;
  }
  document.getElementById('bg2').innerHTML = html;
}
function toggleBm(uid, type, s, a) {
  const i = BM.findIndex(b => {
    if (type === 'ayah') return b.type === 'ayah' && b.s == s && b.a == a;
    if (type === 'name') return b.type === 'name' && b.n === s;
    return false;
  });
  if (i === -1) {
    if (type === 'ayah') BM.push({ type, s, a });
    else if (type === 'name') BM.push({ type, n: s });
    toast('Saved ✓');
  } else {
    BM.splice(i, 1);
    toast('Removed');
  }
  localStorage.setItem('annur_bm', JSON.stringify(BM));
  const btn = document.getElementById('bm-' + uid);
  if (btn) {
    const on = BM.some(b => {
      if (type === 'ayah') return b.type === 'ayah' && b.s == s && b.a == a;
      if (type === 'name') return b.type === 'name' && b.n === s;
    });
    btn.classList.toggle('bm', on);
    const svg = btn.querySelector('svg');
    if (svg) svg.setAttribute('fill', on ? 'currentColor' : 'none');
  }
}

// ═══ AYAH CARDS ═══
function cardHTML(a, q = '') {
  const verse = enrichVerse(a);
  const uid = 'c' + (++CID);
  const bmOn = BM.some(b => b.type === 'ayah' && b.s == verse.s && b.a == verse.a);
  const pill = revelationPill(verse.rev);
  const resultClick = q ? ` onclick="openSearchVerse(event,${verse.s},${verse.a})" style="cursor:pointer"` : '';
  return `<div class="card" id="card-${uid}"${resultClick}>
    <div class="ch">
      <div class="cm">${pill}<span class="cr">${verse.sn}</span><span class="cs2">· ${verse.s}:${verse.a}</span></div>
      <div class="cbs">
        <button class="cb" title="Transliteration" onclick="toggleTr('${uid}')"><svg width="13" height="10" viewBox="0 0 13 10" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"><path d="M1.5 2.5h10M1.5 5h7M1.5 7.5h5"/></svg></button>
        <button class="cb ${bmOn ? 'bm' : ''}" id="bm-${uid}" onclick="toggleBm('${uid}','ayah',${verse.s},${verse.a})"><svg width="10" height="12" viewBox="0 0 10 12" fill="${bmOn ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"><path d="M1.5 1.5h7v9L5 8 1.5 10.5z"/></svg></button>
        <button class="cb" onclick="playAyah('${uid}',${verse.s},${verse.a})"><svg width="11" height="12" viewBox="0 0 11 12" fill="currentColor"><path d="M2 1l8 5-8 5z"/></svg></button>
        <button class="share-btn" onclick="openShareAyah(${verse.s},${verse.a})" title="Share ${verse.sn} ${verse.s}:${verse.a}">
          <svg width="11" height="11" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><circle cx="9.5" cy="2.5" r="1.5"/><circle cx="2.5" cy="6" r="1.5"/><circle cx="9.5" cy="9.5" r="1.5"/><path d="M4 6.8l4 1.9M8 2.8L4 5"/></svg>
        </button>
      </div>
    </div>
    <div class="arabic">${verse.ar}</div>
    <div class="trl on" id="trl-${uid}">${q ? highlightSearchText(verse.tr || '', q) : (verse.tr || '')}</div>
    <div class="trs">${q ? highlightSearchText(verse.en, q) : verse.en}</div>
    <div class="aw" id="aw-${uid}">${audioHTML(uid,verse.s,verse.a)}</div>
  </div>`;
}
function toggleTr(uid) { document.getElementById('trl-' + uid)?.classList.toggle('on'); }
function openSearchVerse(event, surah, ayah) {
  if (event.target.closest('button, a, select, input')) return;
  openSurah(surah, ayah);
}
function hl(t, q) {
  return highlightSearchText(t, q);
}

// ═══ AUDIO ═══
let MINI_SURAH = 0, MINI_AYAH = 0;

function uiIcon(name, size = 16) {
  const paths = {
    play: '<path d="M8 5v14l11-7z" fill="currentColor" stroke="none"/>',
    pause: '<path d="M8 5h3v14H8zM15 5h3v14h-3z" fill="currentColor" stroke="none"/>',
    previous: '<path d="M19 5 9 12l10 7V5ZM5 5v14"/>',
    next: '<path d="m5 5 10 7-10 7V5Zm14 0v14"/>',
    repeat: '<path d="m17 2 4 4-4 4M3 11V9a3 3 0 0 1 3-3h15M7 22l-4-4 4-4m14-1v2a3 3 0 0 1-3 3H3"/>',
    message: '<path d="M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8v.5Z"/>',
    download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/>',
    stop: '<rect x="6" y="6" width="12" height="12" rx="2"/>'
  };
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name] || ''}</svg>`;
}

function reciterOptionsHtml() {
  return ['Murattal', 'Mujawwad'].map((style) => `<optgroup label="${style}">${RECITERS.filter((reciter) => reciter.style === style).map((reciter) => `<option value="${reciter.id}" ${reciter.id === REC ? 'selected' : ''}>${reciter.name}</option>`).join('')}</optgroup>`).join('');
}

function audioHTML(uid, s, a) {
  return `<button class="pc" id="pc-${uid}" onclick="playAyah('${uid}',${s},${a})" aria-label="Play or pause ayah">${uiIcon('play', 13)}</button>
    <div class="pw"><div class="pb2" onclick="seekA(event,this)"><div class="pf" id="pf-${uid}"></div></div><span class="pt" id="pt-${uid}">0:00</span></div>
    <select class="rs" aria-label="Reciter" onchange="chRec(this.value)">${reciterOptionsHtml()}</select>`;
}

function playAyah(uid, s, a) {
  PLAY_REQUEST += 1;
  const aw = document.getElementById('aw-' + uid);
  if (aw) aw.classList.add('on');
  if (AUDID === uid && AUD && !AUD.ended) {
    if (AUD.paused) AUD.play().catch(() => toast('Playback could not resume. Tap play to try again.'));
    else AUD.pause();
    return;
  }
  PLAY_QUEUE = [{ s, a, uid }];
  PLAY_INDEX = 0;
  PLAY_MODE = 'single';
  PLAY_CONTINUOUS = false;
  startQueueTrack(0);
}

function playAyahRange(s, maxAyah) {
  const start = Number(document.getElementById('rangeStart')?.value || 1);
  const end = Number(document.getElementById('rangeEnd')?.value || maxAyah);
  if (!Number.isInteger(start) || !Number.isInteger(end) || start < 1 || end > maxAyah || start > end) {
    toast(`Choose a valid ayah range from 1 to ${maxAyah}.`);
    return;
  }
  LOOP_SURAH = s; LOOP_START = start; LOOP_END = end;
  PLAY_QUEUE = [{ s, a: start, uid: `fa${s}_${start}` }];
  PLAY_INDEX = 0; PLAY_MODE = 'range'; PLAY_CONTINUOUS = false;
  startQueueTrack(0);
  toast(`Repeating ${s}:${start}–${s}:${end}`);
}

function audioUrl(track, reciter = REC) {
  const edition = RECITERS.find((entry) => entry.id === reciter) || RECITERS[0];
  const audioNumber = AYAH_AUDIO_NUMBER.get(`${track.s}:${track.a}`);
  if (!audioNumber) throw new Error(`No audio index found for ayah ${track.s}:${track.a}`);
  return `https://cdn.islamic.network/quran/audio/${edition.bitrate}/${edition.id}/${audioNumber}.mp3`;
}

function clearPreload() {
  if (PRELOAD_AUD) { PRELOAD_AUD.pause(); PRELOAD_AUD.removeAttribute('src'); PRELOAD_AUD.load(); }
  PRELOAD_AUD = null;
  PRELOAD_URL = '';
}

function prepareNextTrack() {
  const current = PLAY_QUEUE[PLAY_INDEX];
  let next = PLAY_QUEUE[PLAY_INDEX + 1];
  if (!next && current && (PLAY_MODE === 'surah' || PLAY_CONTINUOUS)) {
    const finalAyah = getSurahMeta(current.s)?.ayat || current.a;
    if (current.a < finalAyah) next = { s: current.s, a: current.a + 1, uid: `fa${current.s}_${current.a + 1}` };
    else if (CONTINUE_NEXT_SURAH && current.s < 114) next = { s: current.s + 1, a: 1, uid: `fa${current.s + 1}_1` };
  }
  if (!next) return;
  const url = audioUrl(next);
  if (PRELOAD_URL === url) return;
  clearPreload();
  PRELOAD_URL = url;
  PRELOAD_AUD = new Audio(url);
  PRELOAD_AUD.preload = 'auto';
  PRELOAD_AUD.load();
}

function setActiveAyahCard(track) {
  const previousCard = document.querySelector('.card.audio-active');
  if (previousCard) { previousCard.classList.remove('audio-active'); previousCard.removeAttribute('aria-current'); }
  if (!track) return;
  const card = document.getElementById(`card-${track.uid}`);
  if (card) { card.classList.add('audio-active'); card.setAttribute('aria-current', 'true'); }
  if (card && AUTO_SCROLL_AUDIO) card.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

async function startQueueTrack(index, resumeAt = 0, wasPaused = false, fallbackIndex = 0) {
  const track = PLAY_QUEUE[index];
  if (!track) return;
  PLAY_INDEX = index;
  const session = ++PLAY_SESSION;
  const previousAudio = AUD;
  if (previousAudio) previousAudio.pause();
  const verse = getVerseRecord(track.s, track.a);
  const meta = getSurahMeta(track.s);
  setActiveAyahCard(track);
  MINI_SURAH = track.s; MINI_AYAH = track.a;
  showMiniPlayer(`${meta?.en || 'Surah'} · ${track.s}:${track.a}`, verse?.ar || '');
  document.getElementById('mpFill').style.width = '0%';
  document.getElementById('mpTime').textContent = `${fmt(resumeAt)} / 0:00`;
  document.getElementById('mpReciter').textContent = `${RECITERS.find((reciter) => reciter.id === REC)?.name || 'Reciter'} · ${RECITERS.find((reciter) => reciter.id === REC)?.style || ''}`;
  document.querySelectorAll('.rs,.reciter-select,.mp-reciter-select').forEach((select) => { select.value = REC; });
  const candidates = [...new Set([REC, ...(REC === 'ar.alafasy' ? [] : ['ar.alafasy'])])];
  if (fallbackIndex >= candidates.length) {
    AUD = null; AUDID = null; updateMiniState(false);
    showAudioErr(track.uid);
    updatePlaySurahButton();
    toast('This recitation could not be loaded. Check your connection and try another reciter.');
    return;
  }
  const url = audioUrl(track, candidates[fallbackIndex]);
  const nextAudio = PRELOAD_URL === url ? PRELOAD_AUD : null;
  if (nextAudio) { PRELOAD_AUD = null; PRELOAD_URL = ''; }
  else clearPreload();
  AUD = nextAudio || new Audio(url);
  AUD.preload = 'auto';
  AUD.playbackRate = AUDIO_RATE;
  AUDID = track.uid;
  const audio = AUD;
  const isCurrent = () => session === PLAY_SESSION && AUD === audio;
  audio.addEventListener('play', () => { if (!isCurrent()) return; setPI(track.uid, true); updateMiniState(true); updatePlaySurahButton(); });
  audio.addEventListener('pause', () => { if (!isCurrent()) return; setPI(track.uid, false); updateMiniState(false); updatePlaySurahButton(); });
  audio.addEventListener('loadedmetadata', () => { if (isCurrent() && resumeAt > 0 && Number.isFinite(audio.duration)) audio.currentTime = Math.min(resumeAt, Math.max(0, audio.duration - .25)); });
  audio.addEventListener('loadedmetadata', () => { if (isCurrent()) updateAudioTime(); });
  audio.addEventListener('ended', () => { if (isCurrent()) advanceQueue(); });
  audio.addEventListener('timeupdate', () => {
    if (!isCurrent()) return;
    const pct = audio.duration ? `${audio.currentTime / audio.duration * 100}%` : '0%';
    const pf = document.getElementById(`pf-${track.uid}`), pt = document.getElementById(`pt-${track.uid}`);
    if (pf) pf.style.width = pct;
    if (pt) pt.textContent = fmt(audio.currentTime);
    document.getElementById('mpFill').style.width = pct;
    updateAudioTime(audio);
    const slider = document.getElementById('mpProg');
    if (slider && audio.duration) { slider.setAttribute('aria-valuenow', String(Math.round(audio.currentTime / audio.duration * 100))); slider.setAttribute('aria-valuetext', `${fmt(audio.currentTime)} of ${fmt(audio.duration)}`); }
    if (audio.duration && audio.duration - audio.currentTime < 12) prepareNextTrack();
  });
  audio.addEventListener('error', () => { if (isCurrent()) startQueueTrack(index, 0, false, fallbackIndex + 1); }, { once: true });
  if (wasPaused) { if (resumeAt > 0) audio.addEventListener('canplay', () => { if (isCurrent()) audio.currentTime = resumeAt; }, { once: true }); updateMiniState(false); return; }
  try {
    await audio.play();
    if (isCurrent() && resumeAt > 0 && audio.readyState >= 2) audio.currentTime = Math.min(resumeAt, Math.max(0, (audio.duration || resumeAt) - .25));
  } catch (error) {
    if (isCurrent()) {
      if (error?.name === 'NotAllowedError') {
        setPI(track.uid, false); updateMiniState(false);
        toast('Tap play to allow recitation audio.');
      } else if (fallbackIndex + 1 < candidates.length) startQueueTrack(index, 0, false, fallbackIndex + 1);
      else { setPI(track.uid, false); updateMiniState(false); toast('Check your connection and try again.'); }
    }
  }
}

async function advanceQueue() {
  const session = PLAY_SESSION;
  const finished = PLAY_QUEUE[PLAY_INDEX];
  if (finished) {
    setPI(finished.uid, false);
    const progress = document.getElementById(`pf-${finished.uid}`);
    if (progress) progress.style.width = '0%';
  }
  if (PLAY_INDEX + 1 < PLAY_QUEUE.length) {
    await startQueueTrack(PLAY_INDEX + 1);
    return;
  }
  const last = PLAY_QUEUE[PLAY_INDEX];
  if (PLAY_MODE === 'range' && last) {
    const nextAyah = last.a >= LOOP_END ? LOOP_START : last.a + 1;
    PLAY_QUEUE = [{ s: LOOP_SURAH, a: nextAyah, uid: `fa${LOOP_SURAH}_${nextAyah}` }]; PLAY_INDEX = 0;
    await startQueueTrack(0);
    return;
  }
  if (REPEAT_MODE === 'ayah' && last) {
    PLAY_QUEUE = [last]; PLAY_INDEX = 0;
    await startQueueTrack(0);
    return;
  }
  const lastAyah = getSurahMeta(last?.s)?.ayat || last?.a || 0;
  if (REPEAT_MODE === 'surah' && PLAY_MODE === 'surah' && last && last.a >= lastAyah) {
    const first = { s: last.s, a: 1, uid: `fa${last.s}_1` };
    PLAY_QUEUE = [first]; PLAY_INDEX = 0;
    await startQueueTrack(PLAY_INDEX);
    return;
  }
  if (PLAY_MODE === 'surah' || PLAY_CONTINUOUS) {
    try {
      if (last && last.a < lastAyah) {
        const nextTrack = { s: last.s, a: last.a + 1, uid: `fa${last.s}_${last.a + 1}` };
        PLAY_QUEUE = PLAY_QUEUE.slice(0, PLAY_INDEX + 1).concat(nextTrack);
        await startQueueTrack(PLAY_INDEX + 1);
        return;
      }
      if (last?.s >= 114 || (PLAY_MODE === 'single' && !CONTINUE_NEXT_SURAH)) {
        PLAY_MODE = 'single';
        PLAY_CONTINUOUS = false;
        AUDID = null;
        updateMiniState(false);
        updatePlaySurahButton();
        toast('Qur’an recitation complete 🤍');
        return;
      }
      const nextSurah = last.s + 1;
      if (session !== PLAY_SESSION) return;
      if (!CONTINUE_NEXT_SURAH) {
        PLAY_MODE = 'single';
        PLAY_CONTINUOUS = false;
        AUDID = null;
        updateMiniState(false);
        updatePlaySurahButton();
        toast('Surah recitation complete 🤍');
        return;
      }
      PLAY_QUEUE = [{ s: nextSurah, a: 1, uid: `fa${nextSurah}_1` }];
      PLAY_INDEX = 0;
      await startQueueTrack(0);
      return;
    } catch (error) {
      console.error('Unable to continue into the next surah:', error);
      PLAY_CONTINUOUS = false;
      toast('The next surah could not be loaded. Recitation has paused.');
      return;
    }
  }
  const completedMode = PLAY_MODE;
  AUDID = null;
  PLAY_MODE = 'single';
  updateMiniState(false);
  updatePlaySurahButton();
  toast(completedMode === 'surah' ? 'Surah recitation complete 🤍' : 'Ayah recitation complete 🤍');
}

function skipAudio(direction) {
  if (!PLAY_QUEUE.length) return;
  const nextIndex = PLAY_INDEX + direction;
  if (nextIndex >= 0 && nextIndex < PLAY_QUEUE.length) startQueueTrack(nextIndex);
  else {
    const current = PLAY_QUEUE[PLAY_INDEX];
    if (!current) return;
    if (direction < 0 && AUD && AUD.currentTime > 3) { AUD.currentTime = 0; return; }
    if (PLAY_MODE === 'range') {
      const targetAyah = current.a + direction;
      const nextAyah = targetAyah < LOOP_START ? LOOP_END : targetAyah > LOOP_END ? LOOP_START : targetAyah;
      const item = { s: LOOP_SURAH, a: nextAyah, uid: `fa${LOOP_SURAH}_${nextAyah}` };
      PLAY_QUEUE = [item]; PLAY_INDEX = 0; startQueueTrack(0); return;
    }
    let adjacent;
    if (direction > 0) {
      const lastAyah = getSurahMeta(current.s)?.ayat || current.a;
      adjacent = current.a < lastAyah ? { s: current.s, a: current.a + 1 } : current.s < 114 ? { s: current.s + 1, a: 1 } : null;
    } else {
      adjacent = current.a > 1
        ? { s: current.s, a: current.a - 1 }
        : current.s > 1 ? { s: current.s - 1, a: getSurahMeta(current.s - 1)?.ayat || 1 } : null;
    }
    if (!adjacent) { toast(direction > 0 ? 'You have reached the final ayah.' : 'You are at the first ayah.'); return; }
    const item = { ...adjacent, uid: `fa${adjacent.s}_${adjacent.a}` };
    if (direction > 0) {
      PLAY_QUEUE = PLAY_QUEUE.slice(0, PLAY_INDEX + 1).concat(item);
      PLAY_INDEX = PLAY_QUEUE.length - 2;
      startQueueTrack(PLAY_INDEX + 1);
    } else {
      PLAY_QUEUE = [item, ...PLAY_QUEUE.slice(PLAY_INDEX)];
      startQueueTrack(0);
    }
  }
}

function stopAud() {
  PLAY_REQUEST += 1;
  PLAY_SESSION += 1;
  if (AUD) { AUD.pause(); if (AUDID) setPI(AUDID, false); AUD = null; AUDID = null; }
  PLAY_QUEUE = []; PLAY_INDEX = -1; PLAY_CONTINUOUS = false;
  PLAY_MODE = 'single';
  setActiveAyahCard(null);
  clearPreload();
  hideMiniPlayer();
  updatePlaySurahButton();
}
function setPI(uid, pl) {
  const btn = document.getElementById('pc-' + uid);
  if (!btn) return;
  btn.innerHTML = uiIcon(pl ? 'pause' : 'play', 13);
}
function chRec(v) {
  if (!RECITERS.some((reciter) => reciter.id === v)) return;
  if (v === REC) return;
  const position = AUD?.currentTime || 0, paused = !AUD || AUD.paused;
  PLAY_REQUEST += 1;
  REC = v;
  localStorage.setItem('annur_rec', v);
  document.querySelectorAll('.rs,.reciter-select,.mp-reciter-select').forEach((select) => { select.value = REC; });
  if (PLAY_QUEUE[PLAY_INDEX]) {
    startQueueTrack(PLAY_INDEX, position, paused);
    toast(`Reciter changed to ${RECITERS.find((reciter) => reciter.id === REC)?.name}`);
  }
}
function toggleRepeatSurah() {
  if (PLAY_MODE === 'range') { PLAY_MODE = 'single'; PLAY_CONTINUOUS = false; }
  const modes = ['off', 'ayah', 'surah'];
  REPEAT_MODE = modes[(modes.indexOf(REPEAT_MODE) + 1) % modes.length];
  localStorage.setItem('annur_repeat_mode', REPEAT_MODE);
  localStorage.setItem('annur_repeat_surah', String(REPEAT_MODE === 'surah'));
  const button = document.getElementById('mpRepeat');
  const labels = { off: 'Repeat · Off', ayah: 'Repeat · Ayah', surah: 'Repeat · Surah' };
  if (button) { button.textContent = labels[REPEAT_MODE]; button.setAttribute('aria-pressed', String(REPEAT_MODE !== 'off')); button.title = `Repeat mode: ${REPEAT_MODE}`; }
  toast(labels[REPEAT_MODE]);
}
function toggleAudioAutoScroll() {
  AUTO_SCROLL_AUDIO = !AUTO_SCROLL_AUDIO;
  localStorage.setItem('annur_audio_scroll', String(AUTO_SCROLL_AUDIO));
  const button = document.getElementById('autoScrollBtn');
  if (button) { button.textContent = AUTO_SCROLL_AUDIO ? 'Follow ayah · On' : 'Follow ayah · Off'; button.setAttribute('aria-pressed', String(AUTO_SCROLL_AUDIO)); }
  toast(AUTO_SCROLL_AUDIO ? 'Ayah follow is on' : 'Ayah follow is off');
}
function setAudioRate(value) {
  const rate = Number(value);
  if (!Number.isFinite(rate) || rate < .5 || rate > 2) return;
  AUDIO_RATE = rate;
  localStorage.setItem('annur_audio_rate', String(rate));
  if (AUD) AUD.playbackRate = rate;
  const select = document.getElementById('mpSpeed');
  if (select) select.value = String(rate);
}
function seekA(e, bar) { if (!AUD || !AUD.duration) return; const r = bar.getBoundingClientRect(); AUD.currentTime = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)) * AUD.duration; }
function fmt(s) { return `${Math.floor(s / 60)}:${Math.floor(s % 60).toString().padStart(2, '0')}`; }
function showAudioErr(uid) {
  const aw = document.getElementById('aw-' + uid);
  if (aw) aw.innerHTML = `<div style="font-size:12.5px;color:var(--t3);width:100%">Audio unavailable right now. Check your connection or choose another reciter.</div>`;
  const status = document.getElementById('mpReciter');
  if (status) status.textContent = 'Audio unavailable · choose another reciter';
}

// ═══ MINI PLAYER ═══
function showMiniPlayer(ref, ar) {
  document.getElementById('mpRef').textContent = ref;
  document.getElementById('mpAr').textContent = ar || '—';
  const reciterSelect = document.getElementById('mpReciterSelect');
  if (reciterSelect) { reciterSelect.innerHTML = reciterOptionsHtml(); reciterSelect.value = REC; }
  const continuousButton = document.getElementById('mpContinuous');
  if (continuousButton) {
    continuousButton.textContent = CONTINUE_NEXT_SURAH ? 'Continuous · On' : 'Continuous · Off';
    continuousButton.setAttribute('aria-pressed', String(CONTINUE_NEXT_SURAH));
  }
  const repeatButton = document.getElementById('mpRepeat');
  if (repeatButton) { const labels = { off: 'Repeat · Off', ayah: 'Repeat · Ayah', surah: 'Repeat · Surah' }; const range = PLAY_MODE === 'range'; repeatButton.textContent = range ? 'Repeat · Range' : labels[REPEAT_MODE]; repeatButton.setAttribute('aria-pressed', String(range || REPEAT_MODE !== 'off')); repeatButton.title = range ? `Repeating ayat ${LOOP_SURAH}:${LOOP_START}–${LOOP_SURAH}:${LOOP_END}` : `Repeat mode: ${REPEAT_MODE}`; }
  const speedSelect = document.getElementById('mpSpeed');
  if (speedSelect) speedSelect.value = String(AUDIO_RATE);
  updateAudioTime();
  document.getElementById('miniPlayer').classList.add('on');
}
function hideMiniPlayer() {
  document.getElementById('miniPlayer').classList.remove('on');
  document.getElementById('mpFill').style.width = '0%';
}
function closeMiniPlayer() { stopAud(); }
function toggleMiniPP() {
  if (!AUD) return;
  if (AUD.paused) AUD.play().catch(() => toast('Playback could not resume. Tap play to try again.'));
  else AUD.pause();
}
function updateMiniState(playing) {
  const btn = document.getElementById('mpPlay');
  if (!btn) return;
  btn.innerHTML = uiIcon(playing ? 'pause' : 'play', 15);
  btn.setAttribute('aria-label', playing ? 'Pause recitation' : 'Resume recitation');
}
function updateAudioTime(audio = AUD) {
  const label = document.getElementById('mpTime');
  if (!label) return;
  const elapsed = audio?.currentTime || 0;
  const duration = Number.isFinite(audio?.duration) ? audio.duration : 0;
  label.textContent = `${fmt(elapsed)} / ${fmt(duration)}`;
}
function seekMini(e, bar) {
  if (!AUD || !AUD.duration) return;
  const r = bar.getBoundingClientRect();
  AUD.currentTime = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)) * AUD.duration;
}
function seekMiniKey(event) {
  if (!AUD || !AUD.duration) return;
  const steps = { ArrowLeft: -5, ArrowDown: -5, ArrowRight: 5, ArrowUp: 5, PageDown: -15, PageUp: 15 };
  if (event.key === 'Home') AUD.currentTime = 0;
  else if (event.key === 'End') AUD.currentTime = AUD.duration;
  else if (steps[event.key]) AUD.currentTime = Math.max(0, Math.min(AUD.duration, AUD.currentTime + steps[event.key]));
  else return;
  event.preventDefault();
}

// ═══ PRAYER TIMES ═══
function loadPrayerTimes() {
  if (!navigator.geolocation) {
    document.getElementById('prBody').innerHTML = '<div class="es on"><h3>Location needed</h3><p>Your browser does not support geolocation.</p></div>';
    return;
  }
  document.getElementById('prLoc').textContent = 'Getting location…';
  navigator.geolocation.getCurrentPosition(
    pos => fetchPrayer(pos.coords.latitude, pos.coords.longitude),
    err => {
      document.getElementById('prBody').innerHTML = `<div class="es on"><h3>Location denied</h3><p>Enable location to see prayer times for your area.</p><button class="fc" onclick="loadPrayerTimes()" style="margin-top:1rem">Try again</button></div>`;
    },
    { timeout: 10000, enableHighAccuracy: false }
  );
}

async function fetchPrayer(lat, lng) {
  try {
    const res = await fetch(`https://api.aladhan.com/v1/timings?latitude=${lat}&longitude=${lng}&method=2`);
    const data = await res.json();
    if (data.code !== 200) throw new Error();
    const t = data.data.timings;
    const city = data.data.meta.timezone || 'Your location';
    document.getElementById('prLoc').textContent = city;

    const now = new Date();
    const curMin = now.getHours() * 60 + now.getMinutes();
    const prayers = [
      { name: 'Fajr', time: t.Fajr },
      { name: 'Sunrise', time: t.Sunrise },
      { name: 'Dhuhr', time: t.Dhuhr },
      { name: 'Asr', time: t.Asr },
      { name: 'Maghrib', time: t.Maghrib },
      { name: 'Isha', time: t.Isha }
    ];
    let nextIdx = prayers.findIndex(p => {
      const [h, m] = p.time.split(':').map(Number);
      return h * 60 + m > curMin;
    });
    if (nextIdx === -1) nextIdx = 0;

    const nextPrayer = prayers[nextIdx];
    document.getElementById('prBody').innerHTML = `
      <div class="pcd">
        <div>
          <div class="pcd-lbl">Next Prayer</div>
          <div class="pcd-name">${nextPrayer.name}</div>
          <div class="pcd-sub">${nextPrayer.time}</div>
        </div>
        <div style="text-align:right">
          <div class="pcd-lbl">Time remaining</div>
          <div class="pcd-timer" id="pcdTimer">--:--</div>
        </div>
      </div>
      <div class="prayer-grid">
        ${prayers.map((p, i) => `
          <div class="prayer-card ${i === nextIdx ? 'next' : ''}">
            <div class="p-name">${p.name}</div>
            <div class="p-time">${p.time}</div>
            ${i === nextIdx ? '<div class="p-next">Next ↑</div>' : ''}
          </div>`).join('')}
      </div>
      <div style="text-align:center;margin-top:1rem;padding:13px 15px;background:var(--bg3);border:.5px solid var(--bd1);border-radius:var(--r2);font-size:12.5px;color:var(--t3)">📅 ${data.data.date.readable} · ${data.data.date.hijri.date} AH<br>Method: ISNA · Timings may vary slightly by method</div>`;
    startPrayerCountdown(nextPrayer.time);
  } catch (e) {
    document.getElementById('prBody').innerHTML = `<div class="es on"><h3>Couldn't load prayer times</h3><p>This usually works once deployed. Try again in a moment.</p></div>`;
  }
}

let PRAYER_TIMER = null;
function startPrayerCountdown(timeStr) {
  if (PRAYER_TIMER) clearInterval(PRAYER_TIMER);
  function tick() {
    const el = document.getElementById('pcdTimer');
    if (!el) { clearInterval(PRAYER_TIMER); return; }
    const now = new Date();
    const [h, m] = timeStr.split(':').map(Number);
    const target = new Date(now); target.setHours(h, m, 0, 0);
    if (target <= now) target.setDate(target.getDate() + 1);
    const diff = Math.max(0, Math.floor((target - now) / 1000));
    const hh = Math.floor(diff / 3600), mm = Math.floor((diff % 3600) / 60), ss = diff % 60;
    el.textContent = `${String(hh).padStart(2,'0')}:${String(mm).padStart(2,'0')}:${String(ss).padStart(2,'0')}`;
  }
  tick();
  PRAYER_TIMER = setInterval(tick, 1000);
}

// ═══ TASBIH ═══
function updateTasbihRing() {
  const ring = document.getElementById('tRingProg');
  if (!ring) return;
  const offset = 490 * (1 - Math.min(TASBIH, TASBIH_TARGET) / TASBIH_TARGET);
  ring.setAttribute('stroke-dashoffset', offset.toFixed(1));
  const wrap = document.querySelector('.tasbih-ring');
  if (wrap) wrap.classList.toggle('done', TASBIH >= TASBIH_TARGET);
}
function updateSeqButtons() {
  document.querySelectorAll('.tas-seq-btn').forEach((btn, i) => {
    btn.classList.toggle('on', i === TASBIH_SEQ_IDX);
  });
  const lbl = document.getElementById('tCycleLabel');
  if (lbl) lbl.textContent = TASBIH_SEQ[TASBIH_SEQ_IDX].tr.split('—')[0].trim();
}
function loadTasbih() {
  const seq = TASBIH_SEQ[TASBIH_SEQ_IDX];
  TASBIH_DHIKR = seq.ar; TASBIH_TR = seq.tr; TASBIH_TARGET = seq.target;
  document.getElementById('tCount').textContent = TASBIH;
  document.getElementById('tDhikr').textContent = TASBIH_DHIKR;
  document.getElementById('tTr').textContent = TASBIH_TR;
  document.getElementById('tTarget').textContent = `Target: ${TASBIH_TARGET}`;
  const cyc = document.getElementById('tCycles');
  if (cyc) cyc.textContent = TASBIH_CYCLES > 0 ? `${TASBIH_CYCLES} cycle${TASBIH_CYCLES !== 1 ? 's' : ''} today` : '';
  updateTasbihRing();
  updateSeqButtons();
}
function setSeqDhikr(idx) {
  if (!TASBIH_SEQ[idx]) return;
  TASBIH_SEQ_IDX = idx;
  localStorage.setItem('annur_tas_seq', idx);
  TASBIH = 0;
  localStorage.setItem('annur_tas', 0);
  loadTasbih();
}
function incTasbih() {
  TASBIH++;
  localStorage.setItem('annur_tas', TASBIH);
  document.getElementById('tCount').textContent = TASBIH;
  if (navigator.vibrate) navigator.vibrate(10);
  const btn = document.querySelector('.tasbih-btn');
  if (btn) { btn.classList.remove('tap'); void btn.offsetWidth; btn.classList.add('tap'); }
  updateTasbihRing();
  if (TASBIH >= TASBIH_TARGET) {
    const nextIdx = TASBIH_SEQ_IDX + 1;
    if (nextIdx < TASBIH_SEQ.length) {
      if (navigator.vibrate) navigator.vibrate([30, 20, 60]);
      setTimeout(() => {
        TASBIH_SEQ_IDX = nextIdx;
        localStorage.setItem('annur_tas_seq', nextIdx);
        TASBIH = 0;
        localStorage.setItem('annur_tas', 0);
        loadTasbih();
        toast(`✓ ${TASBIH_SEQ[nextIdx - 1].tr.split('—')[0].trim()} complete → ${TASBIH_SEQ[nextIdx].tr.split('—')[0].trim()}`);
      }, 400);
    } else {
      // Full cycle complete
      TASBIH_CYCLES++;
      const today = new Date().toDateString();
      localStorage.setItem('annur_tas_cycles_' + today, TASBIH_CYCLES);
      if (navigator.vibrate) navigator.vibrate([50, 20, 100, 20, 150]);
      setTimeout(() => {
        TASBIH_SEQ_IDX = 0;
        localStorage.setItem('annur_tas_seq', 0);
        TASBIH = 0;
        localStorage.setItem('annur_tas', 0);
        loadTasbih();
        toast(`🤲 Tasbih complete! ${TASBIH_CYCLES} cycle${TASBIH_CYCLES !== 1 ? 's' : ''} today`);
      }, 400);
    }
  }
}
function resetTasbih() {
  TASBIH = 0;
  localStorage.setItem('annur_tas', 0);
  document.getElementById('tCount').textContent = 0;
  updateTasbihRing();
  toast('Reset');
}
function setDhikr(ar, tr, target) {
  TASBIH_DHIKR = ar; TASBIH_TR = tr; TASBIH_TARGET = target;
  localStorage.setItem('annur_tas_d', ar);
  localStorage.setItem('annur_tas_tr', tr);
  localStorage.setItem('annur_tas_t', target);
  resetTasbih();
  loadTasbih();
}

// ═══ HIJRI DATE ═══
function gregorianToHijri(date) {
  const jd = Math.floor((date.getTime() / 86400000) + 2440587.5);
  const z = jd;
  const a = Math.floor((z - 1867216.25) / 36524.25);
  const A = z + 1 + a - Math.floor(a / 4);
  const B = A + 1524;
  const C = Math.floor((B - 122.1) / 365.25);
  const D = Math.floor(365.25 * C);
  const E = Math.floor((B - D) / 30.6001);
  const day = B - D - Math.floor(30.6001 * E);
  const month = E < 14 ? E - 1 : E - 13;
  const year = month > 2 ? C - 4716 : C - 4715;
  // Julian Day to Hijri
  const l = jd - 1948440 + 10632;
  const n = Math.floor((l - 1) / 10631);
  const L = l - 10631 * n + 354;
  const j = Math.floor((10985 - L) / 5316) * Math.floor((50 * L) / 17719)
          + Math.floor(L / 5670) * Math.floor((43 * L) / 15238);
  const L2 = L - Math.floor((30 - j) / 15) * Math.floor((17719 * j) / 50)
           - Math.floor(j / 16) * Math.floor((15238 * j) / 43) + 29;
  const hMonth = Math.floor((24 * L2) / 709);
  const hDay = L2 - Math.floor((709 * hMonth) / 24);
  const hYear = 30 * n + j - 30;
  return { day: hDay, month: hMonth, year: hYear };
}
function renderHijriDate() {
  const el = document.getElementById('hijriDate');
  if (!el) return;
  const h = gregorianToHijri(new Date());
  el.textContent = `${h.day} ${HIJRI_MONTHS[h.month - 1]} ${h.year} AH`;
}
function getUpcomingEvents() {
  const today = new Date();
  const h = gregorianToHijri(today);
  const events = [
    { name: 'Ramadan begins', month: 9, day: 1 },
    { name: "Laylat al-Qadr (est.)", month: 9, day: 27 },
    { name: 'Eid ul-Fitr', month: 10, day: 1 },
    { name: 'Day of Arafah', month: 12, day: 9 },
    { name: 'Eid ul-Adha', month: 12, day: 10 },
    { name: 'Day of Ashura', month: 1, day: 10 },
    { name: 'Mawlid al-Nabawi ﷺ', month: 3, day: 12 }
  ];
  return events.map(ev => {
    let daysAway;
    if (ev.month > h.month || (ev.month === h.month && ev.day >= h.day)) {
      daysAway = (ev.month - h.month) * 29.5 + (ev.day - h.day);
    } else {
      daysAway = (12 - h.month + ev.month) * 29.5 + (ev.day - h.day);
    }
    daysAway = Math.round(daysAway);
    return { name: ev.name, daysAway };
  }).filter(ev => ev.daysAway >= 0).sort((a, b) => a.daysAway - b.daysAway).slice(0, 5);
}
function renderEventsStrip() {
  const el = document.getElementById('eventsStrip');
  if (!el) return;
  const events = getUpcomingEvents();
  el.innerHTML = events.map(ev => {
    const cls = ev.daysAway === 0 ? 'evt-chip today' : ev.daysAway <= 7 ? 'evt-chip soon' : 'evt-chip';
    const label = ev.daysAway === 0 ? 'Today!' : `${ev.daysAway}d`;
    return `<div class="${cls}"><span class="evt-name">${ev.name}</span><span class="evt-days">${label}</span></div>`;
  }).join('');
}

// ═══ READING STREAK ═══
function checkStreak() {
  const el = document.getElementById('streakDisplay');
  if (!el) return;
  const dates = JSON.parse(localStorage.getItem('annur_streak') || '[]');
  if (!dates.length) { el.innerHTML = ''; return; }
  const today = new Date().toDateString();
  const yesterday = new Date(Date.now() - 86400000).toDateString();
  const hasToday = dates.includes(today);
  const hasYesterday = dates.includes(yesterday);
  let streak = 0;
  const sorted = [...new Set(dates)].sort((a, b) => new Date(b) - new Date(a));
  let check = new Date();
  for (const d of sorted) {
    if (d === check.toDateString() || d === new Date(check - 86400000).toDateString()) {
      streak++;
      check = new Date(d);
    } else break;
  }
  if (streak > 1 || hasToday) {
    el.innerHTML = `<span class="streak-pill">🔥 ${streak}-day streak${hasToday ? '' : ' — read today to keep it!'}</span>`;
  } else {
    el.innerHTML = '<span class="streak-pill" style="opacity:.7">Start your reading streak today 📖</span>';
  }
}
function updateStreak() {
  const today = new Date().toDateString();
  const dates = JSON.parse(localStorage.getItem('annur_streak') || '[]');
  if (!dates.includes(today)) {
    dates.push(today);
    localStorage.setItem('annur_streak', JSON.stringify(dates.slice(-365)));
  }
  checkStreak();
}

// ═══ QIBLA ═══
function getQibla() {
  if (!navigator.geolocation) {
    document.getElementById('qiblaDir').textContent = 'Geolocation not supported';
    return;
  }
  navigator.geolocation.getCurrentPosition(
    pos => {
      const { latitude: lat, longitude: lng } = pos.coords;
      const qibla = calculateQibla(lat, lng);
      document.getElementById('qiblaDir').textContent = `${qibla.toFixed(1)}° from North`;
      document.getElementById('qiblaInfo').innerHTML = `Your location: ${lat.toFixed(3)}°, ${lng.toFixed(3)}°<br>Face this direction for salah.`;
      document.getElementById('needle').style.transform = `rotate(${qibla}deg)`;
    },
    () => {
      document.getElementById('qiblaDir').textContent = 'Location denied';
      document.getElementById('qiblaInfo').textContent = 'Enable location to find the qibla direction.';
    }
  );
}

function calculateQibla(lat, lng) {
  const toRad = x => x * Math.PI / 180;
  const toDeg = x => x * 180 / Math.PI;
  const φ1 = toRad(lat), φ2 = toRad(KAABA_LAT);
  const Δλ = toRad(KAABA_LNG - lng);
  const y = Math.sin(Δλ) * Math.cos(φ2);
  const x = Math.cos(φ1) * Math.sin(φ2) - Math.sin(φ1) * Math.cos(φ2) * Math.cos(Δλ);
  let θ = toDeg(Math.atan2(y, x));
  return (θ + 360) % 360;
}

// ═══ TOAST ═══
let TT;
function toast(m) {
  const el = document.getElementById('toast');
  document.getElementById('tm').textContent = m;
  el.classList.add('on');
  clearTimeout(TT);
  TT = setTimeout(() => el.classList.remove('on'), 2200);
}

// ═══ DU'AS ═══
const DUA_CATS = ['All','Morning','Evening','Salah','Daily Life','Travel','Hardship','Forgiveness','Special'];
let ACTIVE_DUA_CAT = 'All';
let SHARE_DATA = null;

function renderDuas(cat = 'All') {
  ACTIVE_DUA_CAT = cat;
  const allCats = ['All', ...new Set(DUAS_DATA.map(d => d.cat))];
  document.getElementById('duaCats').innerHTML = allCats.map(c =>
    `<button class="fc ${c === cat ? 'on' : ''}" onclick="renderDuas('${c}')">${c}</button>`
  ).join('');
  const list = cat === 'All' ? DUAS_DATA : DUAS_DATA.filter(d => d.cat === cat);
  document.getElementById('duaGrid').innerHTML = list.map((d, i) => duaCard(d, i)).join('');
}

function duaCard(d, i) {
  return `<div class="dua-card">
    <div class="dua-cat-pill">${d.cat}</div>
    <div class="dua-title">${d.title}</div>
    <div class="dua-ar">${d.ar}</div>
    <div class="dua-tr">${d.tr}</div>
    <div class="dua-en">"${d.en}"</div>
    <div class="dua-src">Source: ${d.src}</div>
    <div class="dua-actions">
      <button class="share-btn" onclick="openShare('dua',${i})">
        <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><circle cx="9.5" cy="2.5" r="1.5"/><circle cx="2.5" cy="6" r="1.5"/><circle cx="9.5" cy="9.5" r="1.5"/><path d="M4 6.8l4 1.9M8 2.8L4 5"/></svg>
        Share
      </button>
    </div>
  </div>`;
}

// ═══ SHARE ═══
function openShare(type, idx) {
  let ar, en, ref, tr = '';
  if (type === 'dua') {
    const d = ACTIVE_DUA_CAT === 'All' ? DUAS_DATA[idx] : DUAS_DATA.filter(x => x.cat === ACTIVE_DUA_CAT)[idx];
    ar = d.ar; en = d.en; ref = `${d.title} · ${d.src}`; tr = d.tr;
  } else if (type === 'ayah') {
    const a = enrichVerse(QURAN_VERSES[idx]);
    ar = a.ar; en = a.en; ref = `${a.sn} ${a.s}:${a.a}`; tr = a.tr || '';
  } else if (type === 'hadith') {
    const h = HADITH_DATA[idx];
    ar = h.ar; en = h.en; ref = `Narrated by ${h.narr} · ${h.src}`; tr = '';
  }
  SHARE_DATA = { ar, en, ref, tr };
  document.getElementById('sharePreview').innerHTML = `
    <div class="share-ar">${ar}</div>
    ${tr ? `<div style="font-size:12px;color:var(--t3);font-style:italic;text-align:right;margin-bottom:.5rem">${tr}</div>` : ''}
    <div class="share-en">"${en}"</div>
    <div class="share-ref">${ref}</div>
    <div class="share-watermark">an-nur-eosin.vercel.app</div>`;
  document.getElementById('shareModal').classList.add('on');
  document.body.style.overflow = 'hidden';
}

function closeShare() {
  document.getElementById('shareModal').classList.remove('on');
  document.body.style.overflow = '';
}

function buildShareText() {
  if (!SHARE_DATA) return '';
  return `${SHARE_DATA.ar}\n${SHARE_DATA.tr ? `\n${SHARE_DATA.tr}\n` : '\n'}\n"${SHARE_DATA.en}"\n\n— ${SHARE_DATA.ref}\n\nAn Nur · an-nur-eosin.vercel.app`;
}

function copyShare() {
  navigator.clipboard.writeText(buildShareText()).then(() => {
    toast('Copied ✓');
    closeShare();
  }).catch(() => {
    // Fallback
    const ta = document.createElement('textarea');
    ta.value = buildShareText();
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    document.body.removeChild(ta);
    toast('Copied ✓');
    closeShare();
  });
}

function waShare() {
  const text = encodeURIComponent(buildShareText());
  window.open(`https://wa.me/?text=${text}`, '_blank');
  closeShare();
}

function xShare() {
  // X has 280 char limit so send shorter version
  const short = `"${SHARE_DATA.en}"\n\n— ${SHARE_DATA.ref}\n\nan-nur-eosin.vercel.app`;
  window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(short)}`, '_blank');
  closeShare();
}

// ═══ SHARE HELPERS ═══
function openShareAyah(s, a) {
  const ayah = getVerseRecord(s, a);
  if (!ayah) return;
  SHARE_DATA = { ar: ayah.ar, en: ayah.en, ref: `${ayah.sn} ${ayah.s}:${ayah.a}`, tr: ayah.tr || '' };
  document.getElementById('sharePreview').innerHTML = `
    <div class="share-ar">${ayah.ar}</div>
    ${ayah.tr ? `<div style="font-size:12px;color:var(--t3);font-style:italic;text-align:right;margin-bottom:.5rem">${ayah.tr}</div>` : ''}
    <div class="share-en">"${ayah.en}"</div>
    <div class="share-ref">${ayah.sn} ${ayah.s}:${ayah.a}</div>
    <div class="share-watermark">an-nur-eosin.vercel.app · An Nur</div>`;
  document.getElementById('shareModal').classList.add('on');
  document.body.style.overflow = 'hidden';
}

function openShareDirect(ar, en, ref) {
  SHARE_DATA = { ar, en, ref, tr: '' };
  document.getElementById('sharePreview').innerHTML = `
    <div class="share-ar">${ar}</div>
    <div class="share-en">"${en}"</div>
    <div class="share-ref">${ref}</div>
    <div class="share-watermark">an-nur-eosin.vercel.app · An Nur</div>`;
  document.getElementById('shareModal').classList.add('on');
  document.body.style.overflow = 'hidden';
}

function openShareDirect2(ar, en, ref) {
  SHARE_DATA = { ar, en, ref, tr: '' };
  document.getElementById('sharePreview').innerHTML = `
    <div class="share-ar">${ar}</div>
    <div class="share-en">"${en}"</div>
    <div class="share-ref">${ref}</div>
    <div class="share-watermark">an-nur-eosin.vercel.app · An Nur</div>`;
  document.getElementById('shareModal').classList.add('on');
  document.body.style.overflow = 'hidden';
}

// Keep inline HTML handlers available even if a browser serves mixed cached assets.
window.toggleJuzView = toggleJuzView;
window.setSeqDhikr = setSeqDhikr;
