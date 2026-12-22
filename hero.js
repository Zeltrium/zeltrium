/* Zeltrium — hero chat. A small AI chat: pick or type a prompt, and the Rive status shows what the AI is doing
   (dot → thinking → searching → typing → dot) while the answer is written. The send button is the Rive send ↔ stop.
   Files (names are a contract, they stay as they are):
     ai_status.riv    artboard ai_status, state machine status, view model AiStatus, enum stage = idle | thinking | searching | typing
     ai_send_stop.riv artboard ai_send_stop, state machine send_stop, view model SendStop, boolean isGenerating
   Runtime: @rive-app/canvas (MIT), served from this site. Nothing is sent anywhere: the answers are written into this file. */
(function(){
  const log = document.getElementById('chat-log'), form = document.getElementById('chat-form'), input = document.getElementById('chat-in');
  const sendBtn = document.getElementById('send'), sendCv = document.getElementById('send-cv');
  const promptsBox = document.getElementById('prompts');
  if (!log) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const PROMPTS = [
    {q:'Which states does an AI chat need?', search:false,
     a:'Five at minimum: thinking, searching, typing, a stop button and an error. The AI pack covers the rest of an AI product too: voice, agents, approvals.'},
    {q:'Find a loader for my AI app', search:true,
     a:'Found two in the AI pack: thinking and waiting. Each has in, loop and out markers, so the switch to the answer never jumps.'},
    {q:'Why not just a spinner?', search:false,
     a:'A spinner says wait. A state says what is happening: thinking, searching, writing. A long answer then reads as progress, not a freeze.'}
  ];
  const TYPING_MS = 56 / 30 * 1000;   // one loop of ai_status typing
  const FALLBACK = 'This is a demo, so I only show the states. For a real answer about your product, write to hello@zeltrium.com.';


  // status: one Rive canvas that moves into the newest answer
  const statusCv = document.createElement('canvas'); statusCv.width = 96; statusCv.height = 96;
  statusCv.setAttribute('role', 'img'); statusCv.setAttribute('aria-label', 'AI status');
  let stage = null, gen = null, ready = null, status = null, sendR = null, current = 'idle', busy = false, abort = null, motionPaused = false, onScreen = true, touched = false;

  // Every stage change in ai_status fires state changes in order: out of the old stage, in of the new one, then its loop
  // (from idle there is no out). waitSC(n) resolves after n of them, or after a fallback time if the canvas is off screen.
  let scWaiters = [];
  function onSC(){ scWaiters = scWaiters.filter(w => { w.n--; if (w.n <= 0) { w.done(); return false; } return true; }); }
  function waitSC(n, fallback){
    return new Promise(res => { const w = {n, done: () => { clearTimeout(t); res(); }}; const t = setTimeout(() => { scWaiters = scWaiters.filter(x => x !== w); res(); }, fallback); scWaiters.push(w); });
  }
  function setStage(s){ current = s; if (stage) stage.value = s; }
  function setGen(on){ busy = on; if (gen) gen.value = on; sendBtn.setAttribute('aria-label', on ? 'Stop' : 'Send'); refreshSend(); }
  // isReady: text in the field, or an answer running (so Stop stays in the accent). The file draws the muted state itself.
  function refreshSend(){ const ok = busy || !!input.value.trim(); sendBtn.disabled = !ok; if (ready) ready.value = ok; }
  let stopped = false;
  const wait = ms => new Promise((res, rej) => { if (stopped) return rej('stop'); const t = setTimeout(res, ms); abort = () => { clearTimeout(t); stopped = true; rej('stop'); }; });

  function aiRow(text, live){
    const row = document.createElement('div'); row.className = 'msg ai';
    const slot = document.createElement('div'); slot.className = 'slot';
    const body = document.createElement('div'); body.className = 'body';
    const lab = document.createElement('div'); lab.className = 'label';
    const txt = document.createElement('div'); txt.className = 'txt'; txt.textContent = text || '';
    body.append(lab, txt); row.append(slot, body); log.appendChild(row);
    if (live) { slot.appendChild(statusCv); slot.classList.add('on'); if (status) status.resizeDrawingSurfaceToCanvas(); }
    log.scrollTop = log.scrollHeight;
    return {slot, lab, txt};
  }
  function userRow(text){
    const m = document.createElement('div'); m.className = 'msg user'; m.textContent = text; log.appendChild(m);
    log.scrollTop = log.scrollHeight;
  }
  const say = (lab, t) => { lab.textContent = t; lab.classList.toggle('on', !!t); };

  async function ask(p){
    if (busy) return;
    loadRive();
    touched = true; stopped = false;
    userRow(p.q); input.value = ''; setGen(true);
    const {slot, lab, txt} = aiRow('', true);
    try {
      setStage('thinking'); say(lab, 'Thinking…');
      await wait(2200);
      if (p.search) { setStage('searching'); await waitSC(2, 1800); if (stopped) throw 'stop'; say(lab, 'Searching the packs…'); await wait(2300); }
      setStage('typing'); await waitSC(2, 1800); if (stopped) throw 'stop';
      say(lab, 'Typing…');
      await waitSC(1, 600);                       // typing loop has started
      // The whole answer is laid out at once, every word hidden. Words switch on one by one in a single frame each,
      // evenly over one typing loop (56 frames at 30 fps), like a word-based opacity animator in After Effects.
      const words = p.a.split(' ');
      txt.innerHTML = words.map(w => '<span class="w">' + w.replace(/&/g, '&amp;').replace(/</g, '&lt;') + '</span>').join(' ');
      log.scrollTop = log.scrollHeight;
      const spans = txt.querySelectorAll('.w'), step = TYPING_MS / spans.length;
      for (let i = 0; i < spans.length; i++) { spans[i].classList.add('on'); await wait(step); }
    } catch (e) { txt.querySelectorAll('.w:not(.on)').forEach(w => w.remove()); txt.classList.add('cut'); }
    abort = null; say(lab, ''); setGen(false);
    setStage('idle');
    await waitSC(current === 'idle' ? 2 : 1, 2000);
    slot.classList.remove('on');       // idle shows nothing: the status leaves once it is back to the dot
  }

  PROMPTS.forEach(p => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'chip'; b.textContent = p.q;
    b.addEventListener('click', () => { b.blur(); ask(p); });
    promptsBox.appendChild(b);
  });
  input.addEventListener('input', refreshSend);
  form.addEventListener('submit', e => {
    e.preventDefault();
    if (busy) { stopped = true; if (abort) abort(); return; }
    const q = input.value.trim(); if (!q) return;
    ask({q, search:/find|search|look|where|which/i.test(q), a:FALLBACK});
  });

  aiRow('Hi. Ask me anything about motion in your product and watch the status: it shows what I am doing.', false);
  refreshSend();

  // The Rive runtime (~3 MB with its wasm) loads after the page: a second after load, or at once on the first
  // touch of the chat. Until then the send button is a plain SVG in the same muted pose, and the chat still works.
  let riveAsked = false;
  function loadRive(){
    if (riveAsked) return; riveAsked = true;
    const sc = document.createElement('script'); sc.src = 'assets/rive/rive.js'; sc.onload = startRive; document.body.appendChild(sc);
  }
  function startRive(){
    rive.RuntimeLoader.setWasmUrl('assets/rive/rive.wasm');
    rive.Rive.suppressDeprecationWarnings = ['state-change-events'];
  status = new rive.Rive({
      src: 'assets/rive/ai_status.riv', canvas: statusCv, artboard: 'ai_status', stateMachine: 'status', autoBind: true, autoplay: true,
      layout: new rive.Layout({fit: rive.Fit.Contain}),
      onStateChange: onSC,
      onLoad: () => {
        status.resizeDrawingSurfaceToCanvas();
        try { stage = status.viewModelInstance.enum('stage'); stage.value = current; } catch (e) {}
      }
    });
    sendR = new rive.Rive({
      src: 'assets/rive/ai_send_stop.riv', canvas: sendCv, artboard: 'ai_send_stop', stateMachine: 'send_stop', autoBind: true, autoplay: true,
      layout: new rive.Layout({fit: rive.Fit.Contain}),
      onLoad: () => { sendR.resizeDrawingSurfaceToCanvas(); sendBtn.classList.add('is-live'); render(); try { gen = sendR.viewModelInstance.boolean('isGenerating'); gen.value = busy; ready = sendR.viewModelInstance.boolean('isReady'); refreshSend(); } catch (e) {} }
    });

  }
  addEventListener('load', () => setTimeout(loadRive, 1000));
  ['pointerdown', 'focusin', 'keydown'].forEach(t => document.getElementById('chat').addEventListener(t, loadRive, {once:true}));

  function render(){ const on = onScreen && !motionPaused; [status, sendR].forEach(r => r && (on ? r.play() : r.pause())); }
  document.addEventListener('zeltrium:motion', e => { motionPaused = e.detail.paused; render(); });
  if ('IntersectionObserver' in window) new IntersectionObserver(es => es.forEach(e => { onScreen = e.isIntersecting; render(); })).observe(document.getElementById('chat'));

  // the chat shows itself once, unless the visitor is first or prefers reduced motion
  if (!reduce) setTimeout(() => { if (!touched && onScreen && !motionPaused) ask(PROMPTS[1]); }, 2200);
})();
