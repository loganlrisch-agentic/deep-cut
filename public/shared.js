// Shared helpers for every Deep Cut Daily game: saved progress, practice mode, the email sign-up,
// talking to the site's API, the share button, the countdown and the "how everyone did" bars.
(function () {
  'use strict';

  const EMAIL_KEY = 'deepcut:v1:email';
  const PLAYER_KEY = 'deepcut:v1:player';

  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  const local = {
    get(k) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : null; } catch { return null; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* storage may be blocked */ } },
    del(k) { try { localStorage.removeItem(k); } catch { /* ignore */ } },
  };

  const isPractice = (() => { try { return new URLSearchParams(location.search).has('practice'); } catch { return false; } })();

  function playerId() {
    let id = local.get(PLAYER_KEY);
    if (typeof id !== 'string' || !/^[a-z0-9]{8,40}$/i.test(id)) {
      id = Array.from(crypto.getRandomValues(new Uint8Array(12)), (b) => b.toString(36).padStart(2, '0')).join('').slice(0, 20);
      local.set(PLAYER_KEY, id);
    }
    return id;
  }

  async function api(path, { method = 'GET', body } = {}) {
    const res = await fetch(path, {
      method,
      headers: body === undefined ? { Accept: 'application/json' } : { 'Content-Type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const err = new Error(data.message || `The server answered ${res.status}.`);
      err.code = data.error || 'http';
      err.status = res.status;
      throw err;
    }
    return data;
  }

  // ---------- Email sign-up (skippable) ----------

  function signupNeeded() {
    const v = local.get(EMAIL_KEY);
    return v !== 'subscribed' && v !== 'skipped';
  }

  function openSignup({ onDone, source = 'site', asked = 'before-play' } = {}) {
    if (document.querySelector('.dc-modal')) return;
    const wrap = document.createElement('div');
    wrap.className = 'dc-modal';
    wrap.innerHTML = `
      <form class="dc-card" role="dialog" aria-modal="true" aria-labelledby="dc-title" novalidate>
        <h2 id="dc-title">Stay in the loop</h2>
        <p>Leave your email to hear from us.</p>
        <label class="field" for="dc-email">Email</label>
        <input id="dc-email" type="email" autocomplete="email" inputmode="email" placeholder="you@example.com" maxlength="254" required>
        <p class="dc-error" id="dc-error" role="alert"></p>
        <div class="row">
          <button class="btn" type="submit" id="dc-submit">Sign up${asked === 'before-play' ? ' and play' : ''}</button>
          <button class="dc-skip" type="button" id="dc-skip">${asked === 'before-play' ? 'Skip for now' : 'Close'}</button>
        </div>
        <p class="dc-fine" id="dc-notice">By signing up, you agree to receive emails from Deep Cut Daily and raia. Unsubscribe anytime. We never sell your email. <a href="/about.html#privacy">Privacy</a></p>
      </form>`;
    document.body.appendChild(wrap);
    const form = wrap.querySelector('form');
    const email = wrap.querySelector('#dc-email');
    const error = wrap.querySelector('#dc-error');
    const opener = document.activeElement;
    const close = (result) => {
      wrap.remove();
      document.removeEventListener('keydown', onKey);
      if (opener && typeof opener.focus === 'function') opener.focus();
      if (onDone) onDone(result);
    };
    const onKey = (e) => { if (e.key === 'Escape') { if (asked === 'before-play') local.set(EMAIL_KEY, 'skipped'); close('skipped'); } };
    document.addEventListener('keydown', onKey);
    email.focus();

    wrap.querySelector('#dc-skip').addEventListener('click', () => {
      if (asked === 'before-play' && signupNeeded()) local.set(EMAIL_KEY, 'skipped');
      close('skipped');
    });
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const value = email.value.trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value)) { error.textContent = 'Enter a full email address, like you@example.com.'; email.focus(); return; }
      const btn = wrap.querySelector('#dc-submit');
      btn.disabled = true;
      btn.textContent = 'Signing you up…';
      try {
        await api('/api/subscribe', { method: 'POST', body: { email: value, consent: true, playerId: playerId(), source } });
        local.set(EMAIL_KEY, 'subscribed');
        document.dispatchEvent(new CustomEvent('dc:subscribed'));
        close('subscribed');
      } catch (err) {
        error.textContent = (err && err.message) || "That didn't go through. Try again.";
        btn.disabled = false;
        btn.textContent = `Sign up${asked === 'before-play' ? ' and play' : ''}`;
      }
    });
  }

  // Runs `start` right away for people who already signed up or skipped; otherwise asks first.
  function gate(start, source) {
    if (!signupNeeded()) { start(); return; }
    openSignup({ onDone: () => start(), source });
  }

  // A footer link for people who skipped and changed their mind.
  function footerSignup(el, source) {
    if (!el) return;
    const paint = () => {
      const subscribed = local.get(EMAIL_KEY) === 'subscribed';
      el.innerHTML = subscribed ? "You're on the email list" : '<button type="button">Get the daily email</button>';
      const b = el.querySelector('button');
      if (b) b.addEventListener('click', () => openSignup({ source, asked: 'footer', onDone: paint }));
    };
    paint();
    document.addEventListener('dc:subscribed', paint);
  }

  // ---------- Practice mode ----------

  function practiceBar(el, onReplay) {
    if (!isPractice || !el) return;
    el.hidden = false;
    el.className = 'practice-bar';
    el.innerHTML = '<p>Practice mode. Play today\'s puzzle as many times as you like. Nothing here counts toward real stats.</p><button class="btn btn-quiet btn-small" type="button">Play again</button>';
    el.querySelector('button').addEventListener('click', onReplay);
  }

  // ---------- End of game ----------

  async function share(text, noteEl, afterEl) {
    try {
      await navigator.clipboard.writeText(text);
      if (noteEl) noteEl.textContent = 'Copied. Paste it anywhere.';
    } catch {
      if (noteEl) noteEl.textContent = 'Copying was blocked. Select the text below and copy it.';
      if (afterEl && !document.getElementById('share-text')) {
        const area = document.createElement('textarea');
        area.id = 'share-text';
        area.className = 'share-text';
        area.readOnly = true;
        area.value = text;
        afterEl.after(area);
        area.select();
      }
    }
  }

  function countdown(el, iso, onDone) {
    const target = Date.parse(iso || '');
    if (!el || Number.isNaN(target)) return () => {};
    const paint = () => {
      const ms = target - Date.now();
      if (ms <= 0) { window.clearInterval(t); if (onDone) onDone(); return; }
      const h = Math.floor(ms / 3600000);
      const m = Math.floor((ms % 3600000) / 60000);
      const s = Math.floor((ms % 60000) / 1000);
      el.textContent = `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
    };
    const t = window.setInterval(paint, 1000);
    paint();
    return () => window.clearInterval(t);
  }

  // Bars for each possible result (like Wordle's guess spread), with yours highlighted.
  function bars(el, { buckets, counts = {}, mine, title = 'How everyone did today', note = '' }) {
    if (!el) return;
    const total = buckets.reduce((sum, b) => sum + (Number(counts[b.key]) || 0), 0);
    const peak = Math.max(1, ...buckets.map((b) => Number(counts[b.key]) || 0));
    let body;
    if (!total) {
      body = `<p class="spread-note">${isPractice ? 'No one has finished a real game today yet. Practice games aren\'t counted.' : 'Loading…'}</p>`;
    } else {
      body = `<ol class="bars">${buckets.map((b) => {
        const n = Number(counts[b.key]) || 0;
        const you = String(b.key) === String(mine);
        return `<li class="${you ? 'is-you' : ''}"><span>${esc(b.label)}${you ? ' <b>(you)</b>' : ''}</span><span class="bar" style="width:${Math.max(8, (100 * n) / peak)}%">${n}</span></li>`;
      }).join('')}</ol>`;
    }
    const who = total === 1 ? '1 player so far today' : `${total} players today`;
    el.innerHTML = `<h3>${esc(title)}</h3>${body}${total ? `<p class="spread-note">${esc(note || who)}${isPractice ? ' Practice games aren\'t counted.' : ''}</p>` : ''}`;
  }

  // Sends a finished result once (never for practice) and returns today's spread.
  async function submitResult(game, date, score) {
    return api('/api/puzzle', { method: 'POST', body: { game, date, score, playerId: playerId(), ...(isPractice ? { practice: true } : {}) } });
  }

  // ---------- Keep playing ----------

  const todayET = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/New_York', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
  const GAMES = [
    { id: 'crowd', name: 'Crowd Control', url: '/crowd-control/', blurb: "You're the DJ. Five requests, keep the floor full.", done: (d) => { const s = local.get(`deepcut:v1:crowd:${d}`); return Boolean(s && s.phase === 'done'); } },
    { id: 'rewind', name: 'Rewind', url: '/rewind/', blurb: 'Build a timeline of five songs, one at a time.', done: (d) => { const s = local.get(`deepcut:v1:rewind:${d}`); return Boolean(s && s.done); } },
    { id: 'lipsync', name: 'Lip Sync', url: '/lip-sync/', blurb: 'One name is faking it. Each round adds another real one.', done: (d) => { const s = local.get(`deepcut:v1:lipsync:${d}`); return Boolean(s && s.done); } },
    { id: 'throwback', name: 'Throwback', url: '/throwback/', blurb: 'Guess the year each song came out, hit to deep cut.', done: (d) => { const s = local.get(`deepcut:v1:throwback:${d}`); return Boolean(s && s.done); } },
    { id: 'deep-cut', name: 'The Original Deep Cut', url: '/deep-cut/', blurb: 'Five prompts. The rarer your right answer, the more it scores.', done: (d) => { const s = local.get(`deepcut:v1:${d}`); return Boolean(s && s.phase === 'done'); } },
  ];

  // Shows the other games, the ones not played yet today first.
  function moreGames(el, currentId) {
    if (!el) return;
    const d = todayET();
    const others = GAMES.filter((g) => g.id !== currentId).map((g) => ({ ...g, played: g.done(d) }));
    others.sort((a, b) => Number(a.played) - Number(b.played));
    const left = others.filter((g) => !g.played).length;
    const note = left === 0
      ? "You've played every game today. New ones drop at midnight."
      : left === others.length
        ? `${others.length} more games are waiting for you today.`
        : `${left} more ${left === 1 ? 'game' : 'games'} left to play today.`;
    el.className = 'more-games';
    el.innerHTML = `<h3>Keep playing</h3><p>${esc(note)}</p>
      <ul class="mg-list">${others.map((g) => `<li><a class="mg-card${g.played ? ' played' : ''}" href="${g.url}">
        <p class="mg-name">${esc(g.name)}</p><p class="mg-blurb">${esc(g.blurb)}</p><span class="mg-tag">${g.played ? 'Played ✓' : 'Play'}</span>
      </a></li>`).join('')}</ul>
      <a class="all-games" href="/" style="justify-self:start;background:#efeee9;color:#131313"><span class="all-games-icon" aria-hidden="true"><i></i><i></i><i></i><i></i></span>See all games</a>`;
  }

  window.DC = { esc, local, isPractice, playerId, api, gate, openSignup, footerSignup, practiceBar, share, countdown, bars, submitResult, moreGames };
})();
