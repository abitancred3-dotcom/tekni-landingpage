(function () {
  // run once per page, even if the page runtime evaluates this script twice
  if (window.__hrScrollDoc === document) return;
  window.__hrScrollDoc = document;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const seg = (p, a, b) => clamp((p - a) / (b - a), 0, 1);
  const easeIn = t => t * t * t;
  const easeOut = t => 1 - Math.pow(1 - t, 3);
  const easeIO = t => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  let last = '';

  function frame() {
    requestAnimationFrame(frame);
    const sec = document.getElementById('stage');
    if (!sec) return;
    const r = sec.getBoundingClientRect(), vh = window.innerHeight;
    if (r.bottom < -vh || r.top > vh) return;
    // the timeline runs over the first 1.1 screens of scroll; after that the white section
    // (which overlaps the last full screen of this one) rises over the still-pinned feed
    const p = clamp(-r.top / (vh * 1.1), 0, 1);
    const key = p.toFixed(4) + '|' + r.top.toFixed(1) + '|' + vh + '|' + window.innerWidth;
    if (key === last) return;
    last = key;

    // 1. zoom into the headline; the line above and the buttons drop away first
    const zoom = sec.querySelector('.hr-zoom'), kw = sec.querySelector('.hr-kw'), bw = sec.querySelector('.hr-bw');
    const z = easeIn(seg(p, 0, 0.22));
    if (zoom) {
      zoom.style.transform = 'scale(' + (1 + 8 * z).toFixed(4) + ')';
      zoom.style.opacity = (1 - seg(p, 0.11, 0.2)).toFixed(3);
      zoom.style.filter = 'blur(' + (seg(p, 0.12, 0.22) * 10).toFixed(2) + 'px)';
      zoom.parentElement.style.visibility = p > 0.23 ? 'hidden' : '';
    }
    const side = 1 - seg(p, 0.01, 0.09);
    if (kw) kw.style.opacity = side.toFixed(3);
    if (bw) { bw.style.opacity = side.toFixed(3); bw.style.pointerEvents = side < 0.5 ? 'none' : ''; }

    // 2. the feed of images settles in behind, then scrolls up like a feed
    const feed = sec.querySelector('.hr-feed'), cols = sec.querySelector('.hr-cols');
    if (feed && cols) {
      const f = easeOut(seg(p, 0.08, 0.26));
      feed.style.opacity = f.toFixed(3);
      const col = cols.firstElementChild;
      if (col) cols.style.setProperty('--hr-cw', col.offsetWidth + 'px');
      // only a short drift: a taste of a feed, not a browse through it
      const travel = Math.min(Math.max(0, cols.offsetHeight - vh * 1.05), vh * 0.22);
      const y = vh * 0.18 * (1 - f) - travel * easeIO(seg(p, 0.14, 1));
      const sc = 1.22 - 0.22 * easeOut(seg(p, 0.06, 0.3));
      cols.style.transform = 'translate3d(-50%,' + y.toFixed(1) + 'px,0) scale(' + sc.toFixed(4) + ')';
    }

    // 3. text rises in over the images, a line at a time
    const shade = sec.querySelector('.hr-shade');
    const sh = easeOut(seg(p, 0.22, 0.32));
    if (shade) shade.style.opacity = sh.toFixed(3);
    // the grid is blurred from the moment it appears, so the text always sits clearly on top
    const bl = easeOut(seg(p, 0.08, 0.2));
    if (feed) feed.style.filter = bl > 0.001 ? 'blur(' + (bl * 4.5).toFixed(2) + 'px)' : '';
    // as the white section rises, the text sinks away and fades out completely before it is reached
    const meet = document.getElementById('meet');
    const mt = meet ? meet.getBoundingClientRect().top : vh;
    const away = clamp((vh * 0.92 - mt) / (vh * 0.4), 0, 1);
    const ol = sec.querySelector('.hr-over');
    if (ol) {
      ol.style.opacity = (1 - away).toFixed(3);
      ol.style.transform = 'translateY(' + (away * vh * 0.12).toFixed(1) + 'px)';
      ol.style.visibility = away >= 1 ? 'hidden' : '';
    }
    sec.querySelectorAll('.hr-ol > span').forEach((ln, i) => {
      const k = easeOut(seg(p, 0.24 + i * 0.028, 0.31 + i * 0.028));
      ln.style.opacity = k.toFixed(3);
      ln.style.transform = 'translateY(' + ((1 - k) * 34).toFixed(1) + 'px)';
      ln.style.filter = 'blur(' + ((1 - k) * 8).toFixed(2) + 'px)';
    });
  }
  requestAnimationFrame(frame);
})();
