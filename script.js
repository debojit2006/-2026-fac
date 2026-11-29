/* আবর্তন – Faculty invitation | autoclave pack, lamps, countdown */
(() => {
  'use strict';

  /* ---- Config: edit these ---- */
  const EVENT_START = new Date('2026-12-18T09:00:00+05:30'); // 18 Dec 2026, 9:00 AM IST
  const WA_NUMBER = '';   // e.g. '919876543210'. Leave empty to let the guest pick a contact.

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let timers = [], raf = 0;

  /* ================= Sterile pack ================= */
  const pack = $('#pack'), zone = $('#packZone'), btn = $('#actionBtn'), status = $('#status'),
        needle = $('#needle'), arc = $('#arc'), tempEl = $('#temp'), psiEl = $('#psi'),
        card = $('#card'), rest = $('#rest');
  let phase = 'idle';
  const ease = t => 1 - Math.pow(1 - t, 3);
  const later = (fn, ms) => timers.push(setTimeout(fn, ms));

  function gauge(k) {                         // k from 0 to 1
    needle.style.transform = `rotate(${-80 + 80 * k}deg)`;
    arc.style.strokeDashoffset = 188.5 * (1 - k * 0.5);
    tempEl.textContent = Math.round(24 + 97 * k);
    psiEl.textContent = Math.round(15 * k);
  }

  function runAutoclave() {
    phase = 'running'; btn.disabled = true; pack.classList.add('sterile');
    status.textContent = 'Heating the chamber…';
    const dur = reduce ? 200 : 3400, t0 = performance.now();
    const step = now => {
      const k = Math.min(1, (now - t0) / dur); gauge(ease(k));
      if (k < 1) { raf = requestAnimationFrame(step); return; }
      status.textContent = 'Holding at 121 °C and 15 psi…';
      later(() => {
        status.textContent = 'Cycle complete. The tape has turned dark, so this pack is sterile.';
        btn.textContent = 'Break the seal'; btn.disabled = false; phase = 'ready';
      }, reduce ? 100 : 1300);
    };
    raf = requestAnimationFrame(step);
  }

  function openPack() {
    phase = 'open'; btn.disabled = true; pack.classList.add('open');
    status.textContent = 'Opening with sterile technique…';
    later(() => {
      zone.classList.add('away');
      later(() => {
        zone.hidden = true; card.hidden = false; rest.hidden = false;
        card.style.animation = 'none'; void card.offsetWidth; card.style.animation = '';
      }, reduce ? 0 : 700);
    }, reduce ? 200 : 2300);
  }
  btn.addEventListener('click', () => (phase === 'idle' ? runAutoclave() : phase === 'ready' ? openPack() : null));

  /* ================= Lamps ================= */
  const lamps = $$('.lamp'), msg = $('#lampsMsg');
  lamps.forEach(l => l.addEventListener('click', () => {
    const on = l.getAttribute('aria-pressed') !== 'true';
    l.setAttribute('aria-pressed', on); l.closest('.lamp-col').classList.toggle('lit', on);
    msg.hidden = !lamps.every(x => x.getAttribute('aria-pressed') === 'true');
  }));

  /* ================= Countdown ================= */
  const cd = { d: $('#cd-d'), h: $('#cd-h'), m: $('#cd-m'), s: $('#cd-s') }, pad = n => String(n).padStart(2, '0');
  function tick() {
    const diff = EVENT_START - new Date();
    if (diff <= 0) { $('#countdown').innerHTML = '<p style="font:700 1.8rem var(--serif);color:var(--drape-d)">The morning has begun. We hope to see you there.</p>'; return clearInterval(iv); }
    const s = Math.floor(diff / 1000);
    cd.d.textContent = pad(Math.floor(s / 86400)); cd.h.textContent = pad(Math.floor(s % 86400 / 3600));
    cd.m.textContent = pad(Math.floor(s % 3600 / 60)); cd.s.textContent = pad(s % 60);
  }
  const iv = setInterval(tick, 1000); tick();

  /* ================= WhatsApp confirmation ================= */
  const text = 'Respected organisers, I will be attending আবর্তন on 18 December 2026 at Charnock Healthcare Institute. Thank you for the invitation.';
  $('#waBtn').href = `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(text)}`;

  /* ================= Replay ================= */
  $('#replayBtn').addEventListener('click', () => {
    timers.forEach(clearTimeout); timers = []; cancelAnimationFrame(raf);
    scrollTo(0, 0); rest.hidden = true; card.hidden = true;
    zone.hidden = false; zone.classList.remove('away'); pack.classList.remove('sterile', 'open');
    gauge(0); status.textContent = 'The pack is loaded but not yet sterile.';
    btn.textContent = 'Run the autoclave'; btn.disabled = false; phase = 'idle';
    lamps.forEach(l => { l.setAttribute('aria-pressed', 'false'); l.closest('.lamp-col').classList.remove('lit'); }); msg.hidden = true;
    btn.focus();
  });
})();
