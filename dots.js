// Every interior of the game as a dot: floor area across, number of objects up, both on log scales.
// rooms: [area in m², objects, id, name, …]. hover(room) and pick(room) get one of them.
const { log10 } = Math;

export function dots(svg, rooms, { marked = new Set(), axis = ['عدد الأغراض', 'م²'], hover, pick } = {}) {
  const list = rooms.filter((r) => r[0] > 3 && r[1] > 0);
  let X, Y, ring;
  // the names of the axes end at the right edge, whichever way the page is written
  const end = getComputedStyle(svg).direction === 'rtl' ? 'text-anchor="start" direction="rtl"' : 'text-anchor="end"';
  const show = (r) => {
    if (!X || !r) return;
    ring.setAttribute('cx', X(r[0]));
    ring.setAttribute('cy', Y(r[1]));
  };
  function draw() {
    const w = svg.clientWidth,
      h = svg.clientHeight;
    if (!w) return;
    X = (v) => 26 + ((log10(v) - 0.5) / 4.6) * (w - 34);
    Y = (v) => h - 24 - (log10(v) / 3.3) * (h - 38);
    let s = '';
    for (const v of [10, 100, 1000, 10000])
      s += `<path d="M${X(v)} 8V${h - 22}" stroke="#333" stroke-dasharray="2 4"/><text x="${X(v)}" y="${h - 7}" text-anchor="middle">${v.toLocaleString('en')}</text>`;
    for (const v of [1, 10, 100, 1000]) s += `<text x="0" y="${Y(v) + 4}" direction="ltr">${v}</text>`;
    s += [...list]
      .sort((a, b) => marked.has(a[2]) - marked.has(b[2]))
      .map((r) => {
        const on = marked.has(r[2]);
        return `<circle cx="${X(r[0]).toFixed(1)}" cy="${Y(r[1]).toFixed(1)}" r="${on ? 4 : 1.7}" fill="${on ? '#ffa62b' : '#dcdcdc'}" fill-opacity="${on ? 1 : 0.75}"/>`;
      })
      .join('');
    s += `<text x="${w}" y="14" ${end}>${axis[0]}</text><text x="${w - 2}" y="${h - 7}" ${end}>${axis[1]}</text>`;
    svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
    svg.innerHTML = s + '<circle class="ring" r="7" fill="none" stroke="#fff" cx="-20"/>';
    ring = svg.lastChild;
  }
  const near = (e) => {
    const b = svg.getBoundingClientRect(),
      x = e.clientX - b.left,
      y = e.clientY - b.top;
    let best = null,
      d = 1e9;
    for (const r of list) {
      const q = Math.hypot(X(r[0]) - x, Y(r[1]) - y);
      if (q < d) {
        d = q;
        best = r;
      }
    }
    return best;
  };
  svg.onpointermove = (e) => {
    const r = near(e);
    show(r);
    hover?.(r);
  };
  svg.onclick = (e) => {
    const r = near(e);
    show(r);
    pick?.(r);
  };
  new ResizeObserver(draw).observe(svg);
  draw();
  return { show };
}
