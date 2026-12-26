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
  const link = wa(`Merhaba, araç kiralamak istiyorum.\nTeslim yeri: ${form.yer.value}\nAlış: ${tr(a)}\nİade: ${tr(i)}\nAraç: ${form.arac.value || 'Fark etmez'}`);
  const p = window.open(link, '_blank');
  if (p) p.opener = null; else location.href = link;
});

/* karttaki düğme aracı formda seçer */
$$('[data-sec]').forEach((b) => b.addEventListener('click', () => {
  form.arac.value = b.dataset.sec;
  form.scrollIntoView({ block: 'center' });
  form.alis.focus({ preventScroll: true });
}));

/* transfer: görününce video oynar, rotalar çizilir */
const transfer = document.getElementById('transfer');
const video = transfer.querySelector('video');
const az = matchMedia('(prefers-reduced-motion: reduce)');
new IntersectionObserver(([g]) => {
  if (g.isIntersecting) transfer.classList.add('is-drawn');
  if (g.isIntersecting && !az.matches) video.play().catch(() => {}); else video.pause();
}, { threshold: 0.2 }).observe(transfer);
