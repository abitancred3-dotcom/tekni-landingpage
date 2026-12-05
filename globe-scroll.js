(function () {
  // run once per page, even if the page runtime evaluates this script twice
  if (window.__globeDoc === document) return;
  window.__globeDoc = document;

  // land mask: equirectangular, 1 = land, packed as hex per row (from Natural Earth 110m via world-atlas)
  const LAND = {"W":120,"H":60,"rows":["000000000000000000000000000000","000000000000000000000000000000","00000001fe0ff80000000000000000","0000000fe3fffc00d0000018000000","0000192fc7fff80000002003800000","000018bec07ff800000201fff41000","03c003cbf83fe0000c0037ffffff80","7fffffffffffffff80300800000000","03ffffffbc1c0600effffffffffffe","07fffff8300c0003dfffffffffff5c","0083fff83a000022cfffffffffe040","0000fffe3f0000209fffffffff80c0","00007fffbf80005ffffffffffff080","00001ffffc00001ffffffffffff000","00001ffffc00001ffd7bffffffd000","00001ffff800005df877ffffff9000","00001fffe000007073fbfffff60000","00001fffe000007097fbfffffa2000","00000fffc000003e00fffffff0c000","000007ff8000007f98fffffff90000","000001f0800000fffef7fffff80000","000000f0000001fffff8fffff00000","00000060400001ffff7f1fdfc00000","00000072080001ffff3e0f1e800000","0000001e000003ffffbc0e1f080000","00000003000003fffff00607000000","000000011d0001fffff80601000000","000000003f0000fffff80000040000","000000003fe00043fff00008300000","000000003fe00001ffe00006e00000","000000007ff80001ffc00002688000","000000007ffe0000ff800002007000","000000007fff0000ff800000c03800","000000003fff0000ff800000000000","000000001ffe0000ffc80000019000","ffffffffffffffffffffffffffffff","0000000007fe0000ff1000000ff800","0000000007fc00007f3000003ffc00","000000000ff000007e0000003ffe00","000000000ff000007e0000003ffe00","000000000fe000003c0000001ffe00","000000000fc0000020000000103c00","000000001f80000000000000001c02","000000001e00000000000000000002","000000000c00000000000000000004","000000001c00000000000000000008","000000001800000000000000000000","000000001800000000000000000000","000000000000000000000000000000","000000000000000000000000000000","000000000000000000000000000000","000000000100000000000000000000","0000000004000000000f01fffff800","000000000e000002efffefffffffc0","0000102f4f0001fffffffffffffff0","001ffffff8001fffffffffffffffe0","023fffffc01c3fffffffffffffffc0","007fffffff3fffffffffffffffffe0","002000000000000000000000000000","000000000000000000000000000000"]};
  const bits = LAND.rows.map(h => h.split('').map(c => parseInt(c, 16).toString(2).padStart(4, '0')).join(''));
  const isLand = (lat, lon) => {
    if (lat < -56) return lat < -66;   // Antarctica: the coarse mask smears it into a stripe, so draw it as a plain cap
    const i = Math.floor(((lon + 180) / 360) * LAND.W) % LAND.W, j = Math.min(LAND.H - 1, Math.max(0, Math.floor(((90 - lat) / 180) * LAND.H)));
    return bits[j][(i + LAND.W) % LAND.W] === '1';
  };
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const easeOut = t => 1 - Math.pow(1 - t, 3);
  const N = 46;                       // squares across the globe
  const TILT = 18 * Math.PI / 180;    // axis tilt toward the viewer
  // a fixed random offset per square, for the scattered start
  const seed = [];
  let rnd = 7;
  const rand = () => (rnd = (rnd * 16807) % 2147483647) / 2147483647;
  for (let k = 0; k < N * N; k++) { const a = rand() * Math.PI * 2, d = 0.35 + rand() * 1.1; seed.push([Math.cos(a) * d, Math.sin(a) * d, rand()]); }

  let last = '';
  function draw(cv, spin, gather) {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const W = cv.clientWidth;
    if (!W) return;
    const px = Math.round(W * dpr);
    if (cv.width !== px) { cv.width = px; cv.height = px; }
    const ctx = cv.getContext('2d');
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, px, px);
    ctx.fillStyle = '#0b0b0b';
    const R = px * 0.46, cx = px / 2, cy = px / 2, cell = (2 * R) / N;
    const cosT = Math.cos(TILT), sinT = Math.sin(TILT), cosS = Math.cos(spin), sinS = Math.sin(spin);
    for (let j = 0; j < N; j++) {
      for (let i = 0; i < N; i++) {
        const x = ((i + 0.5) / N) * 2 - 1, y = ((j + 0.5) / N) * 2 - 1;
        const r2 = x * x + y * y;
        if (r2 > 1) continue;
        const sd = seed[j * N + i];
        if (r2 > 0.9 && sd[2] < (r2 - 0.9) * 6) continue;     // ragged edge
        const z = Math.sqrt(1 - r2);
        // undo the tilt (about x), then the spin (about y), to find the point on the globe
        const y1 = y * cosT - z * sinT, z1 = y * sinT + z * cosT;
        const x2 = x * cosS + z1 * sinS, z2 = -x * sinS + z1 * cosS;
        const lat = -Math.asin(clamp(y1, -1, 1)) * 180 / Math.PI;
        const lon = Math.atan2(x2, z2) * 180 / Math.PI;
        if (isLand(lat, lon)) continue;                          // land shows as gaps
        const k = clamp((gather - sd[2] * 0.35) / 0.65, 0, 1), e = easeOut(k);
        if (e <= 0.001) continue;
        const sz = cell * (0.5 + 0.36 * z) * (0.4 + 0.6 * e);
        const gx = cx + x * R + sd[0] * R * (1 - e), gy = cy + y * R + sd[1] * R * (1 - e);
        const rr = sz * 0.24;
        ctx.beginPath();
        if (ctx.roundRect) ctx.roundRect(gx - sz / 2, gy - sz / 2, sz, sz, rr); else ctx.rect(gx - sz / 2, gy - sz / 2, sz, sz);
        ctx.fill();
      }
    }
  }
  function frame() {
    requestAnimationFrame(frame);
    const sec = document.getElementById('meet'), cv = document.getElementById('mt-globe');
    if (!sec || !cv) return;
    const r = sec.getBoundingClientRect(), vh = window.innerHeight;
    if (r.bottom < 0 || r.top > vh) return;
    // squares gather into the globe as the panel rises, then it turns as you scroll through
    const gather = clamp((vh - r.top) / (vh * 0.85), 0, 1);
    const p = clamp(-r.top / Math.max(1, sec.offsetHeight - vh), 0, 1);
    const spin = (-30 + 200 * p + 40 * gather) * Math.PI / 180;
    const key = gather.toFixed(4) + '|' + spin.toFixed(4) + '|' + cv.clientWidth;
    if (key === last) return;
    last = key;
    draw(cv, spin, gather);
  }
  requestAnimationFrame(frame);
})();
