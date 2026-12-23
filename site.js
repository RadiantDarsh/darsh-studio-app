/* The public page: films play only while they are on screen, headings light up like captions, one big player with sound. */
(() => {
  const $ = (q, el = document) => el.querySelector(q), $$ = (q, el = document) => [...el.querySelectorAll(q)];
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const FILMS = {
    dinos: ['The last ordinary morning', 'Drawn in code. Motion Studio.', 'w'],
    abyss: ['The deepest place on Earth', 'A Short, drawn in code. Motion Studio.', 'v'],
    demon: ['The deal', 'From a 16-minute film. Motion Studio.', 'w'],
    saturn: ['If Saturn were our Moon', 'Drawn in code. Motion Studio.', ''],
    tinycity: ['A city never sleeps', 'Drawn in code. Motion Studio.', ''],
    wirecard: ['The missing 1.9 billion', 'The opening of a true-crime film. Motion Studio.', 'w'],
    agent47: ['The Story of Agent 47', 'A cold open. Motion Studio.', 'w'],
    doom: ['The Story of Doctor Doom', 'The opening of a 16-minute film. Motion Studio.', 'hide'],
  };
  const LINES = [
    [0, 'In every city on earth, every screen shows the same iron mask.'],
    [5.067, 'Behind it stands a man in a green cloak and gray armor. The world calls him Dr. Doom.'],
    [11.333, 'He was born in a tent.'],
    [12.8, 'He has fought demons, kings, and the Fantastic Four, and one more than once.'],
    [18.433, 'Some of his soldiers are robots built to look exactly like him.'],
    [22.533, 'He has taken the power of a god. Twice.'],
    [25.633, 'Every nation on earth now answers to him.'],
    [28.167, 'Presidents and kings line up to sign his papers.'],
    [31.533, 'But under the mask is a face he lets no one see.'],
    [35.333, 'And for most of his life, he fought a demon for one soul, his mother’s.'],
    [39.933, 'So how does a boy from a tent end up owning the whole world?'],
  ];
  /* the documentary, shot by shot: [starts at, what is said, kind, where it came from] */
  const KINDS = {a: 'from the archives', f: 'real film', d: 'drawn by Claude'};
  const SHOTS = [[0.0, "At two minutes past ten, on a Monday morning in 1883,", "f", "Pexels"], [4.33, "an island tore itself apart.", "a", "Wikimedia Commons"], [7.1, "It made the loudest sound in recorded history.", "a", "Wikimedia Commons"], [10.3, "This was Krakatoa.", "a", "Wikimedia Commons"], [12.17, "A volcano in the sea between Java and Sumatra.", "d", "Drawn by Claude"], [15.67, "Forty miles away, the British ship Norham Castle sat in total darkness, under a rain of ash and stone.", "f", "Pexels"], [22.73, "Her captain wrote in his log.", "f", "Pexels"], [24.63, "\"The eardrums of over half my crew have been shattered.", "d", "Drawn by Claude"], [28.1, "My last thoughts are with my dear wife.", "d", "Drawn by Claude"], [30.6, "I am convinced that the Day of Judgement has come.\"", "f", "Pexels"], [34.5, "A hundred miles away, the pressure gauge at a gasworks shot off the scale.", "a", "Wikimedia Commons"], [38.87, "Three thousand miles away, on the island of Rodrigues, people heard the distant roar of heavy guns.", "d", "Drawn by Claude"], [45.3, "There were no guns. It was Krakatoa.", "a", "Wikimedia Commons"], [48.1, "The sound had been travelling for nearly four hours.", "d", "Drawn by Claude"], [51.27, "Then it grew too quiet for anyone to hear.", "d", "Drawn by Claude"], [54.17, "But it kept going.", "d", "Drawn by Claude"], [55.53, "In fifty cities around the world, barometers jumped.", "a", "Wikimedia Commons"], [59.03, "Thirty-four hours later, they jumped again.", "a", "Wikimedia Commons"], [61.67, "The wave had gone all the way around the Earth.", "d", "Drawn by Claude"], [64.3, "And it went around at least three times.", "d", "Drawn by Claude"], [67.13, "On the coast, the sea rose.", "f", "Pexels"], [69.37, "Waves a hundred feet high hit Java and Sumatra.", "d", "Drawn by Claude"], [72.8, "One picked up a steamship,", "d", "Drawn by Claude"], [74.37, "the Berouw, and dropped it more than a mile inland.", "d", "Drawn by Claude"], [77.17, "The official count of the dead was thirty-six thousand, four hundred and seventeen.", "d", "Drawn by Claude"], [83.47, "Two thirds of the island was gone.", "d", "Drawn by Claude"], [85.97, "Its ash spread around the world.", "d", "Drawn by Claude"], [88.17, "In New York, the sunsets burned so red that fire engines were called out.", "f", "Pexels"], [93.4, "Then, in 1927, fishermen saw steam rising from the sea, where Krakatoa had been.", "a", "Wikimedia Commons"], [99.43, "A new volcano was coming up.", "a", "Wikimedia Commons"], [101.43, "Its name is Anak Krakatau. The child of Krakatoa.", "a", "Wikimedia Commons"], [105.53, "And it is still active.", "a", "Wikimedia Commons"]];
  const STEPS = [[0, 'Say what you want'], [6.54, 'The script'], [10.64, 'The cast'], [14.77, '256 shots'], [21.01, 'Voice, music, sound'], [32.88, 'The film']];

  /* the wall */
  $('#wall').append(...Object.entries(FILMS).filter(([, f]) => f[2] !== 'hide').map(([id, [name, about, size]]) => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'tile ' + size; b.dataset.watch = id; b.setAttribute('aria-label', `Watch ${name}`);
    b.innerHTML = `<video data-auto muted loop playsinline preload="none" poster="p/${id}.webp" src="v/${id}.mp4" tabindex="-1"></video><span><b>${name}</b>${about}</span>`;
    return b;
  }));
  $$('video[data-auto]').forEach(v => { v.muted = true; });

  /* play what is on screen, rest what is not */
  const seen = new IntersectionObserver(list => list.forEach(({target: v, isIntersecting}) => {
    v.dataset.seen = isIntersecting ? '1' : '';
    if (isIntersecting && !still && !$('#theatre').open) v.play().catch(() => {});
    else v.pause();
  }), {threshold: .25});
  $$('video[data-auto]').forEach(v => { seen.observe(v); if (still) v.controls = !v.closest('.tile, .hero'); });

  /* headings, said like a caption */
  $$('[data-say]').forEach(h => {
    const walk = n => [...n.childNodes].forEach(c => {
      if (c.nodeType === 3) c.replaceWith(...c.textContent.split(/(\s+)/).filter(Boolean).map(t => { if (/^\s+$/.test(t)) return t; const w = document.createElement('w'); w.textContent = t; return w; }));
    });
    walk(h);
    if (still) { const w = $$('w', h); w[w.length - 1].classList.add('lit'); return; }
    new IntersectionObserver(([e], me) => {
      if (!e.isIntersecting) return;
      me.disconnect();
      const w = $$('w', h); let k = 0;
      const next = () => { w.forEach((x, n) => x.classList.toggle('lit', n === k)); if (++k < w.length) setTimeout(next, 170 + w[k - 1].textContent.length * 26); };
      setTimeout(next, 250);
    }, {threshold: .6}).observe(h);
  });

  /* one line, one shot */
  const film = $('#doom'), list = $('#lines');
  list.append(...LINES.map(([t, words]) => {
    const li = document.createElement('li'), b = document.createElement('button');
    b.type = 'button'; b.textContent = words; b.onclick = () => { film.currentTime = t + .02; film.play().catch(() => {}); };
    li.append(b); return li;
  }));
  let now = -1;
  const follow = () => {
    const k = LINES.findLastIndex(([t]) => film.currentTime + .05 >= t);
    if (k !== now) {
      now = k; $$('button', list).forEach((b, n) => b.setAttribute('aria-current', String(n === k)));
      const li = list.children[k]; if (li && !list.matches(':hover')) list.scrollTo({top: li.offsetTop - list.clientHeight / 2 + li.clientHeight / 2, behavior: still ? 'auto' : 'smooth'});
    }
  };
  (function loop() { follow(); requestAnimationFrame(loop); })();
  ['seeked', 'timeupdate'].forEach(e => film.addEventListener(e, follow));
  $$('[data-sound]').forEach(b => { b.onclick = () => { const v = $('#' + b.dataset.sound); v.muted = !v.muted; if (!v.muted) { v.volume = 1; v.play().catch(() => {}); } b.textContent = v.muted ? 'Sound on' : 'Sound off'; b.setAttribute('aria-pressed', String(!v.muted)); }; });

  /* the studio, step by step */
  const tour = $('#tour'), steps = $('#steps');
  steps.append(...STEPS.map(([t, name]) => { const b = document.createElement('button'); b.type = 'button'; b.append(name, document.createElement('i')); b.onclick = () => { tour.currentTime = t + .45; tour.play().catch(() => {}); }; return b; }));
  const walkTour = () => {
    const t = tour.currentTime, end = tour.duration || 40.7;
    STEPS.forEach(([a], n) => { const b = steps.children[n], z = n + 1 < STEPS.length ? STEPS[n + 1][0] : end; b.setAttribute('aria-current', String(t >= a && t < z)); b.style.setProperty('--p', Math.min(1, Math.max(0, (t - a) / (z - a)))); });
  };
  (function loop() { walkTour(); requestAnimationFrame(loop); })();
  ['seeked', 'timeupdate'].forEach(e => tour.addEventListener(e, walkTour));

  /* the documentary: a strip as long as the film, one block a shot */
  const doc = $('#krakatoa'), strip = $('#shots');
  strip.append(...SHOTS.map(([t, words, kind], n) => {
    const b = document.createElement('button');
    b.type = 'button'; b.dataset.kind = kind; b.setAttribute('aria-label', words + ' (' + KINDS[kind] + ')');
    b.style.flexGrow = Math.max(.6, (n + 1 < SHOTS.length ? SHOTS[n + 1][0] : t + 4) - t);
    b.onclick = () => { doc.currentTime = t + .03; doc.play().catch(() => {}); };
    return b;
  }));
  $('#kinds').append(...Object.entries(KINDS).map(([k, name]) => {
    const li = document.createElement('li');
    li.dataset.kind = k; li.textContent = SHOTS.filter(s => s[2] === k).length + ' shots ' + name;
    return li;
  }));
  let on = -1;
  const walkDoc = () => {
    const n = Math.max(0, SHOTS.findLastIndex(([t]) => doc.currentTime + .03 >= t));
    if (n === on || !SHOTS.length) return;
    on = n;
    [...strip.children].forEach((b, i) => { b.setAttribute('aria-current', String(i === n)); b.classList.toggle('past', i < n); });
    $('#shot-words').textContent = SHOTS[n][1];
    const from = $('#shot-from'); from.textContent = SHOTS[n][3]; from.dataset.kind = SHOTS[n][2];
  };
  (function loop() { walkDoc(); requestAnimationFrame(loop); })();
  ['seeked', 'timeupdate'].forEach(e => doc.addEventListener(e, walkDoc));

  /* the big player */
  const box = $('#theatre'), big = $('#theatre-film');
  const close = () => { big.pause(); big.removeAttribute('src'); big.load(); if (box.open) box.close(); if (!still) $$('video[data-auto]').forEach(v => { if (v.dataset.seen) v.play().catch(() => {}); }); };
  $$('[data-watch]').forEach(b => b.addEventListener('click', () => {
    const id = b.dataset.watch, [name, about, size] = FILMS[id];
    $$('video[data-auto]').forEach(v => v.pause());
    $$('[data-sound]').forEach(b => { if (!$('#' + b.dataset.sound).muted) b.click(); });
    $('#theatre-name').textContent = name; $('#theatre-about').textContent = about;
    box.classList.toggle('tall', size === 'v'); big.src = `v/${id}.mp4`; big.muted = false; box.showModal(); big.play().catch(() => {});
  }));
  $('#theatre-close').onclick = close;
  box.addEventListener('close', close);
  box.addEventListener('click', e => { if (e.target === box) close(); });

  /* the download that fits this computer */
  const ua = navigator.userAgent, os = /Windows/.test(ua) ? 'win' : /Macintosh/.test(ua) && navigator.maxTouchPoints < 2 ? 'mac' : '';
  if (os) {
    const mine = $(`.get[data-os="${os}"]`); mine.classList.add('mine');
    $('[data-get]').textContent = os === 'win' ? 'Download for Windows' : 'Download for Mac';
    if (os === 'win') $('[data-get]').href = mine.href;                 // a Mac visitor picks the chip first
  }
  const bar = () => $('#nav').classList.toggle('on', scrollY > 40);
  addEventListener('scroll', bar, {passive: true}); bar();
})();
