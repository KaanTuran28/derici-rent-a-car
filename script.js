/* Derici Rent A Car. WhatsApp numarası index.html içindeki <body data-whatsapp> özelliğinden okunur. */
const rakam = document.body.dataset.whatsapp;
const wa = (m) => `https://wa.me/${rakam}?text=${encodeURIComponent(m)}`;
const $$ = (s) => [...document.querySelectorAll(s)];

$$('[data-wa]').forEach((e) => { e.href = wa(e.dataset.wa); e.target = '_blank'; e.rel = 'noopener'; });

/* menü */
const nav = document.getElementById('nav');
const menu = document.querySelector('.menu-btn');
const menuAc = (a) => { nav.classList.toggle('is-open', a); menu.setAttribute('aria-expanded', a); menu.textContent = a ? 'Kapat' : 'Menü'; };
menu.addEventListener('click', () => menuAc(!nav.classList.contains('is-open')));
nav.addEventListener('click', (e) => { if (e.target.closest('a')) menuAc(false); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && nav.classList.contains('is-open')) { menuAc(false); menu.focus(); } });

/* form */
const form = document.getElementById('form');
const hata = document.getElementById('hata');
const d = new Date();
d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
const bugun = d.toISOString().slice(0, 10);
form.alis.min = form.iade.min = bugun;
form.alis.addEventListener('change', () => { form.iade.min = form.alis.value || bugun; });
const tr = (s) => s.split('-').reverse().join('.');

form.addEventListener('submit', (e) => {
  e.preventDefault();
  const a = form.alis.value, i = form.iade.value;
  const aHata = !a || a < bugun, iHata = !i || i < (a || bugun);
  form.alis.setAttribute('aria-invalid', aHata);
  form.iade.setAttribute('aria-invalid', iHata);
  hata.textContent = !a || !i ? 'Alış ve iade tarihini seçin.'
    : aHata ? 'Alış tarihi geçmişte olamaz.'
    : iHata ? 'İade tarihi alış tarihinden önce olamaz.' : '';
  if (hata.textContent) { (aHata ? form.alis : form.iade).focus(); return; }
  const link = wa(`Merhaba, araç kiralamak istiyorum.\nAlış: ${tr(a)}\nİade: ${tr(i)}\nAraç: ${form.arac.value || 'Fark etmez'}`);
  const p = window.open(link, '_blank');
  if (p) p.opener = null; else location.href = link;
});

/* karttaki düğme aracı formda seçer */
$$('[data-sec]').forEach((b) => b.addEventListener('click', () => {
  form.arac.value = b.dataset.sec;
  form.scrollIntoView({ block: 'center' });
  form.alis.focus({ preventScroll: true });
}));

/* giriş videosu: ekrandayken oynar, düğmeyle durur; "hareketi azalt" açıksa durur halde başlar */
const video = document.getElementById('girisVideo');
const durdur = document.getElementById('durdur');
let durdu = matchMedia('(prefers-reduced-motion: reduce)').matches;
let gorunur = true;
function videoyuUygula() {
  if (durdu || !gorunur) video.pause();
  else {
    const p = video.play();
    /* pil tasarrufu gibi nedenlerle tarayıcı izin vermezse kapak resmi kalır, düğme "oynat" olur */
    if (p) p.catch((e) => { if (e.name === 'NotAllowedError') { durdu = true; videoyuUygula(); } });
  }
  durdur.classList.toggle('durdu', durdu);
  durdur.setAttribute('aria-label', durdu ? 'Videoyu oynat' : 'Videoyu durdur');
}
durdur.addEventListener('click', () => { durdu = !durdu; videoyuUygula(); });
video.muted = true;
/* telefonda dikey, geniş ekranda yatay film iner */
const film = innerWidth / innerHeight < 0.8 ? video.dataset.dik : video.dataset.genis;
video.poster = `${film}.jpg`;
video.src = `${film}.mp4`;
new IntersectionObserver(([g]) => { gorunur = g.isIntersecting; videoyuUygula(); }).observe(video);
