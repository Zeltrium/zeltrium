/* Zeltrium — page behaviour.
   Animations: assets/lottie/ui.txt and ai.txt (the dark sets of both packs, one request each), played with lottie_light (MIT).
   No cookies and nothing stored in the browser. */
document.querySelectorAll('.year').forEach(el => el.textContent = new Date().getFullYear());

const PACKS = {
  ai: {
    file: 'assets/lottie/ai.txt',
    lead: 'The states of an AI product: thinking, searching, reading, running code, voice, asking for approval. Loops play in, loop and out, so a switch never jumps.',
    meta: [['30', 'animations'], ['3–16 KB', 'per file, thinking 53 KB'], ['1–2.5 s', 'a loop cycle'], ['in · loop · out', 'markers'], ['Light & dark', 'sets']],
    cats: [
      ['Chat', ['ai_sparkle','ai_send_stop','ai_waiting','ai_typing','ai_sources','ai_regenerate']],
      ['Thinking & search', ['ai_thinking','ai_reasoning','ai_searching','ai_browsing','ai_reading','ai_vision']],
      ['Voice', ['ai_listening','ai_voice_listening','ai_voice_speaking']],
      ['Creating', ['ai_rewriting','ai_editing','ai_summarizing','ai_generating_image','ai_generating_file']],
      ['Agent', ['ai_working','ai_running_code','ai_using_app','ai_subagents','ai_scheduled','ai_memory']],
      ['Human in the loop', ['ai_approval','ai_question','ai_complete','ai_error']]
    ],
    kind: {two:'ai_reasoning ai_send_stop', draw:'ai_complete ai_error ai_memory ai_sources', sparkle:'ai_sparkle', decide:'ai_approval'}
  },
  ui: {
    file: 'assets/lottie/ui.txt',
    lead: 'The moments every interface has: success and errors, uploads, deletes, likes, menus. Two-state ones switch both ways, like in a real UI.',
    meta: [['30', 'animations'], ['2–14 KB', 'per file'], ['0.3–0.9 s', 'one shots'], ['JSON + .lottie', ''], ['Light & dark', 'sets']],
    cats: [
      ['Feedback', ['success','error','warning','info','help','notification']],
      ['Transfer', ['download','upload','send_ready','copy','share','attach','saved']],
      ['Actions', ['add','edit','delete','refresh','search','filter','pin']],
      ['Access', ['lock','visibility']],
      ['Navigation & View', ['menu_close','settings','theme','view']],
      ['Reactions', ['like','favorite','bookmark','comment']]
    ],
    kind: {two:'like favorite bookmark add pin theme menu_close view visibility lock filter send_ready', draw:'success error warning attach saved comment', copy:'copy', fade:'download upload'}
  }
};
const FREE = ['success','error','copy','like','refresh'];
const ANIMS = {}, SIZES = {}, KIND = {};
const label = k => { const s = k.replace(/^ai_/, '').replace(/_/g, ' '); return s.charAt(0).toUpperCase() + s.slice(1); };
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
let paused = false;

// Pause motion (under the hero chat): stops the Lottie loops and tells hero.js to pause Rive
(function(){
  const mb = document.getElementById('motion-btn');
  if (!mb) return;
  if (reduce) { mb.textContent = 'Motion: on click'; mb.disabled = true; return; }
  mb.addEventListener('click', () => {
    paused = !paused; mb.setAttribute('aria-pressed', String(paused)); mb.textContent = paused ? 'Play motion' : 'Pause motion';
    document.dispatchEvent(new CustomEvent('zeltrium:motion', { detail: { paused } }));
  });
})();

// Previews are the dark sets. Every color has one of four roles, so a recolor maps role → value.
const ROLE = {line:'#F2F1ED', accent:'#FF4A1C', track:'#2C2C2A', muted:'#6B6A65'};
const LIGHT = {line:'#121212', track:'#E4E2DC', muted:'#8A8983'};
const rgb = h => [parseInt(h.slice(1,3),16)/255, parseInt(h.slice(3,5),16)/255, parseInt(h.slice(5,7),16)/255];
const hexOf = k => '#' + k.slice(0,3).map(v => Math.round(v*255).toString(16).padStart(2,'0')).join('').toUpperCase();
function recolor(key, map){
  const data = JSON.parse(JSON.stringify(ANIMS[key]));
  if (!map || !Object.keys(map).length) return data;
  const swap = {};
  for (const r in map) swap[ROLE[r]] = rgb(map[r]);
  const fix = c => { const to = swap[hexOf(c)]; return to ? [...to, c[3] ?? 1] : c; };
  (function walk(o){
    if (Array.isArray(o)) { o.forEach(walk); return; }
    if (!o || typeof o !== 'object') return;
    if ((o.ty === 'fl' || o.ty === 'st') && o.c) {
      if (o.c.a === 0) o.c.k = fix(o.c.k);
      else if (Array.isArray(o.c.k)) o.c.k.forEach(kf => { if (kf.s) kf.s = fix(kf.s); if (kf.e) kf.e = fix(kf.e); });
    }
    for (const v in o) walk(o[v]);
  })(data);
  return data;
}

// Size each animation by its own canvas so circles match across files (lock and delete are 500×400).
function size(el, key, base){
  const a = ANIMS[key].w / ANIMS[key].h;
  el.style.height = base + '%'; el.style.width = (base * a) + '%';
}

// Players. Each kind plays the way the pack README describes:
// two — state switch (forward on, reverse off) · draw — appears, rests on the last frame · once — one shot
// fade — download / upload: in → progress → done · loop — in, loop ×2, out · sparkle — in, loop, no out
// decide — approval: in, loop, then approve or reject · copy — sheets to the check, a short hold, back to the sheets
const players = [];
const hold = () => 1300 + Math.random() * 900;
function markers(key){ const m = {}; (ANIMS[key].markers || []).forEach(x => m[x.cm] = [Math.round(x.tm), Math.round(x.tm + x.dr)]); return m; }
function restFrame(p){
  const last = p.op - 1, m = p.m;
  if (p.kind === 'draw') return last;
  if (p.kind === 'loop' || p.kind === 'decide') return Math.round((m.loop[0] + m.loop[1]) / 2);
  if (p.kind === 'sparkle') return m.loop[0];
  return 0;
}
function whenReady(anim, fn){ if (anim.isLoaded) fn(); else anim.addEventListener('DOMLoaded', fn); }

function player(el, key, opts = {}){
  const data = recolor(key, opts.map);
  const anim = lottie.loadAnimation({container:el, renderer:'svg', loop:false, autoplay:false, animationData:data});
  const p = {el, key, anim, kind:KIND[key] || 'once', m:markers(key), op:Math.round(data.op - data.ip), on:false, atEnd:false, flip:false,
    auto:!!opts.auto && !reduce, visible:true, timer:null, offset:opts.offset || 0, queue:[]};
  whenReady(anim, () => anim.goToAndStop(restFrame(p), true));
  anim.addEventListener('complete', () => {
    if (p.queue.length) { anim.playSegments(p.queue.shift(), true); return; }
    if (p.kind === 'copy' && p.fwd) return;   // the way back is already on its timer
    p.atEnd = true;
    if (p.auto) p.timer = setTimeout(() => tick(p), hold());
  });
  players.push(p);
  return p;
}
function crossTo(p, frame, then){
  p.el.classList.add('out');
  setTimeout(() => { p.anim.goToAndStop(frame, true); p.atEnd = false; p.el.classList.remove('out'); if (then) then(); }, 190);
}
function run(p, segs){ p.queue = segs.slice(1); p.anim.playSegments(segs[0], true); }
function play(p){
  const last = p.op - 1, m = p.m;
  switch (p.kind) {
    case 'two': run(p, [p.on ? [last, 0] : [0, last]]); p.on = !p.on; return;
    case 'copy': clearTimeout(p.back); p.fwd = true; run(p, [[0, last]]); p.back = setTimeout(() => { p.fwd = false; run(p, [[last, 0]]); }, (last / 30) * 1000 + 900); return;
    case 'draw': crossTo(p, 0, () => run(p, [[0, last]])); return;
    case 'fade': crossTo(p, 0, () => setTimeout(() => run(p, [[0, last]]), 150)); return;
    case 'loop': crossTo(p, 0, () => run(p, [m.in, m.loop, m.loop, m.out])); return;
    case 'sparkle': crossTo(p, 0, () => run(p, [m.in, m.loop, m.loop])); return;
    case 'decide': p.flip = !p.flip; crossTo(p, 0, () => run(p, [m.in, m.loop, p.flip ? m.approve : m.reject])); return;
    default: run(p, [[0, last]]);
  }
}
function tick(p){
  if (!p.auto) return;
  if (paused || !p.visible) { p.timer = setTimeout(() => tick(p), 700); return; }
  play(p);
}
function start(p){ if (p.auto) p.timer = setTimeout(() => tick(p), p.offset); }
function takeOver(p){ p.auto = false; clearTimeout(p.timer); p.queue = []; }
function bind(target, p){
  target.addEventListener('click', () => { takeOver(p); play(p); });
  if (reduce && p.kind !== 'two') target.addEventListener('pointerenter', () => play(p));
}
function tile(key, i, cap, opts = {}){
  const b = document.createElement('button');
  b.className = 'tile'; b.type = 'button'; b.setAttribute('aria-label', 'Play ' + label(key));
  const a = document.createElement('span'); a.className = 'anim'; size(a, key, 56);
  b.appendChild(a);
  if (cap) { const c = document.createElement('span'); c.className = 'cap'; c.innerHTML = '<b>' + label(key) + '</b>' + (opts.noSize ? '' : '<span>' + SIZES[key] + ' KB</span>'); b.appendChild(c); }
  const p = player(a, key, {auto:true, map:opts.map, offset:300 + i * 260});
  bind(b, p);
  return {b, p};
}

// previews are lightly encoded so the files aren't one right-click away
function decode(txt){
  const key = 'zeltrium-motion', bin = atob(txt.trim()), out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i) ^ key.charCodeAt(i % key.length);
  return JSON.parse(new TextDecoder().decode(out));
}
Promise.all(Object.entries(PACKS).map(([id, pk]) => fetch(pk.file).then(r => r.text()).then(decode).then(d => {
  Object.assign(ANIMS, d.anims); Object.assign(SIZES, d.sizes);
  for (const k in pk.kind) pk.kind[k].split(' ').forEach(n => KIND[n] = k);
  pk.cats.flatMap(c => c[1]).forEach(n => { if (!KIND[n]) KIND[n] = id === 'ai' && ANIMS[n].markers && ANIMS[n].markers.length ? 'loop' : 'once'; });
}))).then(() => { window.ANIMS = ANIMS; if (window.lottie) init(); }).catch(() => {});

function init(){
  // packs: one grid, switched by the UI / AI tabs, with a category filter per pack
  const grid = document.getElementById('pack-grid'), cf = document.getElementById('cat-filter');
  const lead = document.getElementById('pack-lead'), meta = document.getElementById('pack-meta');
  let shown = [];
  function showPack(id){
    shown.forEach(t => { takeOver(t.p); t.p.anim.destroy(); players.splice(players.indexOf(t.p), 1); });
    grid.innerHTML = ''; cf.innerHTML = '';
    const pk = PACKS[id], order = pk.cats.flatMap(c => c[1]);
    lead.textContent = pk.lead;
    meta.innerHTML = pk.meta.map(([b, s]) => '<span><b>' + b + '</b> ' + s + '</span>').join('');
    shown = order.map((k, i) => { const t = tile(k, i % 6, true); t.b.dataset.key = k; grid.appendChild(t.b); io.observe(t.p.el); start(t.p); return t; });
    [['All', order]].concat(pk.cats).forEach(([name, keys], i) => {
      const c = document.createElement('button'); c.type = 'button'; c.className = 'chip'; c.setAttribute('aria-pressed', i === 0 ? 'true' : 'false');
      c.innerHTML = name + ' <span>' + keys.length + '</span>';
      c.addEventListener('click', () => {
        cf.querySelectorAll('.chip').forEach(x => x.setAttribute('aria-pressed', 'false')); c.setAttribute('aria-pressed', 'true');
        shown.forEach(t => { const on = keys.includes(t.b.dataset.key); t.b.hidden = !on; t.p.visible = on; });
      });
      cf.appendChild(c);
    });
  }
  const io = new IntersectionObserver(es => es.forEach(e => { const p = players.find(x => x.el === e.target); if (p) p.visible = e.isIntersecting; }));
  document.querySelectorAll('#pack-tabs button').forEach(b => b.addEventListener('click', () => {
    document.querySelectorAll('#pack-tabs button').forEach(x => x.setAttribute('aria-selected', String(x === b)));
    showPack(b.dataset.pack);
  }));
  showPack('ai');

  // free five
  const fr = document.getElementById('free-row');
  FREE.forEach((k, i) => { const t = tile(k, i, false); fr.appendChild(t.b); io.observe(t.p.el); start(t.p); });

  // price cards: still frames of each pack (the loops' recognisable frame, not the empty first one)
  const THUMBS = {ui:['like','download','success','delete','theme','attach'], ai:['ai_thinking','ai_searching','ai_sparkle','ai_typing','ai_approval','ai_voice_speaking']};
  THUMBS.both = THUMBS.ai.slice(0, 3).concat(THUMBS.ui.slice(0, 3));
  document.querySelectorAll('[data-thumbs]').forEach(box => THUMBS[box.dataset.thumbs].forEach(k => {
    const m = document.createElement('div'); m.className = 'mini';
    const a = document.createElement('span'); a.className = 'anim'; size(a, k, 64); m.appendChild(a); box.appendChild(m);
    const p = player(a, k);
    whenReady(p.anim, () => p.anim.goToAndStop(p.kind === 'two' ? p.op - 1 : (p.kind === 'once' || p.kind === 'fade' ? Math.round(p.op * .6) : restFrame(p)), true));
  }));

  // code
  const SNIPS = {
    React: '<span class="c">// lottie-react 3</span>\n<span class="k">import</span> { Lottie } <span class="k">from</span> "lottie-react";\n<span class="k">import</span> like <span class="k">from</span> "./zeltrium/json/dark/like.json";\n\n<span class="k">const</span> ref = useRef(<span class="k">null</span>);\n&lt;Lottie lottieRef={ref} src={like}\n  onClick={() =&gt; { ref.current.setDirection(on ? "reverse" : "forward");\n                   ref.current.play(); setOn(!on); }} /&gt;',
    'AI loop': '<span class="c">// lottie-web: in once, loop while busy, then out</span>\n<span class="k">const</span> a = lottie.loadAnimation({ container: el,\n  path: "/zeltrium/dark/ai_thinking.json", loop: <span class="k">true</span> });\na.playSegments([[0, 9], [9, 48]], <span class="k">true</span>);   <span class="c">// in, loop</span>\n<span class="c">// done: a.loop = false; a.playSegments([48, 58], true);</span>',
    Swift: '<span class="k">import</span> Lottie\n\n<span class="k">let</span> like = LottieAnimationView(name: "like")\nlike.play()',
    Android: '&lt;com.airbnb.lottie.LottieAnimationView\n    app:lottie_rawRes="@raw/like"\n    app:lottie_autoPlay="false" /&gt;',
    Flutter: '<span class="k">import</span> \'package:lottie/lottie.dart\';\n\nLottie.asset(\'assets/zeltrium/like.json\', repeat: false)',
    Framer: '<span class="c">// No code</span>\n1. Insert → Lottie\n2. Drop like.lottie into the file field\n3. Playback: On Click'
  };
  const tabs = document.getElementById('tabs'), pre = document.getElementById('code-pre');
  Object.keys(SNIPS).forEach((name, i) => {
    const t = document.createElement('button'); t.type = 'button'; t.setAttribute('role', 'tab'); t.textContent = name;
    t.setAttribute('aria-selected', i === 0 ? 'true' : 'false');
    t.addEventListener('click', () => { tabs.querySelectorAll('button').forEach(x => x.setAttribute('aria-selected', 'false')); t.setAttribute('aria-selected', 'true'); pre.innerHTML = SNIPS[name]; });
    tabs.appendChild(t);
  });
  pre.innerHTML = SNIPS.React;
  const copyP = player(document.getElementById('copy-anim'), 'copy');
  whenReady(copyP.anim, () => copyP.anim.goToAndStop(0, true));
  document.getElementById('copy-btn').addEventListener('click', () => {
    const lab = document.getElementById('copy-label');
    const done = () => { play(copyP); lab.textContent = 'Copied'; clearTimeout(copyP.lab); copyP.lab = setTimeout(() => { lab.textContent = 'Copy'; }, (copyP.op / 30) * 1000 + 900); };
    const fallback = () => { const r = document.createRange(); r.selectNodeContents(pre); const s = getSelection(); s.removeAllRanges(); s.addRange(r); lab.textContent = 'Selected'; };
    try { navigator.clipboard.writeText(pre.textContent).then(done, fallback); } catch (e) { fallback(); }
  });

  // recolor: one role map for both packs
  const SW = [
    ['Zeltrium', {}, '#FF4A1C'],
    ['Ocean',  {accent:'#2F7DFD'}, '#2F7DFD'],
    ['Mint',   {accent:'#2FBF71'}, '#2FBF71'],
    ['Violet', {accent:'#9364E4'}, '#9364E4'],
    ['Light',  Object.assign({}, LIGHT), '#F2F1ED', true]
  ];
  const RC = ['like','success','ai_sparkle','ai_searching'];
  const rcGrid = document.getElementById('rc-grid');
  let rcPlayers = [];
  function buildRC(map, light){
    rcPlayers.forEach(p => { takeOver(p); p.anim.destroy(); players.splice(players.indexOf(p), 1); });
    rcPlayers = []; rcGrid.innerHTML = ''; rcGrid.classList.toggle('on-light', !!light);
    RC.forEach((k, i) => { const t = tile(k, i, true, {map, noSize:true}); rcGrid.appendChild(t.b); io.observe(t.p.el); start(t.p); rcPlayers.push(t.p); });
  }
  const swWrap = document.getElementById('swatches');
  SW.forEach(([name, map, color, light], i) => {
    const s = document.createElement('button'); s.type = 'button'; s.className = 'sw'; s.setAttribute('aria-pressed', i === 0 ? 'true' : 'false');
    s.innerHTML = '<i style="background:' + color + '"></i>' + name;
    s.addEventListener('click', () => { swWrap.querySelectorAll('.sw').forEach(x => x.setAttribute('aria-pressed', 'false')); s.setAttribute('aria-pressed', 'true'); buildRC(map, light); });
    swWrap.appendChild(s);
  });
  buildRC({}, false);

  if (location.hash.length > 1) { const t = document.getElementById(location.hash.slice(1)); if (t) requestAnimationFrame(() => t.scrollIntoView()); }
}

// work clips: load and play only while on screen; with reduced motion they wait for a tap
(function(){
  const vids = document.querySelectorAll('.work-media video');
  if (!vids.length) return;
  const webm = document.createElement('video').canPlayType('video/webm; codecs="vp9"') !== '';
  const load = v => { if (!v.src) v.src = webm ? v.dataset.src.replace(/\.mp4$/, '.webm') : v.dataset.src; };
  // a "Play" mark on the poster while a clip is stopped; shown only with reduced motion, where clips wait for a tap
  vids.forEach(v => { const m = v.parentElement; m.classList.add('is-stopped');
    v.addEventListener('play', () => m.classList.remove('is-stopped')); v.addEventListener('pause', () => m.classList.add('is-stopped')); });
  vids.forEach(v => v.parentElement.addEventListener('click', () => { load(v); if (v.paused) { v.dataset.user = '1'; v.play().catch(() => {}); } else { v.dataset.user = '0'; v.pause(); } }));
  if (reduce || !('IntersectionObserver' in window)) return;
  const io = new IntersectionObserver(es => es.forEach(e => {
    const v = e.target;
    if (e.isIntersecting) { if (v.dataset.user !== '0' && !paused) { load(v); v.play().catch(() => {}); } }
    else v.pause();
  }), {threshold:.35});
  vids.forEach(v => io.observe(v));
})();
