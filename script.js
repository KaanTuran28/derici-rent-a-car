/* Derici Rent A Car — sayfa davranışları
   WhatsApp numarası index.html içindeki <body data-whatsapp="..."> özelliğinden okunur. */
const AYAR = {
  whatsapp: document.body.dataset.whatsapp || '',
};

const kok = document.documentElement;
const azHareket = window.matchMedia('(prefers-reduced-motion: reduce)');
const waLink = (mesaj) => `https://wa.me/${AYAR.whatsapp}?text=${encodeURIComponent(mesaj)}`;

/* ---------- açılış ---------- */
requestAnimationFrame(() => requestAnimationFrame(() => kok.classList.add('is-loaded')));
document.getElementById('yil').textContent = new Date().getFullYear();

/* ---------- üst şerit + mobil menü ---------- */
const ust = document.getElementById('top');
const menuBtn = document.querySelector('.menu-btn');
const nav = document.getElementById('nav');
const kaydir = () => ust.classList.toggle('is-solid', window.scrollY > 40);
window.addEventListener('scroll', kaydir, { passive: true });
kaydir();

function menuyuAc(acik) {
  nav.classList.toggle('is-open', acik);
  ust.classList.toggle('menu-open', acik);
  menuBtn.setAttribute('aria-expanded', String(acik));
  menuBtn.textContent = acik ? 'Kapat' : 'Menü';
}
menuBtn.addEventListener('click', () => menuyuAc(!nav.classList.contains('is-open')));
nav.addEventListener('click', (e) => { if (e.target.closest('a')) menuyuAc(false); });
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && nav.classList.contains('is-open')) { menuyuAc(false); menuBtn.focus(); }
});

/* ---------- videolar ---------- */
const heroVid = document.getElementById('heroVideo');
const vidBtn = document.getElementById('heroVidBtn');
const tembelVideolar = [...document.querySelectorAll('.js-lazyvid')];
let videolarDurduruldu = azHareket.matches;

const heroHazir = () => heroVid.classList.add('is-ready');
if (heroVid.readyState >= 3) heroHazir();
else heroVid.addEventListener('canplay', heroHazir, { once: true });
setTimeout(heroHazir, 2500); // video gelmezse en azından kapak görseli görünsün

function videoDugmesi() {
  vidBtn.setAttribute('aria-pressed', String(videolarDurduruldu));
  vidBtn.querySelector('use').setAttribute('href', videolarDurduruldu ? '#i-play' : '#i-pause');
  vidBtn.querySelector('span').textContent = videolarDurduruldu ? 'Videoları oynat' : 'Videoları durdur';
}
function videolariUygula() {
  const hepsi = [heroVid, ...tembelVideolar.filter((v) => v.dataset.gorunur === '1')];
  hepsi.forEach((v) => {
    if (videolarDurduruldu) v.pause();
    else v.play().catch(() => {});
  });
  videoDugmesi();
}
vidBtn.addEventListener('click', () => { videolarDurduruldu = !videolarDurduruldu; videolariUygula(); });
if (videolarDurduruldu) { heroVid.removeAttribute('autoplay'); heroVid.pause(); heroHazir(); }
videoDugmesi();

if ('IntersectionObserver' in window) {
  const io = new IntersectionObserver((girdiler) => {
    girdiler.forEach(({ target: v, isIntersecting }) => {
      v.dataset.gorunur = isIntersecting ? '1' : '0';
      if (isIntersecting) {
        if (!v.dataset.yuklendi) {
          v.querySelectorAll('source[data-src]').forEach((s) => { s.src = s.dataset.src; });
          v.load();
          v.dataset.yuklendi = '1';
        }
        if (!videolarDurduruldu) v.play().catch(() => {});
      } else {
        v.pause();
      }
    });
  }, { rootMargin: '200px 0px' });
  tembelVideolar.forEach((v) => io.observe(v));
}

/* ---------- araç filosu (showroom) ---------- */
const liste = document.getElementById('aracListe');
const sekmeler = [...liste.querySelectorAll('[role="tab"]')];
const aracKutu = document.getElementById('sahneArac');
const seritler = document.querySelector('.stage__lanes');
const el = (id) => document.getElementById(id);
let secili = 0;
let sayac = 0;

// Araç ileri giderken ekranda hangi yöne ilerler: sağa bakan +1, sola bakan -1
const yonu = (t) => (t.dataset.yon === 'sag' ? 1 : -1);
const aracMesaji = (t) => `Merhaba, ${t.dataset.ad} için fiyat almak istiyorum. Alış tarihi: , İade tarihi: `;

el('sahneToplam').textContent = sekmeler.length;

function bilgiyiYaz(t, i) {
  el('sahneSira').textContent = i + 1;
  el('sahneAd').textContent = t.dataset.ad;
  el('sahneVites').textContent = t.dataset.vites;
  el('sahneYakit').textContent = t.dataset.yakit;
  el('sahneYil').textContent = t.dataset.yil;
  el('sahneWa').href = waLink(aracMesaji(t));
}
bilgiyiYaz(sekmeler[0], 0);

function listeyiKaydir(t) {
  const yatay = getComputedStyle(liste).flexDirection === 'row';
  const davranis = azHareket.matches ? 'auto' : 'smooth';
  if (yatay) liste.scrollTo({ left: t.offsetLeft - (liste.clientWidth - t.offsetWidth) / 2, behavior: davranis });
  else liste.scrollTo({ top: t.offsetTop - (liste.clientHeight - t.offsetHeight) / 2, behavior: davranis });
}

async function aracSec(i) {
  i = (i + sekmeler.length) % sekmeler.length;
  if (i === secili) return;
  const t = sekmeler[i];
  const eskiYon = yonu(sekmeler[secili]);
  const yeniYon = yonu(t);
  secili = i;
  const benim = ++sayac;

  sekmeler.forEach((b, k) => {
    b.setAttribute('aria-selected', String(k === i));
    b.tabIndex = k === i ? 0 : -1;
  });
  bilgiyiYaz(t, i);
  listeyiKaydir(t);

  const yeni = new Image();
  yeni.alt = '';
  yeni.src = t.dataset.img;
  yeni.width = 1200;
  yeni.height = 600;
  try { await yeni.decode(); } catch (_) { /* yine de göster */ }
  if (benim !== sayac) return; // bu arada başka araç seçildi

  const eski = aracKutu.querySelector('img:last-of-type');
  aracKutu.querySelectorAll('img').forEach((im) => { if (im !== eski) im.remove(); });
  aracKutu.appendChild(yeni);

  if (azHareket.matches || !yeni.animate) { if (eski) eski.remove(); return; }

  // kamera aracı izliyormuş gibi yol, aracın tersine akar
  seritler.classList.remove('is-moving', 'is-moving-ters');
  void seritler.offsetWidth;
  seritler.classList.add(yeniYon < 0 ? 'is-moving' : 'is-moving-ters');

  if (eski) {
    eski.animate(
      [{ transform: 'translateX(0)', opacity: 1 }, { transform: `translateX(${eskiYon * 70}%)`, opacity: 0 }],
      { duration: 520, easing: 'cubic-bezier(.5,0,.75,0)', fill: 'forwards' }
    ).finished.then(() => eski.remove()).catch(() => {});
  }
  yeni.animate(
    [
      { transform: `translateX(${-yeniYon * 80}%)`, opacity: 0 },
      { transform: `translateX(${yeniYon * 2}%)`, opacity: 1, offset: 0.82 },
      { transform: 'translateX(0)', opacity: 1 },
    ],
    { duration: 950, delay: 140, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' }
  );
}

sekmeler.forEach((b, i) => b.addEventListener('click', () => aracSec(i)));
liste.addEventListener('keydown', (e) => {
  const tuslar = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 };
  let hedef = null;
  if (e.key in tuslar) hedef = secili + tuslar[e.key];
  else if (e.key === 'Home') hedef = 0;
  else if (e.key === 'End') hedef = sekmeler.length - 1;
  if (hedef === null) return;
  e.preventDefault();
  const n = (hedef + sekmeler.length) % sekmeler.length;
  aracSec(n);
  sekmeler[n].focus({ preventScroll: true });
});
el('oncekiArac').addEventListener('click', () => aracSec(secili - 1));
el('sonrakiArac').addEventListener('click', () => aracSec(secili + 1));
window.addEventListener('load', () => sekmeler.forEach((t) => { const im = new Image(); im.src = t.dataset.img; }));

/* ---------- hızlı fiyat formu ---------- */
const form = document.getElementById('hizliForm');
const hata = document.getElementById('hizliHata');
const aracSecim = document.getElementById('aracSecim');
sekmeler.forEach((t) => aracSecim.add(new Option(t.dataset.ad, t.dataset.ad)));

const bugun = (() => { const d = new Date(); d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); return d.toISOString().slice(0, 10); })();
form.alis.min = bugun;
form.iade.min = bugun;
form.alis.addEventListener('change', () => { form.iade.min = form.alis.value || bugun; });
const trTarih = (s) => s.split('-').reverse().join('.');

form.addEventListener('submit', (e) => {
  e.preventDefault();
  const alis = form.alis.value;
  const iade = form.iade.value;
  form.alis.setAttribute('aria-invalid', String(!alis));
  form.iade.setAttribute('aria-invalid', String(!iade || (alis && iade < alis)));
  if (!alis || !iade) { hata.textContent = 'Alış ve iade tarihini seçin.'; return; }
  if (iade < alis) { hata.textContent = 'İade tarihi alış tarihinden önce olamaz.'; return; }
  hata.textContent = '';

  const mesaj = [
    'Merhaba, araç kiralamak istiyorum.',
    `Teslim yeri: ${form.yer.value}`,
    `Alış: ${trTarih(alis)}`,
    `İade: ${trTarih(iade)}`,
    `Araç: ${form.arac.value || 'Fark etmez'}`,
  ].join('\n');
  // 'noopener' özelliği verilirse window.open her zaman null döner; o yüzden opener'ı elle kesiyoruz
  const pencere = window.open(waLink(mesaj), '_blank');
  if (pencere) pencere.opener = null;
  else window.location.href = waLink(mesaj); // açılır pencere engellendiyse aynı sekmede aç
});

/* ---------- transfer haritası ---------- */
const harita = document.getElementById('transferHarita');
function haritayiCiz() {
  harita.classList.add('is-drawn');
  if (azHareket.matches) return;
  setTimeout(() => {
    harita.querySelectorAll('animateMotion').forEach((a, i) => setTimeout(() => { a.parentElement.setAttribute('r', '5'); a.beginElement(); }, i * 350));
  }, 1900);
}
if ('IntersectionObserver' in window) {
  const hio = new IntersectionObserver((g) => {
    if (g.some((x) => x.isIntersecting)) { haritayiCiz(); hio.disconnect(); }
  }, { threshold: 0.35 });
  hio.observe(harita);
} else {
  haritayiCiz();
}
