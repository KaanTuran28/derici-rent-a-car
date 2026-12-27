/* Kaydırdıkça ilerleyen giriş filmi.
   Kareler assets/film/genis (yatay ekran) ve assets/film/dik (telefon) klasörlerinde, 001.webp'ten başlar.
   Yazıların data-bas / data-son değeri sahne numarasıdır: film 5 sahne, 0 = baş, 5 = son. */
(() => {
  const SAHNE = 5;
  const film = document.getElementById('film');
  const tuval = document.getElementById('filmTuval');
  const c = tuval.getContext('2d');
  const ust = document.querySelector('.top');
  const yazilar = [...film.querySelectorAll('.film__yazi')].map((e) => ({ e, bas: +e.dataset.bas, son: +e.dataset.son }));
  const gec = film.querySelector('.film__gec');
  const sakin = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const dikMi = () => innerWidth / innerHeight < 0.8;
  const setler = { genis: { n: 200, k: [] }, dik: { n: 120, k: [] } };
  let set, hedef = 0, simdi = 0, calisiyor = false, sonCizilen = null;

  const yol = (ad, i) => `assets/film/${ad}/${String(i + 1).padStart(3, '0')}.webp`;

  /* önce seyrek kareler iner (film hemen gezilebilir), sonra araları dolar */
  function yukle(ad) {
    const s = setler[ad];
    if (s.basladi) return;
    s.basladi = true;
    const sira = [], var_ = new Set();
    const ekle = (i) => { if (!var_.has(i)) { var_.add(i); sira.push(i); } };
    ekle(0);
    for (const adim of sakin ? [] : [16, 8, 4, 2, 1]) for (let i = 0; i < s.n; i += adim) ekle(i);
    if (!sakin) ekle(s.n - 1);
    let bos = 0;
    const sonraki = () => {
      if (bos >= sira.length) return;
      const i = sira[bos++], im = new Image();
      im.onload = () => { s.k[i] = im; sonCizilen = null; baslat(); sonraki(); };
      im.onerror = sonraki;
      im.src = yol(ad, i);
    };
    for (let j = 0; j < 6; j++) sonraki();
  }

  function enYakin(s, i) {
    for (let d = 0; d < s.n; d++) { if (s.k[i - d]) return s.k[i - d]; if (s.k[i + d]) return s.k[i + d]; }
    return null;
  }

  function ciz() {
    const s = setler[set];
    const im = enYakin(s, Math.round(simdi * (s.n - 1)));
    if (!im || im === sonCizilen) return;
    sonCizilen = im;
    const o = Math.max(tuval.width / im.naturalWidth, tuval.height / im.naturalHeight);
    const w = im.naturalWidth * o, h = im.naturalHeight * o;
    c.drawImage(im, (tuval.width - w) / 2, (tuval.height - h) / 2, w, h);
  }

  const yumusak = (x) => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
  function yazilariUygula() {
    const p = simdi * SAHNE, G = 0.16;
    gec.style.opacity = 1 - yumusak((p - 4.5) / G);
    gec.style.visibility = p > 4.66 ? 'hidden' : 'visible';
    for (const y of yazilar) {
      const gir = yumusak((p - y.bas) / G), cik = yumusak((p - y.son) / G);
      const o = gir * (1 - cik);
      y.e.style.opacity = o;
      y.e.style.visibility = o < 0.01 ? 'hidden' : 'visible';
      y.e.style.transform = `translateY(${(1 - gir) * 40 - cik * 40}px)`;
    }
  }

  function olc() {
    const yeni = dikMi() ? 'dik' : 'genis';
    if (yeni !== set) { set = yeni; yukle(set); }
    const r = Math.min(devicePixelRatio || 1, 1.5);
    const w = Math.round(tuval.clientWidth * r), h = Math.round(tuval.clientHeight * r);
    if (w !== tuval.width || h !== tuval.height) { tuval.width = w; tuval.height = h; sonCizilen = null; }
    kaydir();
  }

  function kaydir() {
    const k = film.getBoundingClientRect(), pay = k.height - tuval.clientHeight;
    hedef = sakin || pay <= 0 ? 0 : Math.min(1, Math.max(0, -k.top / pay));
    ust.classList.toggle('top--film', k.bottom > 72);
    baslat();
  }

  function kare() {
    const fark = hedef - simdi;
    simdi = Math.abs(fark) < 0.0004 ? hedef : simdi + fark * 0.16;
    ciz(); yazilariUygula();
    if (simdi !== hedef) requestAnimationFrame(kare); else calisiyor = false;
  }
  function baslat() { if (!calisiyor) { calisiyor = true; requestAnimationFrame(kare); } }

  addEventListener('scroll', kaydir, { passive: true });
  addEventListener('resize', olc);
  olc();
  simdi = hedef;
})();
