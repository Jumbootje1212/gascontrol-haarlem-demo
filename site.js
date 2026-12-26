'use strict';

const menuButton = document.querySelector('.toggle');
const nav = document.querySelector('#navigatie');
function setMenu(open) {
  nav.classList.toggle('open', open);
  menuButton.setAttribute('aria-expanded', String(open));
  menuButton.setAttribute('aria-label', open ? 'Menu sluiten' : 'Menu openen');
}
menuButton.addEventListener('click', () => {
  const opening = !nav.classList.contains('open');
  setMenu(opening);
  if (opening) nav.querySelector('a').focus({ preventScroll: true });
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    setMenu(false);
    menuButton.focus();
  }
});
document.addEventListener('click', event => {
  if (nav.classList.contains('open') && !menuButton.contains(event.target)) setMenu(false);
});
document.addEventListener('focusin', event => {
  if (nav.classList.contains('open') && !event.target.closest('.top')) setMenu(false);
});
matchMedia('(min-width: 960px)').addEventListener('change', () => setMenu(false));

document.querySelectorAll('[data-open]').forEach(trigger => {
  trigger.addEventListener('click', () => {
    const panel = document.getElementById(trigger.dataset.open);
    panel.showModal();
    panel.scrollTop = 0;
  });
});
document.querySelectorAll('dialog').forEach(panel => {
  panel.addEventListener('click', event => {
    if (event.target.closest('[data-dismiss],a[href^="#"]')) panel.close();
    if (event.target !== panel) return;
    const rect = panel.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right ||
        event.clientY < rect.top || event.clientY > rect.bottom) panel.close();
  });
});
// De twee vaste nummers blijven zichtbaar. Alleen hun volgorde en de belknop
// volgen de Nederlandse tijd, ook als het apparaat in een andere tijdzone staat.
const localTime = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Europe/Amsterdam', weekday: 'short',
  hourCycle: 'h23', hour: '2-digit', minute: '2-digit'
});
const routes = {
  kantoor: { number: '023 526 48 86', href: 'tel:+31235264886' },
  storingsdienst: { number: '06 538 48 024', href: 'tel:+31653848024' }
};
const lines = document.querySelector('.lines');
function updateNumber() {
  const local = Object.fromEntries(localTime.formatToParts(new Date()).map(({type,value}) => [type,value]));
  const minute = Number(local.hour) * 60 + Number(local.minute);
  const weekend = local.weekday === 'Sat' || local.weekday === 'Sun';
  const key = weekend || minute < 8 * 60 + 30 || minute >= 16 * 60 + 30
    ? 'storingsdienst' : 'kantoor';
  if (lines.dataset.first === key) return;
  const route = routes[key];
  const first = lines.querySelector('[data-line="' + key + '"]');
  if (first !== lines.firstElementChild) {
    const focused = document.activeElement === first;
    lines.prepend(first);
    if (focused) first.focus({ preventScroll: true });
  }
  lines.dataset.first = key;
  document.querySelectorAll('[data-routing]').forEach(link => {
    link.href = route.href;
    link.setAttribute('aria-label', 'Storing melden via ' + key + ' op ' + route.number);
    const number = link.querySelector('[data-number]');
    if (number) number.textContent = route.number;
  });
}
let clockId;
function checkClock() {
  clearTimeout(clockId);
  updateNumber();
  if (!document.hidden) clockId = setTimeout(checkClock, 60000 - Date.now() % 60000 + 10);
}
checkClock();
document.addEventListener('visibilitychange', checkClock);
window.addEventListener('pageshow', checkClock);
window.addEventListener('focus', checkClock);
document.querySelectorAll('[data-routing]').forEach(link => link.addEventListener('click',updateNumber));
