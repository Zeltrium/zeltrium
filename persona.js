/* Zeltrium — live AI persona. One Rive file in four states; the ring follows the voice level.
   File (names are a contract, they stay as they are):
     ai_persona.riv  artboard ai_persona, state machine persona, view model AiPersona,
                     enum stage = idle | listening | thinking | speaking, number level 0–100 (not 0–1 as in ai_voice)
   By default the block plays a short conversation by itself. "Talk to it" turns the microphone on, only on click:
   the page reads the loudness in this browser and nothing is sent or recorded. Without access the demo keeps going.
   Runtime: @rive-app/canvas (MIT), the same copy the hero chat uses. */
(function(){
  const card = document.getElementById('live-card');
  if (!card) return;
  const wrap = card.querySelector('.live-stage'), cv = document.getElementById('live-cv');
  const micBtn = document.getElementById('live-mic'), motionBtn = document.getElementById('live-motion'), note = document.getElementById('live-note');
  const outStage = document.getElementById('live-stage'), outLevel = document.getElementById('live-level');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const NOTE = note.textContent;

  // smoothing, rise / fall in ms (README, ai_persona)
  const TAU = {listening: [40, 250], speaking: [180, 450], thinking: [40, 250], idle: [40, 250]};
  const SILENCE_MS = 1100;

  let r = null, vmStage = null, vmLevel = null, onScreen = false, paused = reduce, globalPaused = false;
  let stage = 'idle', level = 0, target = 0, raf = 0, last = 0, shown = '';

  // ---------- speech-like loudness: syllables, short gaps between words, longer between phrases, never a hard zero
  let seg = [], segLeft = 0;
  const rnd = (a, b) => a + Math.random() * (b - a);
  function phrase(kind){
    const hi = kind === 'speaking' ? [38, 72] : [42, 86], out = [];
    const words = Math.round(rnd(3, 6));
    for (let w = 0; w < words; w++){
      const syl = Math.round(rnd(1, 3));
      for (let s = 0; s < syl; s++) out.push([rnd(110, 200), rnd(hi[0], hi[1])], [rnd(40, 80), rnd(24, 34)]);
      out.push([rnd(70, 140), rnd(14, 22)]);
    }
    out.push([rnd(260, 420), rnd(10, 16)]);
    return out;
  }
  function speech(kind, dt){
    segLeft -= dt;
    while (segLeft <= 0){ if (!seg.length) seg = phrase(kind); const [d, v] = seg.shift(); segLeft += d; target = v; }
    return target;
  }

  // ---------- the demo conversation
  const SCRIPT = [['idle', 1400], ['listening', 3600], ['thinking', 1800], ['speaking', 4400]];
  let step = 0, stepLeft = SCRIPT[0][1];
  function demo(dt){
    stepLeft -= dt;
    if (stepLeft <= 0){ step = (step + 1) % SCRIPT.length; stepLeft = SCRIPT[step][1]; seg = []; segLeft = 0; setStage(SCRIPT[step][0]); }
    return stage === 'listening' || stage === 'speaking' ? speech(stage, dt) : 0;
  }

  // ---------- microphone
  let mic = null; // {stream, ctx, an, buf, heard, quiet, phase, left}
  async function micOn(){
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return noMic();
    // the audio context is made inside the click itself: iOS Safari starts it only from a user gesture
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    try {
      const stream = await navigator.mediaDevices.getUserMedia({audio: {echoCancellation: false, noiseSuppression: false, autoGainControl: false}});
      const an = ctx.createAnalyser(); an.fftSize = 1024;
      ctx.createMediaStreamSource(stream).connect(an);
      if (ctx.state === 'suspended') await ctx.resume();
      mic = {stream, ctx, an, buf: new Float32Array(an.fftSize), heard: false, quiet: 0, phase: 'listening', left: 0};
      micBtn.setAttribute('aria-pressed', 'true'); micBtn.textContent = 'Mic on · stop';
      note.textContent = 'Listening in this browser. Talk, then pause: it thinks and answers. Nothing is sent or recorded.';
      seg = []; segLeft = 0; setStage('listening');
      if (paused) setPaused(false); else loop();
    } catch (e) { ctx.close().catch(() => {}); noMic(); }
  }
  function noMic(){ note.textContent = 'No microphone access, so it keeps showing the demo.'; }
  function micOff(msg){
    if (!mic) return;
    mic.stream.getTracks().forEach(t => t.stop()); mic.ctx.close().catch(() => {}); mic = null;
    micBtn.setAttribute('aria-pressed', 'false'); micBtn.textContent = 'Talk to it'; note.textContent = msg || NOTE;
    step = 0; stepLeft = SCRIPT[0][1]; setStage('idle');
  }
  function micLevel(){
    mic.an.getFloatTimeDomainData(mic.buf);
    let s = 0; for (let i = 0; i < mic.buf.length; i++) s += mic.buf[i] * mic.buf[i];
    const db = 20 * Math.log10(Math.sqrt(s / mic.buf.length) + 1e-9);
    return Math.max(0, Math.min(100, (db + 58) / 48 * 100)); // -58 dB → 0, -10 dB → 100
  }
  function talk(dt){
    if (mic.phase === 'listening'){
      const v = micLevel();
      if (v > 22) { mic.heard = true; mic.quiet = 0; } else if (v < 14) mic.quiet += dt;
      if (mic.heard && mic.quiet >= SILENCE_MS){ mic.phase = 'thinking'; mic.left = 1400; setStage('thinking'); }
      return v;
    }
    mic.left -= dt;
    if (mic.phase === 'thinking' && mic.left <= 0){ mic.phase = 'speaking'; mic.left = rnd(2600, 3600); seg = []; segLeft = 0; setStage('speaking'); }
    else if (mic.phase === 'speaking' && mic.left <= 0){ mic.phase = 'listening'; mic.heard = false; mic.quiet = 0; setStage('listening'); }
    return mic.phase === 'speaking' ? speech('speaking', dt) : 0;
  }

  // ---------- frame loop: target → smoothed level → Rive
  function setStage(s){ stage = s; if (vmStage) vmStage.value = s; cv.setAttribute('aria-label', 'AI persona, ' + s); }
  function frame(t){
    raf = 0;
    const dt = Math.min(64, last ? t - last : 16); last = t;
    const want = mic ? talk(dt) : demo(dt);
    const [up, down] = TAU[stage] || TAU.idle;
    level += (want - level) * (1 - Math.exp(-dt / (want > level ? up : down)));
    if (vmLevel) vmLevel.value = level;
    const txt = stage + '|' + Math.round(level);
    if (txt !== shown){ shown = txt; outStage.textContent = stage; outLevel.textContent = Math.round(level); }
    loop();
  }
  function running(){ return onScreen && !paused && !globalPaused; }
  function loop(){
    if (running()) { if (!raf) raf = requestAnimationFrame(frame); if (r) r.play(); }
    else { if (raf) cancelAnimationFrame(raf); raf = 0; last = 0; if (r) r.pause(); }
  }

  // ---------- Rive: loads when the block comes near the screen, shares the runtime with the hero chat
  let asked = false;
  function needRive(cb){
    if (window.rive) return cb();
    let sc = document.querySelector('script[src="assets/rive/rive.js"]');
    if (!sc){ sc = document.createElement('script'); sc.src = 'assets/rive/rive.js'; document.body.appendChild(sc); }
    sc.addEventListener('load', cb, {once: true});
  }
  function load(){
    if (asked) return; asked = true;
    needRive(() => {
      rive.RuntimeLoader.setWasmUrl('assets/rive/rive.wasm');
      r = new rive.Rive({
        src: 'assets/rive/ai_persona.riv', canvas: cv, artboard: 'ai_persona', stateMachine: 'persona', autoBind: true, autoplay: true,
        layout: new rive.Layout({fit: rive.Fit.Contain}),
        onLoad: () => {
          r.resizeDrawingSurfaceToCanvas();
          try { vmStage = r.viewModelInstance.enum('stage'); vmLevel = r.viewModelInstance.number('level'); vmStage.value = stage; vmLevel.value = level; } catch (e) {}
          wrap.classList.add('is-live');
          if (!running()) setTimeout(() => { if (!running() && r) r.pause(); }, 400); // draw the idle frame, then hold it
          loop();
        }
      });
    });
  }

  // ---------- controls and visibility
  function setPaused(p){
    paused = p; motionBtn.setAttribute('aria-pressed', String(p)); motionBtn.textContent = p ? 'Play motion' : 'Pause motion';
    if (p) micOff();
    loop();
  }
  if (reduce) { motionBtn.textContent = 'Play motion'; motionBtn.setAttribute('aria-pressed', 'true'); }
  motionBtn.addEventListener('click', () => setPaused(!paused));
  micBtn.addEventListener('click', () => { load(); mic ? micOff() : micOn(); });
  document.addEventListener('zeltrium:motion', e => { globalPaused = e.detail.paused; if (globalPaused) micOff(); loop(); });

  if ('IntersectionObserver' in window){
    new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) load(); }), {rootMargin: '300px'}).observe(card);
    new IntersectionObserver(es => es.forEach(e => {
      onScreen = e.isIntersecting;
      if (!onScreen) micOff();
      loop();
    })).observe(card);
  } else { onScreen = true; load(); loop(); }
  document.addEventListener('visibilitychange', () => { if (document.hidden) micOff(); });
  addEventListener('pagehide', () => micOff());
})();
