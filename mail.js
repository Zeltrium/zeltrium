/* Zeltrium — email buttons. A mailto link does nothing when no mail app is set up,
   so after a click on a [data-mail] button the address is shown with a Copy button.
   Nothing is sent from the page and nothing is stored in the browser. */
(function(){
  const ADDR = 'hello@zeltrium.com';
  document.querySelectorAll('[data-mail]').forEach(btn => btn.addEventListener('click', () => {
    const box = btn.closest('.cta, .about-copy, .contact-card');
    const note = box && box.querySelector('.mail-fallback');
    if (note) setTimeout(() => { note.hidden = false; }, 800);
  }));
  document.querySelectorAll('.copy-mail').forEach(b => b.addEventListener('click', () => {
    const done = () => { b.textContent = 'Copied'; setTimeout(() => { b.textContent = 'Copy'; }, 1600); };
    const select = () => { const m = b.parentElement.querySelector('.mail'); if (!m) return; const r = document.createRange(); r.selectNodeContents(m); const s = getSelection(); s.removeAllRanges(); s.addRange(r); b.textContent = 'Selected'; };
    try { navigator.clipboard.writeText(ADDR).then(done, select); } catch (e) { select(); }
  }));
})();
