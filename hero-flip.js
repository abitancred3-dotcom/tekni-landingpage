(function () {
  // run once per page, even if the page runtime evaluates this script twice
  if (window.__hrFlipDoc === document) return;
  window.__hrFlipDoc = document;

  // "Your Journey Matters": hovering the last two words flips them through each phrase
  const SEQ = [['Journey', 'Matters'], ['Initial', 'Sketches'], ['Sleepless', 'Nights'], ['Unfinished', 'Ideas'], ['Creative', 'Experiments']];
  const HOLD = 620;   // time each phrase stays up: quick, but long enough to read
  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let i = 0, timer = 0, hovering = false;

  function show(n) {
    const a = document.getElementById('hr-f1'), b = document.getElementById('hr-f2');
    if (!a || !b) return;
    i = n;
    lockFirst(a);
    [a, b].forEach(function (el, k) {
      const box = el.parentElement;
      if (k === 0) {
        // line 1: "Your" stays put; the box keeps the width of "Journey" and longer words run on to the right
        el.textContent = SEQ[n][k];
        if (!reduce && el.animate) el.animate([
          { opacity: 0, transform: 'translate3d(0,0.32em,0) rotateX(-75deg)' },
          { opacity: 1, transform: 'none' }
        ], { duration: 300, easing: 'cubic-bezier(0.16,1,0.3,1)', fill: 'backwards' });
        return;
      }
      const w0 = box.getBoundingClientRect().width;
      el.textContent = SEQ[n][k];
      box.style.width = '';
      const w1 = box.getBoundingClientRect().width;
      if (reduce || !el.animate) return;
      box.animate([{ width: w0 + 'px' }, { width: w1 + 'px' }], { duration: 300, easing: 'cubic-bezier(0.3,1.2,0.45,1)' });
      el.animate([
        { opacity: 0, transform: 'translate3d(0,0.32em,0) rotateX(-75deg)' },
        { opacity: 1, transform: 'none' }
      ], { duration: 300, delay: k * 45, easing: 'cubic-bezier(0.16,1,0.3,1)', fill: 'backwards' });
    });
  }
  // fix the first word's box at the width of "Journey" (in em, so it scales with the heading)
  function lockFirst(a) {
    const box = a.parentElement;
    if (box.dataset.locked) return;
    const fs = parseFloat(getComputedStyle(box).fontSize) || 1;
    box.style.width = (box.getBoundingClientRect().width / fs).toFixed(4) + 'em';
    box.style.textAlign = 'left';
    box.style.whiteSpace = 'nowrap';
    box.dataset.locked = '1';
  }
  function tick() {
    show((i + 1) % SEQ.length);
    timer = setTimeout(tick, HOLD);
  }
  function start() {
    if (hovering) return;
    hovering = true;
    clearTimeout(timer);
    tick();
  }
  function stop() {
    if (!hovering) return;
    hovering = false;
    clearTimeout(timer);
    if (i !== 0) show(0);
  }
  const inFlip = t => t && t.closest && t.closest('#hr-h .hr-f');
  document.addEventListener('pointerover', function (e) {
    if (e.pointerType === 'touch') return;
    if (inFlip(e.target)) start();
  });
  document.addEventListener('pointerout', function (e) {
    if (e.pointerType === 'touch') return;
    if (inFlip(e.target) && !inFlip(e.relatedTarget)) stop();
  });
  // touch screens have no hover: a tap on the words plays them through once
  document.addEventListener('click', function (e) {
    if (!inFlip(e.target) || hovering) return;
    if (!(window.matchMedia && window.matchMedia('(hover: none)').matches)) return;
    clearTimeout(timer);
    let n = 0;
    (function run() {
      n++;
      show(n % SEQ.length);
      if (n < SEQ.length) timer = setTimeout(run, HOLD);
    })();
  });
})();
