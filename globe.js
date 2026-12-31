// The planet on the website and on the program's start screen:
// Mimar's own templates drawn as wires and bent around a ball.
const R = 27; // metres

/** template id, name, middle of the template on the flat map, height of its label */
export const SPOTS = [
  ['majlis', 'مجلس عربي', 0, 0, 7],
  ['cafe', 'كافيه', 17, 5, 5],
  ['garage', 'كراج تعديل', -16, 7, 5],
  ['check', 'نقطة تفتيش', -13, -15, 6],
  ['party', 'ساحة احتفال', 12, -16, 6],
  ['drift', 'حلبة درفت', 2, 22, 5],
];

const VERTEX = `
attribute vec3 p; uniform mat3 m; uniform vec2 v; uniform float bend, side, size; varying float f;
void main() {
  vec3 q = p;
  if (bend > 0.5) { float d = max(length(p.xy), 1e-5), t = d / ${R.toFixed(1)}; q = vec3(p.xy / d * sin(t), cos(t)) * (${R.toFixed(1)} + p.z * 1.25); }
  q.xz *= side; q = m * q;
  f = clamp((q.z + 6.) / 30., 0., 1.);
  float w = 1. - q.z / 170.;
  gl_Position = vec4(q.xy * v, -q.z / 60. * w, w);
  gl_PointSize = size * (.45 + f);
}`;
const FRAGMENT = `
precision mediump float; uniform vec4 col; varying float f;
void main() { float a = col.a * mix(.12, 1., f); gl_FragColor = vec4(col.rgb * a, a); }`;

const bend = (x, y, z) => {
  const d = Math.hypot(x, y) || 1e-6,
    t = d / R;
  return [(x / d) * Math.sin(t) * (R + z), (y / d) * Math.sin(t) * (R + z), Math.cos(t) * (R + z)];
};
const apply = (m, p) => [0, 1, 2].map((k) => m[k] * p[0] + m[k + 3] * p[1] + m[k + 6] * p[2]);

// ---- the ball itself
function ball() {
  const out = [],
    N = 48,
    r = R - 0.22;
  const at = (i, j) => {
    const a = (i / N) * Math.PI,
      b = (j / N) * 2 * Math.PI;
    return [Math.sin(a) * Math.cos(b) * r, Math.cos(a) * r, Math.sin(a) * Math.sin(b) * r];
  };
  for (let i = 0; i < N; i++)
    for (let j = 0; j < N; j++)
      out.push(...at(i, j), ...at(i + 1, j), ...at(i + 1, j + 1), ...at(i, j), ...at(i + 1, j + 1), ...at(i, j + 1));
  return out;
}
function circles() {
  const out = [],
    turn = (k) => (k / 220) * 2 * Math.PI;
  const ring = (f, dashed) => {
    for (let k = 0; k < 220; k++) if (!dashed || k % 4 < 2) out.push(...f(turn(k)), ...f(turn(k + 1)));
  };
  for (let i = 1; i < 12; i++) {
    const a = (i / 12) * Math.PI;
    ring((b) => [Math.sin(a) * Math.cos(b) * R, Math.cos(a) * R, Math.sin(a) * Math.sin(b) * R], i % 2);
  }
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI;
    ring((b) => [Math.sin(b) * Math.cos(a) * R, Math.cos(b) * R, Math.sin(b) * Math.sin(a) * R], false);
  }
  return out;
}
/** dotted land, kept away from the two places where the templates stand */
function land() {
  const out = [],
    N = 26000;
  const height = (x, y, z) =>
    Math.sin(x * 0.19 + 1.3) * Math.cos(y * 0.23 - 0.6) +
    Math.sin(z * 0.21 + y * 0.12) * 0.9 +
    Math.sin(x * 0.51 + z * 0.43) * 0.35 +
    Math.cos(y * 0.6 - z * 0.37) * 0.25;
  for (let i = 0; i < N; i++) {
    const y = 1 - (2 * (i + 0.5)) / N,
      r = Math.sqrt(1 - y * y),
      a = i * 2.399963,
      p = [Math.cos(a) * r * R, y * R, Math.sin(a) * r * R];
    if (Math.acos(Math.min(1, Math.abs(p[2]) / R)) * R > 23 && height(...p) > 0.35) out.push(...p);
  }
  return out;
}
function orbits() {
  const out = [];
  for (const [r, tx, tz] of [
    [R * 1.13, 0.5, 0.2],
    [R * 1.2, -0.75, 0.5],
    [R * 1.17, 1.25, -0.3],
  ])
    for (let k = 0; k < 300; k++) {
      const a = (k / 300) * 2 * Math.PI,
        x = Math.cos(a) * r,
        z = Math.sin(a) * r,
        y = -z * Math.sin(tx);
      out.push(x * Math.cos(tz) - y * Math.sin(tz), x * Math.sin(tz) + y * Math.cos(tz), z * Math.cos(tx));
    }
  return out;
}

/**
 * canvas and tags are elements of the same size; scene is the address of scene.bin (gzip).
 * pick(id) is called when a template's label is clicked; without it the planet turns that template to the front.
 * words: names of the templates by id in another language, and `turn`, the hint on a label.
 */
export function planet(canvas, tags, scene, pick, words = {}) {
  const gl = canvas.getContext('webgl', { antialias: true, alpha: true, premultipliedAlpha: true });
  if (!gl) return { stop() {} };
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const shader = (type, text) => {
    const s = gl.createShader(type);
    gl.shaderSource(s, text);
    gl.compileShader(s);
    return s;
  };
  const program = gl.createProgram();
  gl.attachShader(program, shader(gl.VERTEX_SHADER, VERTEX));
  gl.attachShader(program, shader(gl.FRAGMENT_SHADER, FRAGMENT));
  gl.bindAttribLocation(program, 0, 'p');
  gl.linkProgram(program);
  gl.useProgram(program);
  gl.enableVertexAttribArray(0);
  const U = Object.fromEntries(['m', 'v', 'bend', 'side', 'size', 'col'].map((n) => [n, gl.getUniformLocation(program, n)]));

  const parts = [];
  const add = (data, mode, o) => {
    const b = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, b);
    gl.bufferData(gl.ARRAY_BUFFER, data instanceof Float32Array ? data : new Float32Array(data), gl.STATIC_DRAW);
    parts.push({ b, n: data.length / 3, mode, ...o });
  };
  add(ball(), gl.TRIANGLES, { solid: true });
  add(circles(), gl.LINES, { col: [1, 1, 1, 0.42] });
  add(land(), gl.POINTS, { col: [1, 1, 1, 0.75], size: 1.9 });
  add(orbits(), gl.POINTS, { col: [1, 1, 1, 0.6], size: 1.7 });

  let spin = -0.35,
    tilt = -0.72,
    speed = 0,
    drag = null,
    goal = null,
    rest = 0,
    on = true,
    dead = false,
    last = 0;
  const matrix = () => {
    const a = Math.cos(spin),
      b = Math.sin(spin),
      e = Math.cos(tilt),
      f = Math.sin(tilt);
    return [a, f * b, -e * b, 0, e, f, b, -f * a, e * a];
  };

  /** the templates stand on both sides of the planet; turn to the nearer copy */
  const turnTo = ([, , x, y]) => {
    const p = bend(x, y, 0);
    let best = null;
    for (const s of [1, -1]) {
      const a = Math.atan2(-p[0] * s, p[2] * s),
        d = Math.atan2(Math.sin(a - spin), Math.cos(a - spin));
      if (best === null || Math.abs(d) < Math.abs(best)) best = d;
    }
    goal = { spin: spin + best, tilt: Math.max(-1.1, Math.min(0.5, Math.atan2(p[1], Math.hypot(p[0], p[2])) - 0.5)) };
    speed = 0;
    wake();
  };
  const labels = SPOTS.map((s) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = words[s[0]] || s[1];
    b.title = pick ? 'ابدأ ماب من هذا القالب' : words.turn || 'لف الكوكب له';
    b.onclick = () => (pick ? pick(s[0]) : turnTo(s));
    tags.append(b);
    return b;
  });

  function draw() {
    const w = canvas.clientWidth,
      h = canvas.clientHeight,
      dpr = Math.min(devicePixelRatio || 1, 2);
    if (!w || dead) return;
    if (canvas.width !== Math.round(w * dpr)) canvas.width = Math.round(w * dpr);
    if (canvas.height !== Math.round(h * dpr)) canvas.height = Math.round(h * dpr);
    const k = Math.min(w, h * 0.98) / 2 / (R * 1.24),
      vx = (k * 2) / w,
      vy = (k * 2) / h,
      m = matrix();
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.DEPTH_TEST);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.uniformMatrix3fv(U.m, false, m);
    gl.uniform2f(U.v, vx, vy);
    for (const solid of [true, false])
      for (const L of parts) {
        if (!!L.solid !== solid) continue;
        gl.bindBuffer(gl.ARRAY_BUFFER, L.b);
        gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0);
        gl.uniform1f(U.bend, L.bent ? 1 : 0);
        gl.uniform1f(U.size, (L.size || 1) * dpr);
        if (solid) {
          gl.enable(gl.POLYGON_OFFSET_FILL);
          gl.polygonOffset(1.5, 4);
          gl.uniform4f(U.col, 0.02, 0.02, 0.02, 1);
        } else {
          gl.disable(gl.POLYGON_OFFSET_FILL);
          gl.uniform4f(U.col, ...L.col);
        }
        for (const s of L.bent ? [1, -1] : [1]) {
          gl.uniform1f(U.side, s);
          gl.drawArrays(L.mode, 0, L.n);
        }
      }
    SPOTS.forEach(([, , x, y, z], i) => {
      let q = null;
      for (const s of [1, -1]) {
        const p = bend(x, y, z),
          t = apply(m, [p[0] * s, p[1], p[2] * s]);
        if (!q || t[2] > q[2]) q = t;
      }
      const w1 = 1 - q[2] / 170,
        e = labels[i],
        front = q[2] > 9;
      e.style.opacity = front ? 1 : 0;
      e.style.visibility = front ? '' : 'hidden';
      e.style.transform = `translate(${(((q[0] * vx) / w1 + 1) / 2) * w}px,${((1 - (q[1] * vy) / w1) / 2) * h}px) translate(-50%,-100%)`;
    });
  }
  function loop(t) {
    if (!on || dead) return;
    const dt = Math.min(0.05, (t - last) / 1000);
    last = t;
    if (goal) {
      const k = 1 - Math.exp(-dt * 5);
      spin += (goal.spin - spin) * k;
      tilt += (goal.tilt - tilt) * k;
      if (Math.abs(goal.spin - spin) + Math.abs(goal.tilt - tilt) < 0.002) {
        goal = null;
        rest = t + 5000;
      }
    } else if (!drag) {
      spin += (still || t < rest ? 0 : dt * 0.075) + speed;
      speed *= 0.94;
    }
    draw();
    if (!still || drag || goal || Math.abs(speed) > 1e-4) requestAnimationFrame(loop);
  }
  const wake = () => {
    if (still) {
      last = performance.now();
      requestAnimationFrame(loop);
    }
  };

  canvas.onpointerdown = (e) => {
    drag = [e.clientX, e.clientY];
    goal = null;
    canvas.setPointerCapture(e.pointerId);
    wake();
  };
  canvas.onpointermove = (e) => {
    if (!drag) return;
    speed = (e.clientX - drag[0]) * 0.004;
    spin += speed;
    if (e.pointerType === 'mouse') tilt = Math.max(-1.2, Math.min(0.5, tilt + (e.clientY - drag[1]) * 0.004));
    drag = [e.clientX, e.clientY];
  };
  canvas.onpointerup = canvas.onpointercancel = () => {
    drag = null;
  };
  const seen = new IntersectionObserver(([e]) => {
    const was = on;
    on = e.isIntersecting;
    if (on && !was) {
      last = performance.now();
      requestAnimationFrame(loop);
    }
  });
  const size = new ResizeObserver(() => draw());
  seen.observe(canvas);
  size.observe(canvas);
  requestAnimationFrame(loop);

  (async () => {
    // four counts, then the points of white lines, orange lines, hidden faces and dust as 16 bit numbers
    const raw = await new Response((await fetch(scene)).body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
    if (dead) return;
    const n = new Int32Array(raw, 0, 4);
    let at = 16;
    const next = (count) => {
      const f = Float32Array.from(new Int16Array(raw, at, count * 3), (x) => x / 800);
      at += count * 6;
      return f;
    };
    const white = next(n[0]),
      orange = next(n[1]),
      faces = next(n[2]),
      dust = next(n[3]);
    add(faces, gl.TRIANGLES, { solid: true, bent: true });
    add(dust, gl.POINTS, { col: [1, 1, 1, 0.3], size: 1.3, bent: true });
    add(white, gl.LINES, { col: [1, 1, 1, 0.5], bent: true });
    add(orange, gl.LINES, { col: [1, 0.62, 0.12, 1], bent: true });
    draw();
  })().catch((e) => console.error(e));

  return {
    stop() {
      dead = true;
      seen.disconnect();
      size.disconnect();
      tags.replaceChildren();
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    },
  };
}
