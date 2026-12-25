(() => {
  const $ = (s, g = document) => g.querySelector(s), $$ = (s, g = document) => [...g.querySelectorAll(s)];
  const root = document.documentElement;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const rnd = (a, b) => a + Math.random() * (b - a), clamp = (v) => Math.max(0, Math.min(1, v));
  let on = !calm;
  try { if (localStorage.getItem('nm-fx') === 'off') on = false; } catch {}

  /* ---------- tiếng sóng tự tổng hợp, mặc định tắt ---------- */
  let ac, gain, sound = false;
  const pop = (f = 500) => {
    if (!sound) return;
    const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime;
    o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * 2.2, t + .14);
    g.gain.setValueAtTime(.12, t); g.gain.exponentialRampToValueAtTime(.001, t + .16);
    o.connect(g).connect(ac.destination); o.start(t); o.stop(t + .17);
  };
  const sea = () => {
    ac = new AudioContext();
    const len = ac.sampleRate * 4, buf = ac.createBuffer(1, len, ac.sampleRate), d = buf.getChannelData(0);
    for (let i = 0, last = 0; i < len; i++) { last = (last + .02 * (Math.random() * 2 - 1)) / 1.02; d[i] = last * 3.2; }
    const src = ac.createBufferSource(), lp = ac.createBiquadFilter(), lfo = ac.createOscillator(), depth = ac.createGain();
    gain = ac.createGain(); gain.gain.value = .14; lp.frequency.value = 500; lfo.frequency.value = .13; depth.gain.value = .09;
    lfo.connect(depth).connect(gain.gain); src.buffer = buf; src.loop = true; src.connect(lp).connect(gain).connect(ac.destination); src.start(); lfo.start();
  };
  $('#snd').addEventListener('click', (e) => {
    sound = !sound; if (!ac) sea(); sound ? ac.resume() : ac.suspend();
    e.target.setAttribute('aria-pressed', sound); e.target.textContent = `Tiếng sóng: ${sound ? 'bật' : 'tắt'}`; pop(600);
  });

  /* ---------- bong bóng nói ---------- */
  const say = (el, text) => { el.textContent = text; el.classList.add('hien'); clearTimeout(el.t); el.t = setTimeout(() => el.classList.remove('hien'), 3200); };

  /* ---------- nhãn dán kéo và bấm ---------- */
  $$('.stick').forEach((s) => {
    let x = 0, y = 0, from, moved = false;
    s.addEventListener('pointerdown', (e) => { if (e.button) return; from = [e.clientX - x, e.clientY - y, e.clientX, e.clientY]; moved = false; s.setPointerCapture(e.pointerId); });
    s.addEventListener('pointermove', (e) => {
      if (!from || (!moved && Math.hypot(e.clientX - from[2], e.clientY - from[3]) < 6)) return;
      moved = true; s.classList.add('keo'); x = e.clientX - from[0]; y = e.clientY - from[1]; s.style.transform = `translate(${x}px,${y}px)`;
    });
    const drop = () => { from = null; s.classList.remove('keo'); };
    s.addEventListener('pointerup', drop); s.addEventListener('pointercancel', drop);
    s.addEventListener('click', () => { if (moved) { moved = false; return; } s.classList.remove('lac'); void s.offsetWidth; s.classList.add('lac'); say($('.bubble-say'), s.dataset.say); pop(rnd(380, 700)); });
  });

  /* ---------- hiện dần khi cuộn ---------- */
  const rv = $$('.about .sheet, .note, .chart__item, .zone > .wrap > .sheet, .steps li, .lv, .gal .shot, .split .shot, .take, .end .sheet, .rules li');
  const heads = $$('.zone__head');
  let io;
  const arm = () => {
    root.classList.add('js');
    io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add(e.target.matches('.zone__head') ? 'den' : 'in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -6% 0px' });
    rv.forEach((el) => { const sibs = [...el.parentNode.children]; el.classList.add('rv'); el.style.setProperty('--d', `${(sibs.indexOf(el) % 4) * .09}s`); el.style.setProperty('--tilt', `${sibs.indexOf(el) % 2 ? 2 : -2}deg`); io.observe(el); });
    heads.forEach((el) => io.observe(el));
  };

  /* ---------- hai lớp canvas ---------- */
  const water = $('#water'), trail = $('#trail'), wx = water.getContext('2d'), tx = trail.getContext('2d');
  let W = 0, H = 0;
  const size = () => { const d = Math.min(devicePixelRatio || 1, 1.5); W = innerWidth; H = innerHeight; for (const [c, g] of [[water, wx], [trail, tx]]) { c.width = W * d; c.height = H * d; g.setTransform(d, 0, 0, d, 0, 0); } };
  size(); addEventListener('resize', size);
  let mx = -999, my = -999, moved = 0, lx = 0, ly = 0;
  const dots = [];
  const burst = (x, y, n, power = 5) => { if (!on) return; for (let i = 0; i < n && dots.length < 220; i++) { const a = rnd(0, 6.3), v = rnd(1, power); dots.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: rnd(3, 9), t: 0, l: rnd(30, 70), c: ['#ffcf4a', '#ff6f59', '#ffffff', '#8ff0d8'][i % 4], star: i % 3 === 0 }); } };
  addEventListener('pointermove', (e) => {
    mx = e.clientX; my = e.clientY; moved = performance.now();
    if (on && fine && Math.hypot(mx - lx, my - ly) > 22 && dots.length < 90) { lx = mx; ly = my; dots.push({ x: mx + rnd(-6, 6), y: my + rnd(-4, 8), vx: rnd(-.3, .3), vy: rnd(-1.4, -.5), r: rnd(3, 8), t: 0, l: rnd(30, 60) }); }
  }, { passive: true });
  addEventListener('pointerdown', (e) => { if (!e.target.closest('dialog, .tools, .stick')) { burst(e.clientX, e.clientY, 10, 4); dots.push({ x: e.clientX, y: e.clientY, ring: true, t: 0, l: 28, vx: 0, vy: 0 }); pop(rnd(300, 600)); } });
  $('#bubbles').addEventListener('click', () => { for (let i = 0; i < 5; i++) setTimeout(() => { burst(rnd(.1, .9) * innerWidth, rnd(.15, .7) * innerHeight, 34, 8); pop(rnd(400, 900)); }, i * 260); });

  const star = (g, x, y, r, rot) => { g.beginPath(); for (let i = 0; i < 10; i++) { const k = i % 2 ? r * .45 : r, a = rot + i * Math.PI / 5; g.lineTo(x + Math.cos(a) * k, y + Math.sin(a) * k); } g.closePath(); };

  /* mỗi vùng biển một loại hạt */
  const KIND = [
    { n: 16, draw(g, q, t) { g.save(); g.translate(q.x, q.y); g.rotate(q.a + Math.sin(t + q.p) * .5); g.fillStyle = q.i % 3 ? '#fff8e8' : '#ffcf4a'; g.strokeStyle = '#132540'; g.lineWidth = 2; g.beginPath(); if (q.i % 3) { g.rect(-9, -12, 18, 24); g.fill(); g.stroke(); g.beginPath(); g.moveTo(-5, -4); g.lineTo(5, -4); g.moveTo(-5, 2); g.lineTo(5, 2); } else { g.moveTo(-13, -8); g.lineTo(-4, -8); g.lineTo(-1, -4); g.lineTo(13, -4); g.lineTo(13, 10); g.lineTo(-13, 10); g.closePath(); g.fill(); } g.stroke(); g.restore(); } },
    { n: 60, draw(g, q, t) { const a = .35 + .65 * Math.abs(Math.sin(t * 1.4 + q.p)); g.fillStyle = `rgba(255,242,160,${a * .22})`; g.beginPath(); g.arc(q.x, q.y, q.r * 3.4, 0, 7); g.fill(); g.fillStyle = `rgba(255,250,210,${a})`; g.beginPath(); g.arc(q.x, q.y, q.r, 0, 7); g.fill(); } },
    { n: 22, draw(g, q, t) { g.save(); g.translate(q.x + Math.sin(t + q.p) * 10, q.y); g.rotate(Math.sin(t * .8 + q.p) * .3); g.font = `800 ${18 + q.r * 5}px "Bricolage Grotesque", sans-serif`; g.textAlign = 'center'; g.lineWidth = 5; g.strokeStyle = '#132540'; const s = ['?', '!', '“', 'A+', '…'][q.i % 5]; g.strokeText(s, 0, 0); g.fillStyle = q.i % 2 ? '#ffcf4a' : '#fff'; g.fillText(s, 0, 0); g.restore(); } },
    { n: 34, draw(g, q, t, dt) { const follow = performance.now() - moved < 2500, gx = follow ? mx + Math.cos(q.p * 3 + t) * (30 + q.i * 4) : q.x + 90, gy = follow ? my + Math.sin(q.p * 5 + t) * (20 + q.i * 3) : q.y + Math.sin(t + q.p) * 20; q.h += Math.atan2(Math.sin(Math.atan2(gy - q.y, gx - q.x) - q.h), Math.cos(Math.atan2(gy - q.y, gx - q.x) - q.h)) * Math.min(1, dt * 3); q.x += Math.cos(q.h) * 70 * dt; q.y += Math.sin(q.h) * 70 * dt; g.save(); g.translate(q.x, q.y); g.rotate(q.h); g.fillStyle = ['#ff8f70', '#ffcf4a', '#8ff0d8'][q.i % 3]; const w = Math.sin(t * 10 + q.p) * 3; g.beginPath(); g.ellipse(0, 0, 9, 4.5, 0, 0, 7); g.moveTo(-7, 0); g.lineTo(-15, -5 + w); g.lineTo(-15, 5 + w); g.fill(); g.restore(); } },
    { n: 30, draw(g, q, t) { g.fillStyle = ['#ff6f59', '#ffcf4a', '#35c0a6', '#f77fa8', '#9b87f0'][q.i % 5]; g.beginPath(); const R = 4 + q.r * 2; for (let i = 0; i <= 8; i++) { const a = i / 8 * 6.283, k = R * (1 + .35 * Math.sin(a * 3 + t * 2 + q.p)); g.lineTo(q.x + Math.cos(a) * k, q.y + Math.sin(a) * k); } g.fill(); } },
    { n: 26, draw(g, q, t) { g.strokeStyle = '#132540'; g.lineWidth = 1.5; g.fillStyle = q.i % 2 ? '#ffcf4a' : '#8ff0d8'; star(g, q.x, q.y, 4 + q.r * 2, t * .6 + q.p); g.fill(); g.stroke(); } }
  ];
  const zones = $$('.zone');
  let parts = [], kind = -2;
  const fill = (k) => { kind = k; const n = Math.round((k < 0 ? 26 : KIND[k].n) * (W < 700 ? .55 : 1)); parts = Array.from({ length: n }, (_, i) => ({ i, x: rnd(0, W), y: rnd(0, H), r: rnd(1.2, 3.6), p: rnd(0, 6), a: rnd(-.5, .5), h: rnd(0, 6), v: rnd(14, 44) })); };

  /* ---------- cá voi ghé thăm ---------- */
  const visitor = $('.visitor'), hello = $('#hello');
  const LINES = ['Chào! Mình đi ngang thôi, đừng quên đọc báo cáo nhé.', 'Sâu thế này rồi mà vẫn chưa hết bài à?', 'Ụm bò... à nhầm, ụm cá voi.', 'Kiểm chứng nguồn trước khi trích nha.'];
  let whale = { wait: 5, x: 0, y: 0, dir: 1, n: 0 };
  visitor.addEventListener('click', () => { say(hello, LINES[whale.n++ % LINES.length]); burst(mx, my, 22, 6); pop(140); whale.fast = true; });

  /* ---------- vòng lặp ---------- */
  const stage = $('.stage'), flood = $('.flood');
  let p = 0, cx = 0, cy = 0, last = 0, raf = 0;
  function frame(now) {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(.05, (now - last) / 1000 || .016), t = now / 1000; last = now;
    if ($('dialog[open]')) return;
    const hr = stage.parentNode.getBoundingClientRect();
    if (hr.bottom > 0) {
      const goal = clamp(-hr.top / Math.max(1, hr.height - H));
      p += (goal - p) * Math.min(1, dt * 9);
      if (fine) { cx += ((mx < 0 ? 0 : mx / W - .5) - cx) * .06; cy += ((my < 0 ? 0 : my / H - .5) - cy) * .06; }
      stage.style.setProperty('--p', p.toFixed(4)); stage.style.setProperty('--mx', cx.toFixed(3)); stage.style.setProperty('--my', cy.toFixed(3));
      flood.classList.toggle('on', p > .005);
    }
    wx.clearRect(0, 0, W, H);
    if (hr.bottom < H * .6) {
      let k = -1; zones.forEach((z, i) => { const r = z.getBoundingClientRect(); if (r.top < H * .55 && r.bottom > H * .45) k = i; });
      if (k !== kind || !parts.length) fill(k);
      const end = $('#tong-ket').getBoundingClientRect().top < H * .5;
      if (!end) {
        for (let i = 0; i < 4; i++) { const x = W * (.1 + i * .27) + Math.sin(t * .3 + i * 2) * 60, g = wx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, 'rgba(255,255,255,.13)'); g.addColorStop(1, 'rgba(255,255,255,0)'); wx.fillStyle = g; wx.beginPath(); wx.moveTo(x, -10); wx.lineTo(x + 60, -10); wx.lineTo(x - 90, H); wx.lineTo(x - 240, H); wx.fill(); }
        if (k === 1 && fine && mx > 0) { const g = wx.createRadialGradient(mx, my, 0, mx, my, 190); g.addColorStop(0, 'rgba(255,240,150,.55)'); g.addColorStop(1, 'rgba(255,240,150,0)'); wx.fillStyle = g; wx.fillRect(mx - 190, my - 190, 380, 380); }
      }
      for (const q of parts) {
        if (k !== 3) { q.y -= q.v * dt * (k === 0 || k === 5 ? .6 : 1); q.x += Math.sin(t * .7 + q.p) * .3; }
        if (q.y < -30) { q.y = H + 30; q.x = rnd(0, W); } if (q.x > W + 40) q.x = -30; if (q.x < -40) q.x = W + 30; if (q.y > H + 40) q.y = -20;
        if (k < 0) { wx.strokeStyle = 'rgba(255,255,255,.75)'; wx.lineWidth = 1.6; wx.beginPath(); wx.arc(q.x, q.y, q.r * 2.4, 0, 7); wx.stroke(); } else KIND[k].draw(wx, q, t, dt);
      }
    }
    tx.clearRect(0, 0, W, H);
    for (let i = dots.length; i--;) {
      const q = dots[i]; q.t++; const f = 1 - q.t / q.l; if (f <= 0) { dots.splice(i, 1); continue; }
      q.x += q.vx; q.y += q.vy; tx.globalAlpha = f;
      if (q.ring) { tx.strokeStyle = '#fff'; tx.lineWidth = 4 * f; tx.beginPath(); tx.arc(q.x, q.y, q.t * 3, 0, 7); tx.stroke(); }
      else if (q.c) { q.vx *= .94; q.vy = q.vy * .94 + .12; tx.fillStyle = q.c; tx.strokeStyle = '#132540'; tx.lineWidth = 1.5; if (q.star) star(tx, q.x, q.y, q.r, q.t * .2); else { tx.beginPath(); tx.arc(q.x, q.y, q.r * .7, 0, 7); } tx.fill(); tx.stroke(); }
      else { tx.strokeStyle = '#132540'; tx.fillStyle = 'rgba(255,255,255,.7)'; tx.lineWidth = 1.5; tx.beginPath(); tx.arc(q.x, q.y, q.r, 0, 7); tx.fill(); tx.stroke(); }
      tx.globalAlpha = 1;
    }
    if (visitor.hidden) {
      if (hr.bottom < 0 && (whale.wait -= dt) <= 0) { whale.dir *= -1; whale.x = whale.dir > 0 ? -240 : W + 20; whale.y = rnd(.16, .7) * H; whale.fast = false; visitor.hidden = false; }
    } else {
      whale.x += whale.dir * (whale.fast ? 320 : Math.max(70, W / 17)) * dt;
      visitor.style.transform = `translate3d(${whale.x}px,${whale.y + Math.sin(t * 1.3) * 18}px,0) scaleX(${-whale.dir})`;
      if (whale.x > W + 260 || whale.x < -260) { visitor.hidden = true; whale.wait = rnd(9, 18); }
    }
  }

  /* ---------- bật, tắt ---------- */
  const btn = $('#fx');
  const set = (v) => {
    on = v; root.classList.toggle('tinh', !v); btn.setAttribute('aria-pressed', v); btn.textContent = `Hiệu ứng: ${v ? 'bật' : 'tắt'}`;
    cancelAnimationFrame(raf);
    if (v) { if (!io) arm(); else root.classList.add('js'); raf = requestAnimationFrame(frame); }
    else { root.classList.remove('js'); visitor.hidden = true; dots.length = 0; stage.removeAttribute('style'); }
  };
  btn.addEventListener('click', () => { set(!on); try { localStorage.setItem('nm-fx', on ? 'on' : 'off'); } catch {} });
  set(on);
  /* mở thẳng một bài bằng liên kết thì nhảy đúng chỗ sau khi trang cao lên */
  if (location.hash.length > 1) addEventListener('load', () => document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: 'instant' }));
})();
