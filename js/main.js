(() => {
  const $ = id => document.getElementById(id);
  const wedding = new Date('2027-03-20T14:00:00+09:00');

  // 남은 시간
  const count = () => {
    const m = Math.floor((wedding - Date.now()) / 60000);
    $('countdown').textContent = m > 0
      ? `${Math.floor(m / 1440)}일 ${Math.floor(m % 1440 / 60)}시간 ${m % 60}분 남았습니다`
      : '함께해 주셔서 고맙습니다';
  };
  count();
  setInterval(count, 15000);

  // 짧은 알림
  let hide;
  const toast = text => {
    $('toast').textContent = text;
    $('toast').classList.add('on');
    clearTimeout(hide);
    hide = setTimeout(() => $('toast').classList.remove('on'), 2200);
  };

  // 계좌 펼치기와 복사
  document.querySelectorAll('.toggle').forEach(button => button.addEventListener('click', () => {
    const open = button.getAttribute('aria-expanded') !== 'true';
    button.setAttribute('aria-expanded', open);
    button.lastElementChild.textContent = open ? '접기' : '계좌 보기';
    $(button.getAttribute('aria-controls')).hidden = !open;
  }));
  const copy = async text => {
    try { await navigator.clipboard.writeText(text); return true; } catch (e) { /* 일부 앱 속 브라우저 */ }
    const box = document.createElement('textarea');
    box.value = text;
    box.style.cssText = 'position:fixed;top:0;opacity:0';
    document.body.append(box);
    box.select();
    let ok = false;
    try { ok = document.execCommand('copy'); } catch (e) { /* 아래에서 안내 */ }
    box.remove();
    return ok;
  };
  document.querySelectorAll('.copy').forEach(button => button.addEventListener('click', async () => {
    toast(await copy(button.dataset.copy) ? '계좌번호를 복사했어요' : '번호를 길게 눌러 복사해 주세요');
  }));

  // 사진 크게 보기: 옆으로 밀어 넘기고, 휴대폰의 뒤로 가기로도 닫힙니다
  const viewer = $('viewer'), slides = viewer.querySelector('.slides');
  const photos = [...document.querySelectorAll('.gallery button')];
  let at = 0;
  slides.append(...photos.map(button => {
    const small = button.querySelector('img'), slide = document.createElement('div'), img = new Image();
    img.alt = small.alt.replace(', 크게 보기', '');
    img.dataset.src = small.getAttribute('src').replace('images/', 'images/large/');
    slide.append(img);
    return slide;
  }));
  const show = n => {
    at = n;
    viewer.querySelector('.bar span').textContent = `${n + 1} / ${photos.length}`;
    [n, n + 1, n - 1].forEach(i => { const img = slides.children[i]?.firstChild; if (img && !img.src) img.src = img.dataset.src; });
  };
  const go = (n, behavior) => slides.scrollTo({ left: Math.max(0, Math.min(photos.length - 1, n)) * slides.clientWidth, behavior });
  const glide = () => matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
  photos.forEach((button, n) => button.addEventListener('click', () => {
    viewer.showModal();
    document.documentElement.style.overflow = 'hidden';
    show(n);
    go(n, 'auto');
    history.pushState({ photo: true }, '');
  }));
  slides.addEventListener('scroll', () => {
    const n = Math.round(slides.scrollLeft / slides.clientWidth);
    if (viewer.open && n !== at) show(n);
  }, { passive: true });
  addEventListener('resize', () => { if (viewer.open) go(at, 'auto'); });
  viewer.querySelector('.prev').addEventListener('click', () => go(at - 1, glide()));
  viewer.querySelector('.next').addEventListener('click', () => go(at + 1, glide()));
  viewer.querySelector('.close').addEventListener('click', () => viewer.close());
  viewer.addEventListener('close', () => {
    document.documentElement.style.overflow = '';
    if (history.state?.photo) history.back();
  });
  addEventListener('popstate', () => { if (viewer.open) viewer.close(); });

  // 티맵은 앱이 있어야 열립니다
  document.querySelector('.tmap').addEventListener('click', () => {
    setTimeout(() => { if (!document.hidden) toast('티맵 앱이 있어야 열려요'); }, 1800);
  });

  // 두 실: 화면 폭에 맞춰 길을 계산하고, 스크롤한 만큼 그립니다
  const root = $('page');
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const paths = document.querySelectorAll('.threads path');
  let tables = [], frame = 0, ready = false, intro = 0, last = 0;
  const top = n => { let y = 0; while (n && n !== root) { y += n.offsetTop; n = n.offsetParent; } return y; };
  const build = () => {
    const W = root.clientWidth, k = W / 390, cover = $('cover'), end = $('ending');
    if (!W) return;
    const H = cover.offsetHeight, f = Math.max(W / 1365, H / 2048), px = x => x * f - (1365 * f - W) / 2, y1 = 1099 * f - (2048 * f - H) * 0.75, ye = top(end) + 447, e = 18 * k;
    // side = 1 draws from the left edge, -1 mirrors it from the right edge
    const line = (side, cx, R) => {
      const X = x => side > 0 ? x : W - x, sw = side > 0 ? 0 : 1, half = (x, d) => 'A' + d / 2 + ' ' + d / 2 + ' 0 0 ' + sw + ' ' + X(x) + ' ' + y1;
      const a = 300 * f, i = 273 * f, z = W / 2;
      return 'M' + X(e) + ' 0C' + X(e) + ' ' + y1 * 0.43 + ' ' + X(cx - a) + ' ' + y1 * 0.71 + ' ' + X(cx - a) + ' ' + y1
      + half(cx + a, 2 * a) + half(cx - i, a + i) + half(cx + i, 2 * i) + half(cx - a, a + i)
      + 'C' + X(cx - a) + ' ' + (y1 + (H - y1) * 0.4) + ' ' + X(e) + ' ' + (y1 + (H - y1) * 0.6) + ' ' + X(e) + ' ' + H
      + 'V' + (ye - 447)
      + 'C' + X(e) + ' ' + (ye - 257) + ' ' + X(z - R) + ' ' + (ye - 157) + ' ' + X(z - R) + ' ' + ye
      + 'A' + R + ' ' + R + ' 0 0 ' + sw + ' ' + X(z + R) + ' ' + ye + 'A' + R + ' ' + R + ' 0 0 ' + sw + ' ' + X(z - R) + ' ' + ye;
    };
    const d = [line(1, px(471), 124), line(-1, W - px(901), 130)];
    tables = d.map((v, n) => { const p = paths[n]; p.setAttribute('d', v); const L = p.getTotalLength(), t = [], hold = innerHeight * 0.24; let my = 0, low = 0;
      for (let l = 0; l <= L; l += 6) { const y = p.getPointAtLength(l).y; low = Math.max(low, y); my = Math.max(my, y < low - 8 ? low + hold : y); t.push(my); }
      const now = tables[n] ? tables[n].now : 0;
      p.style.strokeDasharray = now + ' ' + (L + 10); p.style.visibility = now ? 'visible' : 'hidden'; // 그리기 전에는 보이지 않게
      return { p, L, t, now }; });
    wake();
  };
  // 처음에는 첫 화면만큼을 2.8초에 걸쳐 그리고, 스크롤하면 읽는 자리까지 따라옵니다
  const step = time => {
    frame = 0;
    if (!ready) return;
    intro = intro || time;
    const passed = (time - intro) / 2800, opening = passed < 1 && scrollY < 60, ease = passed < .5 ? 2 * passed * passed : 1 - (2 - 2 * passed) ** 2 / 2;
    const dt = Math.min(.05, (time - (last || time)) / 1000); last = time;
    let busy = opening;
    const seen = innerHeight + 40 - root.getBoundingClientRect().top;
    const whole = still.matches || innerHeight + scrollY >= document.documentElement.scrollHeight - 4;
    for (const w of tables) {
      let lo = 0, hi = w.t.length;
      while (lo < hi) { const mid = (lo + hi) >> 1; if (w.t[mid] <= seen) lo = mid + 1; else hi = mid; }
      const goal = whole ? w.L : Math.min(w.L, Math.max(0, lo - 1) * 6);
      if (still.matches) w.now = goal;
      else if (opening) w.now = Math.max(w.now, goal * ease);
      else if (goal > w.now) { w.now = Math.min(goal, w.now + Math.max(180 * dt, (goal - w.now) * (1 - Math.exp(-3.2 * dt)))); if (w.now < goal) busy = true; }
      w.p.style.visibility = w.now ? 'visible' : 'hidden';
      w.p.style.strokeDasharray = w.now >= w.L - 1 ? 'none' : w.now + ' ' + (w.L + 10);
    }
    if (busy) wake(); else last = 0;
  };
  const wake = () => { if (!frame) frame = requestAnimationFrame(step); };
  if ('ResizeObserver' in window) new ResizeObserver(build).observe(root); else { build(); addEventListener('resize', build); }
  addEventListener('load', build);
  addEventListener('scroll', wake, { passive: true });
  addEventListener('resize', wake);

  // 글자: 화면에 들어오면 한 줄씩 차례로 떠오릅니다 (동작 줄이기를 켠 휴대폰에서는 그대로 보입니다)
  const lines = [];
  if ('IntersectionObserver' in window && !still.matches) {
    root.querySelectorAll('header h1, header p, section h2, section > p, footer p').forEach(block => {
      if (!block.querySelector('br')) { lines.push(block); return; }
      const rows = [document.createElement('span')];
      [...block.childNodes].forEach(node => {
        if (node.nodeName === 'BR') rows.push(document.createElement('span')); else rows[rows.length - 1].append(node);
      });
      rows.forEach(row => { row.className = 'line'; });
      block.replaceChildren(...rows);
      lines.push(...rows);
    });
    lines.forEach(line => line.classList.add('rise'));
  }
  let turn = 0;
  const reveal = () => {
    if (!lines.length) return;
    const show = (entries, seen) => entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const now = performance.now();
      turn = Math.min(now + 700, Math.max(now, turn + 130));
      entry.target.style.transitionDelay = Math.round(turn - now) + 'ms';
      entry.target.classList.add('in');
      seen.unobserve(entry.target);
    });
    // 첫 화면의 이름, 날짜, 장소는 스크롤을 기다리지 않습니다
    const first = new IntersectionObserver(show), rest = new IntersectionObserver(show, { rootMargin: '0px 0px -40px' });
    lines.forEach(line => (line.closest('header') ? first : rest).observe(line));
  };

  // 로딩 화면: 첫 사진과 글꼴이 준비되면 걷고, 다 걷힌 뒤 실을 그리기 시작합니다
  const wait = ms => new Promise(done => setTimeout(done, ms));
  const cover = $('cover');
  const loaded = Promise.all([
    cover.decode ? cover.decode().catch(() => {}) : 0,
    document.fonts ? Promise.all(["400 15px 'Invite Sans'", "600 15px 'Invite Sans'", "400 25px 'Invite Serif'"].map(f => document.fonts.load(f, '염기승'))).catch(() => {}) : 0,
    wait(1300),
  ]);
  Promise.race([loaded, wait(7000)]).then(async () => {
    document.documentElement.classList.remove('loading');
    await wait(still.matches ? 0 : 450);
    ready = true;
    wake();
    reveal();
  });
})();
