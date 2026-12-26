{
const app = document.getElementById('app'), esc = Draw.esc;
const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem('samury.' + k)) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem('samury.' + k, JSON.stringify(v)); } catch {} }
};
// Every book is read through here. When the password is added, only this function changes: it will decrypt.
const cache = {};
const load = name => cache[name] ||= fetch(`data/${name}.json`).then(r => { if (!r.ok) throw Error(r.status); return r.json(); }).catch(e => { delete cache[name]; throw e; });

const done = id => store.get('done', {})[id] || [];
const rich = s => esc(s).replace(/==(.+?)==/g, '<mark>$1</mark>');
const cover = b => `<div class="cover">${b.art ? `<img alt="" src="data:image/svg+xml,${encodeURIComponent(b.art)}"><span>${esc(b.coverTitle ?? b.title)}</span>` : `<img alt="Cover of ${esc(b.title)}" src="${esc(b.cover)}">`}</div>`;
const bar = p => `<div class="bar"><i style="width:${Math.round(p * 100)}%"></i></div>`;
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const k = Math.random() * (i + 1) | 0; [a[i], a[k]] = [a[k], a[i]]; } return a; };
const DEEP = [['#9c1d30', '#ffd9b5'], ['#043057', '#f3cfa6'], ['#1d5a56', '#fbd3a8'], ['#5b2a5e', '#ffd0ea'], ['#7a3b12', '#ffd9b0'], ['#22361f', '#e6e3a8'], ['#0f4557', '#ffd3d6'], ['#2a2a66', '#ffe08a'], ['#1c4a33', '#ffd98f'], ['#5a4308', '#f3e2a9'], ['#23424a', '#cfe3dd'], ['#6b2a1e', '#f7c9b6'], ['#44500f', '#e3efb0'], ['#74301a', '#f4d9c4'], ['#5e1f33', '#f6c4b4'], ['#3a4250', '#bfd4ea'], ['#33241b', '#ffe79a']];
const deep = b => { const [d, t] = DEEP[b.look ?? 0]; return `--deep:${d};--tint:${t}`; };
const BANDS = ['#ffd35c', '#c8b6b2', '#ffbdf0', '#8fabe6', '#9db07c', '#ffb08f'];
const big = c => c.title.length <= 21 ? [c.title, c.short] : [c.short, c.title];
const bands = (b, d) => `<ol class="bands">${b.chapters.map((c, i) => { const [h, t] = big(c), ok = d.includes(c.n); return `<li class="${ok ? 'done' : ''}" style="z-index:${b.chapters.length - i};background:${BANDS[i % 6]}"><a href="#b-${b.id}-c${c.n}"><div class="w"><span class="num">${ok ? '✓' : c.mark || c.n || 'i'}</span><span><b>${esc(h)}</b><span class="small">${esc(t)}</span></span>${Draw.icon(c.icon || c.points[0].icon, '')}</div></a></li>`; }).join('')}</ol>`;

// Day and night switch, on every page. The theme itself is set in index.html, before the first paint.
const mode = '<button id="mode"><svg class="m" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 14A8.5 8.5 0 0 1 10 4a8.5 8.5 0 1 0 10 10Z"/></svg><svg class="s" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 8a4 4 0 1 0 .1 0M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.4 1.4M17.6 17.6 19 19M19 5l-1.4 1.4M6.4 17.6 5 19"/></svg><span class="toNight">Night</span><span class="toDay">Day</span></button>';

const saved = () => store.get('quotes', []);
const quote = (q, id, from) => `<blockquote><p>“${esc(q)}”</p><footer><span>${esc(from)}</span><button class="save" data-q="${id}" aria-pressed="${saved().includes(id)}">${saved().includes(id) ? 'Saved' : 'Save'}</button></footer></blockquote>`;

// Practice memory: each question sits in a box from 0 (new or missed) to 4 (well known).
const boxes = () => store.get('boxes', {});
const question = (q, id) => `<div class="q" data-id="${id}"><h3>${esc(q.q)}</h3>${shuffle(q.a.map((t, i) => [t, i])).map(([t, i]) => `<button data-i="${i}">${esc(t)}</button>`).join('')}<div class="why" aria-live="polite"></div></div>`;
const live = {};
const ask = (list) => list.map(({ q, id }) => (live[id] = q, question(q, id))).join('');

const field = (b, n, f) => { const id = `w-${b.id}-${n}-${f.id}`; return `<label for="${id}">${esc(f.label)}</label><textarea id="${id}" data-w placeholder="${esc(f.ph || '')}">${esc(store.get('sheet', {})[id] || '')}</textarea>`; };

const V = {
  async library() {
    const { categories, books } = await load('library'), last = store.get('last'), cur = books.find(b => b.id === last?.book) || books.find(b => !b.sample) || books[0];
    const n = done(cur.id).length, next = n >= cur.chapters ? 'all' : 'c' + (last?.ch ?? 1);
    const shelf = c => { const l = books.filter(b => b.categories[0] === c); return l.length ? `<section style="margin:0"><div class="sh"><h2>${esc(c)}</h2><span>${l.length} ${l.length > 1 ? 'books' : 'book'}</span></div><div class="shelf"><div class="row">${l.map(b => `<a href="#b-${b.id}" aria-label="${esc(b.title)} by ${esc(b.author)}">${cover(b)}</a>`).join('')}<div class="slot">Next book</div></div></div></section>` : ''; };
    return `<div class="w lib top"><div class="head">${mode}<button id="update" data-update><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 11a8 8 0 1 0-2 6M20 4v7h-7"/></svg><span>Update</span></button></div><p id="news" class="small" role="status">${esc(takeNews())}</p>
<h1 class="title"><span>My</span><b>BOOKS</b></h1>
<a class="now" style="${deep(cur)}" href="#b-${cur.id}-${next}"><span class="tall">${n}<small>/${cur.chapters}</small></span><span><span class="small">${n || last ? 'Continue reading' : 'Start here'}</span><b>${esc(cur.title)}</b>${bar(n / cur.chapters)}</span></a>
<div class="shelves">${[...categories].sort((x, y) => books.filter(b => b.categories[0] === y).length - books.filter(b => b.categories[0] === x).length).map(shelf).join('')}</div></div>`;
  },
  async book(id) {
    const b = await load(id), d = done(id);
    return `<div class="stack" style="${deep(b)}"><header class="sheet deep"><div class="w top"><a class="back" href="#library">← Library</a><div class="pair"><div><span class="tall">${d.length}<small>/${b.chapters.length}</small></span></div>${cover(b)}</div><h1 style="margin-top:20px">${esc(b.title)}</h1><p style="margin-top:10px;font-weight:600">${esc(b.author)}. About ${b.minutes} minutes</p>${b.sample ? `<p class="sample">${esc(b.sample)}</p>` : ''}</div></header>
<div class="sheet sand"><div class="w"><p class="big">${rich(b.idea)}</p><a class="btn" style="margin-top:22px" href="#b-${id}-c${b.chapters.find(c => !d.includes(c.n))?.n ?? b.chapters[0].n}">${d.length ? 'Continue' : 'Start reading'}</a></div></div></div>
<div class="w"><section style="margin-bottom:0"><h2>Core ideas, in order</h2></section></div>${bands(b, d)}
<div class="w"><div class="rows"><a class="btn" href="#b-${id}-all">Whole book summary</a><a class="btn alt" href="#b-${id}-sheet">My worksheet</a><a class="btn alt" href="#b-${id}-quiz">Quiz me on this book</a></div></div>`;
  },
  async chapter(id, n) {
    const b = await load(id), c = b.chapters.find(x => x.n === n); store.set('last', { book: id, ch: n });
    const at = b.chapters.indexOf(c) + 1, last = at === b.chapters.length;
    return `<div class="stack" style="${deep(b)}"><header class="sheet deep"><div class="w top"><a class="back" href="#b-${id}">← ${esc(b.title)}</a><div class="tall${String(c.mark || c.n).length > 2 ? ' long' : ''}" aria-hidden="true">${c.mark || c.n || 'i'}</div><div class="art">${Draw.icon(c.icon || c.points[0].icon, '')}</div><p class="cap">${esc(c.label || `Chapter ${n} of ${b.chapters.filter(x => !x.label).length}`)}: ${esc(c.title)}</p><h1 style="margin-bottom:20px">${esc(c.short)}</h1>${bar(at / b.chapters.length)}</div></header>
<div class="sheet sand"><div class="w"><p class="big">${rich(c.idea)}</p></div></div></div><div class="w">
<figure><h2>${esc(c.graphic.title)}</h2>${Draw.graphic(c.graphic, c.graphic.title + '. ' + c.points.map(p => p.h).join('. '))}</figure>
<section><h2>What to remember</h2><ul class="pts">${c.points.map((p, i) => `<li>${Draw.icon(p.icon, ['yellow', 'teal', 'coral', 'blue'][i % 4])}<div><h3>${esc(p.h)}</h3><p>${rich(p.t)}</p></div></li>`).join('')}</ul></section>
${c.extra ? `<figure><h2>${esc(c.extra.title)}</h2>${Draw.graphic(c.extra, c.extra.title + '. ' + c.extra.cards.map(k => `${k.h}: ${k.t}`).join(' '))}</figure>` : ''}
<div class="note hand">${Draw.icon('arrow', '')}<p>${esc(c.note)}</p></div>
${c.quotes.map((q, i) => quote(q, `${id}-${n}-${i}`, b.author)).join('<br>')}
${c.check?.length ? `<section class="check"><h2>${esc(b.checkTitle || 'Check this for India and today')}</h2><p class="small">Added by this app. It is not from the book.</p><ul>${c.check.map(t => `<li>${esc(t)}</li>`).join('')}</ul></section>` : ''}
<section><h2>Try it</h2><p>${esc(c.task.t)}</p>${c.task.fields.map(f => field(b, n, f)).join('')}<p class="soft small" style="margin-top:8px">Saved on this device as you type.</p></section>
<section><h2>Quick check</h2>${ask(c.quiz.map((q, i) => ({ q, id: `${id}-${n}-${i}` })))}</section>
<button class="btn" data-finish="${id}" data-n="${n}" data-to="#b-${id}-${last ? 'all' : 'c' + (n + 1)}">${last ? 'Finish and see the whole book' : 'Done, next chapter'}</button></div>`;
  },
  async all(id) {
    const b = await load(id), s = b.summary;
    return `<header class="sheet deep" style="${deep(b)}"><div class="w top"><a class="back" href="#b-${id}">← ${esc(b.title)}</a><h1 style="margin-top:14px">The whole book</h1></div></header>
<div class="w"><section class="sum">${s.text.map(p => `<p>${rich(p)}</p>`).join('')}</section>
<figure><h2>${esc(s.graphic.title)}</h2>${Draw.graphic(s.graphic, s.graphic.title)}</figure>
<section><h2>Every core idea</h2><ol class="toc">${b.chapters.map(c => `<li><a href="#b-${id}-c${c.n}"><span class="num">${c.mark || c.n || 'i'}</span><span><b>${esc(c.short)}</b><span class="small">${esc(c.idea.replace(/==/g, ''))}</span></span></a></li>`).join('')}</ol></section>
<section><h2>Best quotes</h2><div class="quotes">${b.chapters.flatMap(c => c.quotes.map((q, i) => quote(q, `${id}-${c.n}-${i}`, c.label || 'Chapter ' + c.n))).join('')}</div></section>
<div class="rows"><a class="btn" href="#b-${id}-quiz">Quiz me on this book</a><a class="btn alt" href="#b-${id}-sheet">My worksheet</a></div></div>`;
  },
  async sheet(id) {
    const b = await load(id);
    return `<div class="w top"><a class="back" href="#b-${id}">← ${esc(b.title)}</a><h1>My worksheet</h1><p class="soft">Every exercise in one place. Your answers stay on this device.</p>${b.chapters.map(c => `<section><h2>${esc(c.short)}</h2><p>${esc(c.task.t)}</p>${c.task.fields.map(f => field(b, c.n, f)).join('')}</section>`).join('')}</div>`;
  },
  async quiz(id) { return practice(await load(id), true); },
  async review() {
    const { books } = await load('library'), all = await Promise.all(books.map(b => load(b.id)));
    return practice(null, false, all);
  },
  async quotes() {
    const { books } = await load('library'), all = await Promise.all(books.map(b => load(b.id)));
    const sets = all.map(b => ({ b, list: b.chapters.flatMap(c => c.quotes.map((q, i) => ({ q, id: `${b.id}-${c.n}-${i}`, from: c.label || 'Chapter ' + c.n }))) })).filter(x => x.list.length);
    const s = saved(), show = l => `<div class="quotes">${l.map(q => quote(q.q, q.id, q.from)).join('')}</div>`, num = n => `${n} ${n === 1 ? 'quote' : 'quotes'}`;
    const mine = sets.map(x => ({ b: x.b, list: x.list.filter(q => s.includes(q.id)) })).filter(x => x.list.length), cur = store.get('last')?.book;
    const fold = (open, pic, h, sub, body) => `<details class="fold"${open ? ' open' : ''}><summary>${pic}<span><b>${esc(h)}</b><span class="small">${esc(sub)}</span></span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></summary>${body}</details>`;
    return `<div class="w top"><h1>Quotes</h1><p class="soft" style="margin:10px 0 18px">Tap a book to see its quotes.</p>${mine.length ? fold(false, Draw.icon('heart', 'coral'), 'Saved', num(mine.reduce((n, x) => n + x.list.length, 0)), mine.map(x => `<h3>${esc(x.b.title)}</h3>${show(x.list)}`).join('')) : ''}${sets.map(x => fold(x.b.id === cur, cover(x.b), x.b.title, `${x.b.author}. ${num(x.list.length)}`, show(x.list))).join('')}</div>`;
  }
};
function practice(book, one, all = [book]) {
  const bx = boxes(), pool = all.flatMap(b => b.chapters.filter(c => one || done(b.id).includes(c.n)).flatMap(c => c.quiz.map((q, i) => ({ q, id: `${b.id}-${c.n}-${i}` }))));
  const known = pool.filter(p => (bx[p.id] || 0) >= 2).length;
  const pick = shuffle(pool).sort((a, b) => (bx[a.id] || 0) - (bx[b.id] || 0)).slice(0, 8);
  const head = one ? `<a class="back" href="#b-${book.id}">← ${esc(book.title)}</a><h1>Quiz</h1>` : '<h1>Practice</h1>';
  if (!pool.length) return `<div class="w top">${head}<section>${Draw.icon('brain').replace('<svg', '<svg width="120"')}<p class="big" style="margin:16px 0">Finish a chapter and its questions show up here.</p><a class="btn" href="#library">Go to your books</a></section></div>`;
  return `<div class="w top">${head}<p style="margin:14px 0 8px">You know ${known} of ${pool.length} questions well. The ones you miss come back first.</p>${bar(known / pool.length)}<section>${ask(pick)}</section><button class="btn" data-again>Give me 8 more</button></div>`;
}

// Update button: download every file again, then restart. Saved answers live in localStorage and are not touched.
const takeNews = () => { try { const n = sessionStorage.getItem('news') || ''; sessionStorage.removeItem('news'); return n; } catch { return ''; } };
async function update(btn) {
  const label = btn.querySelector('span'), news = document.getElementById('news');
  btn.disabled = true; label.textContent = 'Updating'; news.textContent = '';
  try {
    const before = (await load('library')).books.map(b => b.id), fresh = async u => { const r = await fetch(u, { cache: 'reload' }); if (!r.ok) throw Error(u + ' ' + r.status); return [u, r]; };
    if (!navigator.onLine) throw Error('offline');
    const first = await fresh('data/library.json'), { books } = await first[1].clone().json();
    const files = [first, ...await Promise.all(['./', 'app.css', 'app.js', 'draw.js', 'manifest.webmanifest', ...books.map(b => `data/${b.id}.json`)].map(fresh))];
    try {
      const name = (await caches.keys()).find(k => k.startsWith('samury-'));
      if (name) { const c = await caches.open(name); await Promise.all(files.map(([u, r]) => c.put(u, r))); }
      await (await navigator.serviceWorker.getRegistration())?.update();
    } catch (e) { console.warn(e); }
    const added = books.filter(b => !before.includes(b.id)).map(b => b.title);
    try { sessionStorage.setItem('news', added.length ? `Added: ${added.join(', ')}` : 'You have the latest version.'); } catch {}
    location.reload();
  } catch (e) {
    console.warn(e); btn.disabled = false; label.textContent = 'Update';
    news.textContent = 'Could not update. Check your internet connection and try again.';
  }
}

let token = 0;
async function route() {
  const me = ++token, h = location.hash.slice(1) || 'library', m = h.match(/^b-([a-z0-9]+)(?:-(?:c(\d+)|(all|sheet|quiz)))?$/);
  let html;
  try { html = m ? await (m[2] ? V.chapter(m[1], +m[2]) : V[m[3] || 'book'](m[1])) : await (['review', 'quotes'].includes(h) ? V[h]() : V.library()); }
  catch (e) { console.error(e); html = '<div class="w top"><h1>This page did not load</h1><p style="margin:16px 0">Check your connection, then try again.</p><a class="btn" href="#library">Go to your books</a></div>'; }
  if (me !== token) return;
  app.innerHTML = html; if (!document.getElementById('mode')) app.querySelector('.top')?.insertAdjacentHTML('afterbegin', mode); scrollTo(0, 0); app.focus({ preventScroll: true });
  const tab = ['review', 'quotes'].includes(h) ? h : 'library';
  document.querySelectorAll('#tabs a').forEach(a => a.dataset.t === tab ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
}
addEventListener('hashchange', route);

app.addEventListener('click', e => {
  const t = e.target.closest('button'); if (!t) return;
  if (t.id === 'mode') setTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark');
  else if ('update' in t.dataset) update(t);
  else if (t.dataset.q) {
    const s = saved(), id = t.dataset.q, on = !s.includes(id);
    store.set('quotes', on ? [...s, id] : s.filter(x => x !== id)); app.querySelectorAll('[data-q]').forEach(x => { if (x.dataset.q === id) { x.setAttribute('aria-pressed', on); x.textContent = on ? 'Saved' : 'Save'; } });
  } else if (t.dataset.finish) {
    const d = store.get('done', {}), k = t.dataset.finish; d[k] = [...new Set([...(d[k] || []), +t.dataset.n])]; store.set('done', d); location.hash = t.dataset.to;
  } else if ('again' in t.dataset) route();
  else if (t.dataset.i) {
    const el = t.closest('.q'), q = live[el.dataset.id], ok = +t.dataset.i === q.c, b = boxes();
    b[el.dataset.id] = ok ? Math.min(4, (b[el.dataset.id] || 0) + 1) : 0; store.set('boxes', b);
    el.querySelectorAll('button').forEach(x => { x.disabled = true; if (+x.dataset.i === q.c) x.classList.add('ok'); }); if (!ok) t.classList.add('no');
    el.querySelector('.why').innerHTML = `<b class="${ok ? 'g' : 'b'}">${ok ? 'Correct.' : 'Not quite.'}</b> ${esc(q.why)}`;
  }
});
app.addEventListener('input', e => { if ('w' in e.target.dataset) { const s = store.get('sheet', {}); s[e.target.id] = e.target.value; store.set('sheet', s); } });
Promise.all(['700 20px Hanken', '400 20px Hand'].map(x => document.fonts.load(x))).catch(() => {}).then(route); // infographics measure text, so the fonts come first
if ('serviceWorker' in navigator && isSecureContext) navigator.serviceWorker.register('sw.js').catch(() => {});
}
