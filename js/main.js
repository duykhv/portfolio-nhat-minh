(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* bong bóng */
  const blow = (x, y, n = 8, spread = 60) => {
    if (calm) return;
    for (let i = 0; i < n; i++) {
      const b = document.createElement('i'), s = 8 + Math.random() * 20;
      b.className = 'pop';
      b.style.cssText = `left:${x + (Math.random() - .5) * spread}px;top:${y + Math.random() * 30}px;width:${s}px;height:${s}px;animation-delay:${Math.random() * .4}s`;
      document.body.append(b); b.addEventListener('animationend', () => b.remove());
    }
  };
  $('#bubbles').addEventListener('click', () => blow(innerWidth / 2, innerHeight - 40, 60, innerWidth));

  /* sinh vật nói chuyện khi bấm */
  $$('.critter').forEach((c) => c.addEventListener('click', () => {
    const r = c.getBoundingClientRect();
    blow(r.left + r.width / 2, r.top + r.height / 2, 9, r.width);
    c.classList.add('talk'); clearTimeout(c.t); c.t = setTimeout(() => c.classList.remove('talk'), 2600);
  }));

  /* tàu ngầm lặn theo thanh cuộn */
  const line = $('.line'), zones = $$('.zone'), depth = $('#depth');
  const dive = () => {
    const from = zones[0].offsetTop - innerHeight / 2, to = $('#tong-ket').offsetTop - innerHeight / 2;
    const p = Math.min(1, Math.max(0, (scrollY - from) / (to - from)));
    line.style.setProperty('--p', p);
    line.classList.toggle('off', scrollY < from || scrollY > to);
    depth.textContent = `${Math.round(p * 45) * 10} m`;
  };
  addEventListener('scroll', dive, { passive: true }); addEventListener('resize', dive); dive();

  $$('.key').forEach((k) => k.addEventListener('click', () => {
    const text = k.dataset.q ||= k.textContent;
    navigator.clipboard?.writeText(text).then(() => { k.textContent = 'Đã sao chép'; setTimeout(() => { k.textContent = text; }, 1200); });
  }));

  $$('.q button').forEach((b) => b.addEventListener('click', () => {
    const q = b.closest('.q'), ok = b.dataset.v === q.dataset.a;
    q.classList.toggle('ok', ok); q.classList.toggle('no', !ok);
    $$('button', q).forEach((x) => x.setAttribute('aria-pressed', x === b));
    const n = $$('.q.ok').length;
    $('#score').textContent = n === 5 ? 'Đúng 5 / 5. Liêm chính tuyệt đối!' : `Đúng ${n} / 5`;
  }));

  /* ảnh và báo cáo */
  $$('.shot').forEach((s) => s.addEventListener('click', () => {
    const cap = $('img', s).alt;
    $('#lbImg').src = s.dataset.zoom; $('#lbImg').alt = cap; $('#lbCap').textContent = cap; $('#lb').showModal();
  }));
  $$('dialog').forEach((d) => d.addEventListener('click', (e) => { if (e.target === d || e.target.closest('[data-close]')) d.close(); }));
  let zoom = 1;
  const setZoom = (z) => { zoom = Math.min(2.5, Math.max(0.6, z)); $('#pvPages').style.setProperty('--z', zoom); };
  $('#pvIn').addEventListener('click', () => setZoom(zoom + 0.25));
  $('#pvOut').addEventListener('click', () => setZoom(zoom - 0.25));
  $$('[data-read]').forEach((b) => b.addEventListener('click', () => {
    const n = b.dataset.read;
    $('#pvTitle').textContent = `Báo cáo Bài ${n}`;
    $('#pvPages').innerHTML = window.PAGES[n].map(([w, h], i) => `<img src="assets/pages/b${n}-${i + 1}.webp" width="${w}" height="${h}" alt="Trang ${i + 1}" loading="lazy">`).join('');
    $('#pvDl').href = `assets/pdf/bai-${n}.pdf`; $('#pvDl').download = `DoNhatMinh_26040094_Bai${n}.pdf`;
    setZoom(1); $('#pv').showModal(); $('#pvPages').scrollTop = 0;
  }));
})();
