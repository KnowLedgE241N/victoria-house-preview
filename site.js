'use strict';

const $ = (selector, parent = document) => parent.querySelector(selector);
const $$ = (selector, parent = document) => [...parent.querySelectorAll(selector)];
const header = $('.header');
const menu = $('.toggle');
const nav = $('#navigation');

function updateHeader() {
  header.classList.toggle('scrolled', window.scrollY > 30);
}
window.addEventListener('scroll', updateHeader, { passive: true });
window.addEventListener('pageshow', () => { setMenu(false); updateHeader(); });
updateHeader();

function setMenu(open) {
  document.body.classList.toggle('menu-open', open);
  menu.setAttribute('aria-expanded', String(open));
  menu.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  $('span', menu).textContent = open ? 'Close' : 'Menu';
}
menu.addEventListener('click', () => {
  const opening = menu.getAttribute('aria-expanded') === 'false';
  setMenu(opening);
  if (opening) $('a', nav).focus({ preventScroll: true });
});
document.addEventListener('click', e => {
  if (!menu.contains(e.target) && document.body.classList.contains('menu-open')) setMenu(false);
});
header.addEventListener('focusout', e => {
  if (e.relatedTarget && !header.contains(e.relatedTarget)) setMenu(false);
});
matchMedia('(min-width:1101px)').addEventListener('change', () => setMenu(false));
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && document.body.classList.contains('menu-open')) {
    setMenu(false);
    menu.focus();
  }
});
function showLinkedDetail() {
  const detail = document.getElementById(location.hash.slice(1));
  if (detail?.matches('details')) detail.open = true;
}
showLinkedDetail();
window.addEventListener('hashchange', showLinkedDetail);

function controls(parent, action) {
  $$('[data-step]', parent).forEach(btn => btn.addEventListener('click', () => action(Number(btn.dataset.step))));
}
const cycle = (n, count) => (n % count + count) % count;
function enableSwipe(el, action) {
  let start;
  el.addEventListener('touchstart', e => { start = e.touches.length === 1 ? e.touches[0] : null; }, { passive:true });
  el.addEventListener('touchend', e => {
    if (!start || e.touches.length || window.visualViewport?.scale > 1) return;
    const dx = e.changedTouches[0].clientX - start.clientX;
    const dy = e.changedTouches[0].clientY - start.clientY;
    if (Math.abs(dx) > 55 && Math.abs(dx) > 1.6 * Math.abs(dy)) action(dx > 0 ? -1 : 1);
    start = null;
  }, { passive:true });
}

if ($('.hero')) {
  let slide = 0;
  const slides = $$('#slides img'), dots = $$('.dots button');
  function showSlide(index) {
    slide = cycle(index, slides.length);
    slides.forEach((img,i) => {
      img.classList.toggle('active',i === slide);
      img.setAttribute('aria-hidden',String(i !== slide));
      dots[i].setAttribute('aria-pressed',String(i === slide));
    });
  }
  dots.forEach((dot,i) => dot.addEventListener('click', () => showSlide(i)));
  controls($('.hero'), dir => showSlide(slide + dir));
  enableSwipe($('.hero'), dir => showSlide(slide + dir));
}

if ($('#quotes')) {
  let quote = 0;
  const quotes = $$('#quotes figure');
  function shiftQuote(dir) {
    quote = cycle(quote + dir, quotes.length);
    quotes.forEach((el,i) => { el.hidden = i !== quote; });
  }
  controls($('#reviews'), shiftQuote);
  enableSwipe($('#quotes'), shiftQuote);
}

const viewer = $('#lightbox');
if (viewer) {
  const photos = $$('[data-image]');
  const filters = $$('[data-filter]');
  const controlsRow = $('.controls',viewer);
  let album = photos, photo = 0;
  filters.forEach(btn => btn.addEventListener('click', () => {
    filters.forEach(item => item.setAttribute('aria-pressed', String(btn === item)));
    photos.forEach(pic => {
      pic.hidden = btn.dataset.filter !== '0' && pic.dataset.category !== btn.dataset.filter;
    });
    album = photos.filter(pic => !pic.hidden);
  }));
  function showPhoto(n) {
    photo = cycle(n, album.length);
    const source = $('img', album[photo]);
    const image = $('#photo img');
    image.src = source.src;
    image.alt = source.alt;
    $('#photo figcaption').textContent = source.alt + (album.length > 1 ? '  ·  '+ (photo+1) +' / '+ album.length : '');
    controlsRow.hidden = album.length === 1;
  }
  photos.forEach(btn => btn.addEventListener('click', () => {
    showPhoto(album.indexOf(btn));
    viewer.showModal();
  }));
  controls(viewer, dir => showPhoto(photo + dir));
  enableSwipe(viewer, dir => showPhoto(photo + dir));
  viewer.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight') showPhoto(photo + 1);
    if (e.key === 'ArrowLeft') showPhoto(photo - 1);
  });
}
$('[data-credits]').addEventListener('click', () => $('#credits').showModal());
$$('dialog').forEach(dialog => {
  $('.close',dialog).addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', e => {
    if (e.target !== dialog) return;
    const box = dialog.getBoundingClientRect();
    if (dialog === viewer || e.clientX < box.left || e.clientX > box.right || e.clientY < box.top || e.clientY > box.bottom) dialog.close();
  });
});
