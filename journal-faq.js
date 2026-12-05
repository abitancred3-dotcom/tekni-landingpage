(function () {
  // run once per page, even if the page runtime evaluates this script twice
  if (window.__jrFaqDoc === document) return;
  window.__jrFaqDoc = document;

  // FAQ: open/close a question; the plus turns into a highlighted minus when open
  document.addEventListener('click', function (e) {
    const q = e.target.closest && e.target.closest('.fq-q');
    if (q) {
      const item = q.parentElement;
      const open = !item.classList.contains('open');
      item.classList.toggle('open', open);
      q.setAttribute('aria-expanded', open ? 'true' : 'false');
      return;
    }
    // Journal: arrows move the strip by one card
    const arr = e.target.closest && e.target.closest('.jr-arr');
    if (arr) {
      const track = document.getElementById('jr-track');
      const card = track && track.querySelector('.jr-card');
      if (!card) return;
      const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
      track.scrollBy({ left: (card.offsetWidth + gap) * Number(arr.dataset.dir || 1), behavior: 'smooth' });
    }
  });

  // dim an arrow when the strip can't move further that way
  function sync() {
    const track = document.getElementById('jr-track');
    if (!track) return;
    const max = track.scrollWidth - track.clientWidth - 2;
    document.querySelectorAll('.jr-arr').forEach(function (b) {
      b.disabled = Number(b.dataset.dir) < 0 ? track.scrollLeft <= 2 : track.scrollLeft >= max;
    });
  }
  document.addEventListener('scroll', sync, true);
  window.addEventListener('resize', sync);
  (function wait() { if (document.getElementById('jr-track')) sync(); else requestAnimationFrame(wait); })();
})();
