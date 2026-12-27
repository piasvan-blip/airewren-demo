'use strict';
const one = selector => document.querySelector(selector);
const all = selector => [...document.querySelectorAll(selector)];
const header = one('header');
const menu = one('.menu');
function toggleMenu(open) {
  header.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', String(open));
}
menu.addEventListener('click', () => {
  toggleMenu(!header.classList.contains('open'));
  if (header.classList.contains('open')) one('nav a').focus();
});
document.addEventListener('click', e => {
  if (!menu.contains(e.target)) toggleMenu(false);
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && header.classList.contains('open')) {
    toggleMenu(false);
    menu.focus();
  }
});
header.addEventListener('focusout', e => {
  if (!header.contains(e.relatedTarget)) toggleMenu(false);
});
matchMedia('(max-width:780px)').addEventListener('change', () => toggleMenu(false));
function updateHeader() { header.classList.toggle('scrolled', scrollY > 26); }
window.addEventListener('scroll', updateHeader, {passive: true});
updateHeader();

const looks = all('[data-look]');
const slides = all('.photos img');
let photo = 0;
function showPhoto(index) {
  photo = (index + slides.length) % slides.length;
  slides.forEach((image, i) => image.setAttribute('aria-hidden', String(i !== photo)));
  one('.counter').firstChild.textContent = String(photo + 1).padStart(2, '0') + ' ';
}
function changeStyle(style) {
  document.documentElement.dataset.style = style;
  looks.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.look === style)));
  showPhoto(style === 'studio' ? 1 : 0);
}
looks.forEach(button => button.addEventListener('click', () => changeStyle(button.dataset.look)));
all('[data-step]').forEach(button => button.addEventListener('click', () => showPhoto(photo + Number(button.dataset.step))));
changeStyle(document.documentElement.dataset.style);

const project = one('#project');
const enquiry = one('#enquiry');
const title = one('#form-title');
const form = one('form');
const number = one('#number');
const job = one('#job');
const response = one('#response');
function message(heading, text) {
  title.textContent = heading;
  form.hidden = true;
  response.hidden = false;
  one('#response p').textContent = text;
  if (!enquiry.open) enquiry.showModal();
  one('#response button').focus();
}
all('.dismiss').forEach(button => button.addEventListener('click', () => button.closest('dialog').close()));
all('[data-project]').forEach(button => button.addEventListener('click', () => {
  one('#project-title').textContent = button.querySelector('strong').textContent;
  one('#project p').textContent = button.dataset.project;
  const image = button.querySelector('img');
  one('#project img').src = image.src;
  one('#project img').alt = image.alt;
  project.showModal();
}));
all('[data-call]').forEach(button => button.addEventListener('click', () => {
  message('Call preview.', 'On a live site this would open your phone dialler. This business is fictional and no call has been placed.');
}));
all('[data-quote]').forEach(button => button.addEventListener('click', () => {
  if (project.open) project.close();
  title.textContent = 'Get a quote.';
  form.hidden = false;
  response.hidden = true;
  job.selectedIndex = button.dataset.quote === '' ? 0 : Number(button.dataset.quote) + 1;
  enquiry.showModal();
  (button.dataset.quote === '' ? job : one('#postcode')).focus();
}));
function resetForm() {
  form.reset();
  number.setCustomValidity('');
}
enquiry.addEventListener('close', resetForm);
number.addEventListener('input', () => number.setCustomValidity(''));
form.addEventListener('submit', event => {
  event.preventDefault();
  if (!/^(?:0|\+44)\d{9,10}$/.test(number.value.replace(/[ ()-]/g, ''))) {
    number.setCustomValidity('Use a sample UK number such as 07700 900123.');
    number.reportValidity();
    return;
  }
  message('Preview complete.', `You selected “${job.value}”. No details were saved or sent, and no callback has been booked.`);
  resetForm();
});
