import { planet } from './globe.js';
import { dots } from './dots.js';

const $ = (selector) => document.querySelector(selector);
const el = (tag, props = {}, ...children) => {
  const e = Object.assign(document.createElement(tag), props);
  e.append(...children);
  return e;
};
const number = (n) => n.toLocaleString('en');
/** files are found from this script, because the English page is one folder deeper */
const file = (path) => new URL(path, import.meta.url).href;
const words = (await import(`./words/${document.documentElement.lang}.js`)).default;

planet($('#globe'), $('#tags'), file('scene.bin'), null, words.spots);

// ---- doors in two states: a click on the picture or on the switch below it changes them
for (const frame of document.querySelectorAll('.demo')) {
  const [first, second] = frame.parentElement.querySelectorAll('.seg button');
  const set = (on) => {
    frame.classList.toggle('gone', on);
    first.setAttribute('aria-checked', !on);
    second.setAttribute('aria-checked', on);
  };
  first.onclick = () => set(false);
  second.onclick = () => set(true);
  frame.onclick = () => set(!frame.classList.contains('gone'));
}

// ---- before and after
$('#split input').oninput = (e) => $('#split').style.setProperty('--x', e.target.value + '%');

// ---- the map that gets repaired
$('#mend-go').onclick = (e) => {
  const done = $('#mend').classList.toggle('done');
  e.currentTarget.textContent = words.fix[+done];
  e.currentTarget.classList.toggle('hot', !done);
};

const copy = async (text, node, [before, after]) => {
  await navigator.clipboard.writeText(text);
  node.textContent = after;
  setTimeout(() => (node.textContent = before), 1600);
};
$('#copy').onclick = (e) =>
  copy('ensure my_map', e.currentTarget, words.copy).catch(() => getSelection().selectAllChildren($('.code code')));
// the address is copied too, for people without a mail program
$('.mail a')?.addEventListener('click', (e) => {
  const a = e.currentTarget;
  copy(decodeURIComponent(a.pathname), a, words.mail).catch(() => {});
});

// ---- one wire from every format to the finished file
const wires = $('#wires');
new ResizeObserver(() => {
  const w = wires.clientWidth,
    h = wires.clientHeight,
    count = $('.ext').children.length;
  if (!w) return;
  let s = '';
  for (let i = 0; i < count; i++) {
    const from = ((i + 0.5) * h) / count,
      to = h / 2 + (i - (count - 1) / 2) * 3,
      hot = i === 2;
    s += `<path d="M${w} ${from}C${w * 0.45} ${from} ${w * 0.55} ${to} 0 ${to}" fill="none" stroke="${hot ? '#ffa62b' : '#8b8b8b'}" stroke-width="${hot ? 2 : 1}"/>`;
    s += `<rect x="${w - 9}" y="${from - 1.5}" width="9" height="3" fill="#fff"/>`;
  }
  wires.setAttribute('viewBox', `0 0 ${w} ${h}`);
  wires.innerHTML = s;
}).observe(wires);

// ---- numbers taken from the program and from the game's own files
const data = await (await fetch(file('data.json'))).json();

const kinds = data.kinds.sort((a, b) => b[1] - a[1]).slice(0, 12);
for (const [name, n] of kinds) {
  const bar = el('i');
  bar.style.width = (n / kinds[0][1]) * 100 + '%';
  $('#bars').append(el('div', {}, el('span', { textContent: words.kind(name) }), bar, el('b', { textContent: number(n) })));
}

// objects of the open libraries, every one as big as it really is
for (const x of data.row) {
  const { w, h, size } = x,
    src = file(`img/row/${x.file}.webp`),
    cm = (m) => Math.round(m * 100);
  const img = el('img', { src, alt: '', loading: 'lazy', width: Math.round(w * 260), height: Math.round(h * 260) });
  img.style.setProperty('--w', w);
  $('#shelf').append(
    el('li', {}, img, el('p', {}, words.thing(x), el('small', { textContent: `${cm(Math.max(size[0], size[1]))} × ${cm(size[2])}` }))),
  );
}

const STATES = ['gone', 'gone', 'lock', 'open', 'same', 'same'];
data.doors.forEach(({ n, p }, i) => {
  $('#doors tbody').append(
    el(
      'tr',
      {},
      el('td', { textContent: n }),
      el('td', { textContent: p.join(' ') }),
      el('td', { className: STATES[i], textContent: words.states[STATES[i]] }),
    ),
  );
});

const byId = new Map(data.rooms.map((r) => [r[2], r]));
for (const [id, name] of Object.entries(words.shown)) {
  const [area, things] = byId.get(id);
  $('#cards').append(
    el(
      'article',
      { className: 'frame room', id },
      el('img', { src: file(`img/in-${id}.webp`), alt: words.above(name), loading: 'lazy' }),
      el(
        'div',
        {},
        el('h3', { textContent: name }),
        el(
          'p',
          {},
          el('b', { textContent: number(area) }),
          ' ' + words.size[0],
          el('b', { textContent: number(things) }),
          ' ' + words.size[1],
        ),
      ),
    ),
  );
}

const say = (r) => {
  $('#room').textContent = words.dot(words.room(r), number(r[0]), number(r[1]));
  $('#room').title = r[2];
};
const plot = dots($('#dots'), data.rooms, {
  marked: new Set(Object.keys(words.shown)),
  axis: words.axis,
  hover: say,
  // the orange ones have a picture further down
  pick: (r) => {
    say(r);
    document.getElementById(r[2])?.scrollIntoView({ block: 'center' });
  },
});
plot.show(byId.get('v_gun'));
say(byId.get('v_gun'));
