// C1-U8 적분의 응용 · 레슨 3: 회전체의 부피 (원판·와셔)
// 카드형(2026-12-01). 범위: x축 둘레의 원판법·와셔법과 "단면 넓이의 적분". 원통 껍질법은 예고만 한다.
import { createGraph, COL, fmt } from '../../js/viz/graph.js';
import { createSpace } from '../../js/viz/space3d.js';
import { P as PAL } from '../../js/viz/palette.js';
import { randInt, pick, shuffle } from '../../js/practice/engine.js';
import { terms } from '../../js/core/term.js';

const term = terms();
const c = (col, s) => `<span style="color:${col}">${s}</span>`; // 그림 속 색과 같은 색으로 글자 칠하기
const num = s => { const t = String(s).trim(); return t.includes('/') ? t.split('/').reduce((a, b) => +a / +b) : parseFloat(t); };
const near = (v, tol = 1e-6) => s => Math.abs(num(s) - v) <= tol;
const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
const fracStr = (n, d) => { const k = gcd(n, d) * Math.sign(d); return d / k === 1 ? String(n / k) : `${n / k}/${d / k}`; };
const fracTex = (n, d) => { const k = gcd(n, d) * Math.sign(d), N = n / k, D = d / k; return D === 1 ? String(N) : `${N < 0 ? '-' : ''}\\frac{${Math.abs(N)}}{${D}}`; };
const r6 = x => +x.toFixed(6);
const PI_NOTE = '<span class="muted">(부피를 $k\\pi$ 로 쓸 때 $k$ 를 입력, 분수 가능)</span>';

// 회전시킬 곡선들 (x축 둘레, 0 ≤ x ≤ b)
const SOL = [
  { name: 'y = √x', f: x => Math.sqrt(Math.max(0, x)) },
  { name: 'y = x/2 (원뿔)', f: x => x / 2 },
  { name: 'y = 1 + 0.5 sin 2x', f: x => 1 + 0.5 * Math.sin(2 * x) },
];
const vol = (f, b, n = 600) => { let s = 0; const h = b / n; for (let i = 0; i < n; i++) { const r = f((i + 0.5) * h); s += Math.PI * r * r * h; } return s; };
const sqrtf = x => Math.sqrt(Math.max(0, x));

// ---------- 숫자로 먼저: y = √x, [0, 4] 를 원판 n개(오른쪽 끝 반지름)로 ----------
const discSum = n => { const h = 4 / n; let s = 0; for (let i = 1; i <= n; i++) s += sqrtf(i * h) ** 2 * h; return s; }; // π 를 뺀 계수
const NS = [1, 2, 8, 16, 100];
const discTable = `<table class="numtab">
  <tr><th>원판 개수 $n$</th>${NS.map(n => `<td>${n}</td>`).join('')}</tr>
  <tr><th>부피의 합 ($\\pi$ 의 몇 배)</th>${NS.map(n => `<td>${r6(discSum(n))}π</td>`).join('')}</tr>
  <tr><th>소수로</th>${NS.map(n => `<td>${fmt(Math.PI * discSum(n), 2)}</td>`).join('')}</tr></table>`;

// 옆에서 본 원판 계단: 곡선과 그 거울상, 원판 n개의 옆모습(직사각형)
function stairDraw(g, s) {
  const n = Math.round(s.n), h = 4 / n;
  for (let i = 1; i <= n; i++) { const r = sqrtf(i * h); g.rect((i - 1) * h, -r, h, 2 * r, PAL.orangeSoft, COL.df); }
  g.fn(sqrtf, COL.f, 2.5, null, 0, 4.4); g.fn(x => -sqrtf(x), COL.f, 1.5, [5, 4], 0, 4.4);
  return `원판 ${n}개, 두께 $\\Delta x = ${r6(h)}$<br>${c(COL.df, `원판 부피의 합 $= ${r6(discSum(n))}\\pi \\approx ${fmt(Math.PI * discSum(n), 3)}$`)}<br>
    <span class="muted">정확한 부피는 $8\\pi \\approx 25.133$</span>`;
}

// 단면 하나: x 에서 자른 원(옆에서 보면 납작한 타원)
function ellipse(g, cx, ry, rx, color, w = 2) {
  const N = 60;
  for (let i = 0; i < N; i++) {
    const t0 = 2 * Math.PI * i / N, t1 = 2 * Math.PI * (i + 1) / N;
    g.segment(cx + rx * Math.cos(t0), ry * Math.sin(t0), cx + rx * Math.cos(t1), ry * Math.sin(t1), color, w);
  }
}
function sliceDraw(g, s) {
  const x = s.points.x.x, r = sqrtf(x), dx = 0.25;
  g.fn(sqrtf, COL.f, 2.5, null, 0, 4.4); g.fn(x => -sqrtf(x), COL.f, 1.5, [5, 4], 0, 4.4);
  g.rect(x, -r, dx, 2 * r, PAL.orangeSoft);
  ellipse(g, x, r, 0.18, COL.df, 2);
  g.segment(x, 0, x, r, COL.tan, 3);
  g.segment(x, -r - 0.25, x + dx, -r - 0.25, COL.sec, 2.5);
  return `${c(COL.tan, `반지름 $f(x) = \\sqrt{${fmt(x, 2)}} = ${fmt(r, 3)}$`)}<br>
    ${c(COL.df, `단면(원)의 넓이 $\\pi f(x)^2 = ${fmt(x, 2)}\\pi$`)}<br>
    ${c(COL.sec, '두께 $dx$')}를 곱하면 얇은 원판 하나의 부피 $\\pi f(x)^2\\,dx$<br><span class="muted">점 x를 끌어 자르는 위치를 바꿔 보세요.</span>`;
}

// 와셔 단면: 바깥 원 R, 안쪽 원 r
function washerDraw(g, s) {
  const R = s.R, r = Math.min(s.r, R - 0.05);
  const top = q => x => Math.sqrt(Math.max(0, q * q - x * x)), bot = q => x => -Math.sqrt(Math.max(0, q * q - x * x));
  g.fillBetween(top(R), bot(R), -R, R, PAL.orangeSoft);
  g.fillBetween(top(r), bot(r), -r, r, PAL.bg);
  for (const [q, col] of [[R, COL.df], [r, COL.tan]]) { g.fn(top(q), col, 2.5, null, -q, q); g.fn(bot(q), col, 2.5, null, -q, q); }
  g.segment(0, 0, R * Math.cos(0.6), R * Math.sin(0.6), COL.df, 2); g.segment(0, 0, -r, 0, COL.tan, 2);
  return `${c(COL.df, `바깥 반지름 $R = ${fmt(R, 2)}$`)}, ${c(COL.tan, `안쪽 반지름 $r = ${fmt(r, 2)}$`)}<br>
    고리 넓이 $\\pi R^2 - \\pi r^2 = ${fmt(R * R - r * r, 3)}\\pi$<br>
    <span class="muted">비교: $\\pi(R - r)^2 = ${fmt((R - r) ** 2, 3)}\\pi$ (틀린 식)</span>`;
}

function solidUpdate(api) {
  const { THREE } = api, s = api.state, S = SOL[s.fn | 0], b = s.b, n = Math.round(s.n);
  if (!api.solid) { // 이 위젯 전용 그룹과 조명 (한 번만). three r155+ 는 물리 단위라 세기에 π 를 곱함
    api.solid = new THREE.Group();
    const white = new THREE.Color(1, 1, 1);
    api.scene.add(api.solid, new THREE.AmbientLight(white, 0.55 * Math.PI));
    const sun = new THREE.DirectionalLight(white, 0.9 * Math.PI); sun.position.set(3, -6, 8); api.scene.add(sun);
  }
  const G = api.solid, blue = new THREE.Color(PAL.blue), orange = new THREE.Color(PAL.orange), orange2 = new THREE.Color(PAL.orange).lerp(new THREE.Color(PAL.bg), 0.3);
  for (const o of G.children.slice()) { G.remove(o); o.geometry?.dispose(); o.material?.dispose(); }
  const toX = m => { m.rotation.z = -Math.PI / 2; return m; }; // 로컬 y축(회전축) → x축
  // 옆면 곡선(프로필)
  const prof = [];
  for (let i = 0; i <= 80; i++) { const x = b * i / 80; prof.push(new THREE.Vector3(x, 0, S.f(x))); }
  G.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(prof), new THREE.LineBasicMaterial({ color: blue })));
  if (s.discs) {
    const dx = b / n;
    for (let i = 0; i < n; i++) {
      const r = Math.max(1e-3, S.f((i + 1) * dx));
      const m = toX(new THREE.Mesh(new THREE.CylinderGeometry(r, r, dx * 0.96, 40), new THREE.MeshLambertMaterial({ color: i % 2 ? orange : orange2 })));
      m.position.set((i + 0.5) * dx, 0, 0);
      G.add(m);
    }
  } else {
    const pts = [];
    for (let i = 0; i <= 80; i++) { const x = b * i / 80; pts.push(new THREE.Vector2(Math.max(1e-3, S.f(x)), x)); }
    G.add(toX(new THREE.Mesh(new THREE.LatheGeometry(pts, 60), new THREE.MeshLambertMaterial({ color: blue, transparent: true, opacity: 0.75, side: THREE.DoubleSide }))));
  }
  const dx = b / n;
  let sum = 0;
  for (let i = 0; i < n; i++) { const r = S.f((i + 1) * dx); sum += Math.PI * r * r * dx; }
  const V = vol(S.f, b);
  api.readout(`${S.name}, 0 ≤ x ≤ ${fmt(b, 2)}<br>원판 ${n}개(오른쪽 끝 반지름) 부피의 합 ≈ <b>${fmt(sum, 4)}</b><br>정확한 부피 π∫f² dx = <b>${fmt(V, 4)}</b> (= ${fmt(V / Math.PI, 4)}π)<br><span class="muted">마우스로 끌어 회전, 휠로 확대</span>`);
}

// 카드에서 3D 위젯 띄우기. 카드를 넘기면 root가 떨어져 나가므로, 그때 WebGL 컨텍스트를 바로 놓아준다.
function mountSolid(el) {
  createSpace(el, { state: { fn: 0, n: 6, b: 4, discs: true }, update: solidUpdate,
    controls: `<label class="row">곡선 <select data-s="fn">${SOL.map((S, i) => `<option value="${i}">${S.name}</option>`).join('')}</select></label>
      <label class="row">b <input type="range" min="0.5" max="4" step="0.1" data-s="b"></label>
      <label class="row">n <input type="range" min="1" max="40" step="1" data-s="n"></label>
      <label class="row"><input type="checkbox" data-s="discs"> 원판 보기</label>` }).then(() => {
    const cv = el.querySelector('canvas');
    const t = setInterval(() => {
      if (el.isConnected) return;
      clearInterval(t);
      const gl = cv?.getContext('webgl2') ?? cv?.getContext('webgl');
      gl?.getExtension('WEBGL_lose_context')?.loseContext();
    }, 500);
  });
}

// 풀이 예제 2 그림: y = x 와 y = x² 사이를 x축 둘레로
function washerExDraw(g) {
  const fo = x => x, fi = x => x * x;
  g.fillBetween(fo, fi, 0, 1, PAL.blueSoft);
  g.fillBetween(x => -fi(x), x => -fo(x), 0, 1, PAL.inkSoft);
  g.fn(fo, COL.df, 2.5, null, 0, 1.2); g.fn(fi, COL.tan, 2.5, null, 0, 1.2);
  g.fn(x => -fo(x), COL.df, 1.5, [5, 4], 0, 1.2); g.fn(x => -fi(x), COL.tan, 1.5, [5, 4], 0, 1.2);
  const x = 0.6; g.segment(x, 0, x, fo(x), COL.df, 1.5, [2, 2]); g.segment(x + 0.02, 0, x + 0.02, fi(x), COL.tan, 3);
  return `${c(COL.df, '바깥 반지름 $R(x) = x$')}, ${c(COL.tan, '안쪽 반지름 $r(x) = x^2$')}<br><span class="muted">점선은 회전한 뒤의 아래쪽 윤곽입니다.</span>`;
}

// ---------- 연습 문제 ----------
const WHY = [ // [질문, 정답, 오답들, 해설]
  ['원판법에서 반지름 $f(x)$ 를 <b>제곱</b>하는 이유는?',
    '단면이 원이고, 원의 넓이가 $\\pi \\times (\\text{반지름})^2$ 이기 때문',
    ['부피는 3차원이라 무엇이든 제곱해야 하기 때문', '$f(x)$ 가 음수일 수 있어서 부호를 없애려고', '적분하면 차수가 하나 줄어들기 때문'],
    '$x$ 에서 자른 단면은 반지름 $f(x)$ 인 원이고 넓이는 $\\pi f(x)^2$ 입니다. 부피는 "단면 넓이 × 두께"를 더한 것이므로 $\\pi f(x)^2\\,dx$ 를 적분합니다.'],
  ['와셔의 넓이를 $\\pi(R - r)^2$ 가 아니라 $\\pi R^2 - \\pi r^2$ 로 계산해야 하는 이유는?',
    '고리 넓이는 큰 원에서 구멍(작은 원)을 뺀 것이기 때문',
    ['두 식은 항상 같은 값이기 때문', '$\\pi(R - r)^2$ 은 반지름이 음수가 될 수 있기 때문', '와셔는 두께가 없기 때문'],
    '고리는 "큰 원 − 작은 원"입니다. $\\pi(R - r)^2$ 은 반지름이 $R - r$ 인 작은 원 하나의 넓이라서 고리보다 훨씬 작습니다. 예: $R = 2, r = 1$ 이면 고리 $3\\pi$, 잘못된 식 $\\pi$.'],
  ['원판 $n$ 개로 근사한 부피가 $n \\to \\infty$ 일 때 정확한 부피가 되는 이유는?',
    '원판 부피의 합이 단면 넓이 $\\pi f(x)^2$ 의 리만 합이고, 리만 합의 극한이 정적분이기 때문',
    ['원판이 많아지면 각 원판의 부피가 0이 되기 때문', '원판의 개수가 무한하면 오차가 생기지 않는 것으로 약속했기 때문', '곡선이 직선으로 바뀌기 때문'],
    '$\\sum \\pi f(x_i)^2\\Delta x$ 는 함수 $\\pi f(x)^2$ 의 리만 합입니다. 넓이 단원에서 리만 합이 $\\Delta x \\to 0$ 일 때 정적분으로 수렴한 것과 같은 이유입니다.'],
  ['$x$축 둘레로 회전시킬 때 $x$ 에 대해 적분(세로로 썰기)하는 이유는?',
    '회전축에 수직으로 자르면 단면이 원(또는 고리)이 되어 넓이를 바로 쓸 수 있기 때문',
    ['$y$ 로 적분하는 것은 금지되어 있기 때문', '$x$ 로 적분하면 항상 값이 더 작기 때문', '곡선이 $y = f(x)$ 꼴이면 언제나 $dx$ 만 쓸 수 있기 때문'],
    '회전축($x$축)에 수직인 평면으로 자르면 단면의 중심이 축 위에 있어 원이 됩니다. 축과 평행하게 자르면 단면이 원이 아니어서 계산이 어렵습니다(원통 껍질법은 다른 방식으로 조각을 냅니다).'],
];

const generators = [
  rng => { // 원뿔: y = (r/h)x
    const r = randInt(rng, 1, 3), h = randInt(rng, 1, 6), N = r * r * h;
    return {
      kind: 'numeric', answer: N / 3, expected: fracStr(N, 3), check: near(N / 3),
      prompt: `$y = ${r === h ? "" : fracTex(r, h)}x$, $0 \\le x \\le ${h}$ 를 $x$축 둘레로 회전시킨 원뿔의 부피는? ${PI_NOTE}`,
      hints: ['$x$ 에서 자른 단면은 반지름 $f(x)$ 인 원판, 넓이 $\\pi f(x)^2$.', `$V = \\pi\\int_0^{${h}} \\frac{${r * r}}{${h * h}}x^2\\,dx$`],
      solution: `$\\pi\\cdot\\frac{${r * r}}{${h * h}}\\cdot\\frac{${h}^3}{3} = ${fracTex(N, 3)}\\pi$. 원뿔 공식 $\\frac13\\pi r^2h$ 와 같습니다.`,
    };
  },
  rng => { // y = x^n, 0 ≤ x ≤ b → π b^{2n+1}/(2n+1)
    const n = randInt(rng, 1, 3), b = n === 1 ? randInt(rng, 1, 3) : randInt(rng, 1, 2), N = b ** (2 * n + 1), D = 2 * n + 1;
    return {
      kind: 'numeric', answer: N / D, expected: fracStr(N, D), check: near(N / D),
      prompt: `$y = x${n > 1 ? `^${n}` : ''}$, $0 \\le x \\le ${b}$ 를 $x$축 둘레로 회전시킨 입체의 부피는? ${PI_NOTE}`,
      hints: ['원판법: $V = \\pi\\int_a^b f(x)^2\\,dx$', `$f(x)^2 = x^{${2 * n}}$`],
      solution: `$\\pi\\int_0^{${b}} x^{${2 * n}}\\,dx = \\pi\\cdot\\frac{${b}^{${2 * n + 1}}}{${D}} = ${fracTex(N, D)}\\pi$`,
    };
  },
  rng => { // 와셔: y = cx 와 y = x² 사이 → 2c⁵/15
    const c = randInt(rng, 1, 2), N = 2 * c ** 5;
    return {
      kind: 'numeric', answer: N / 15, expected: fracStr(N, 15), check: near(N / 15),
      prompt: `$y = ${c === 1 ? '' : c}x$ 와 $y = x^2$ 사이의 영역을 $x$축 둘레로 회전시킨 입체의 부피는? ${PI_NOTE}`,
      hints: [`교점 $x = 0, ${c}$. 바깥 반지름 $${c === 1 ? '' : c}x$, 안쪽 반지름 $x^2$ 인 와셔(가운데 구멍 난 원판)입니다.`, `$V = \\pi\\int_0^{${c}} \\big((${c === 1 ? '' : c}x)^2 - (x^2)^2\\big)\\,dx$`],
      solution: `$\\pi\\left[\\frac{${c === 1 ? '' : c * c}x^3}{3} - \\frac{x^5}{5}\\right]_0^{${c}} = \\pi\\left(\\frac{${c ** 5}}{3} - \\frac{${c ** 5}}{5}\\right) = ${fracTex(N, 15)}\\pi$`,
    };
  },
  rng => { // 공식 고르기: 원판 vs 와셔
    const washer = rng() < 0.5;
    const base = ['\\pi\\int_a^b f(x)^2\\,dx', '\\pi\\int_a^b \\big(f(x)^2 - g(x)^2\\big)\\,dx', '\\pi\\int_a^b \\big(f(x) - g(x)\\big)^2\\,dx', '2\\pi\\int_a^b f(x)\\,dx'];
    const order = shuffle(rng, [0, 1, 2, 3]), ans = String(order.indexOf(washer ? 1 : 0));
    return {
      kind: 'choice', choices: order.map(k => `$${base[k]}$`), answer: ans, expected: ans,
      prompt: washer ? '$[a, b]$ 에서 $f(x) \\ge g(x) \\ge 0$ 이다. 두 곡선 <b>사이</b>의 영역을 $x$축 둘레로 회전시킨 입체의 부피는?'
        : '$[a, b]$ 에서 $f(x) \\ge 0$ 이다. 곡선 $y = f(x)$ 와 $x$축 사이의 영역을 $x$축 둘레로 회전시킨 입체의 부피는?',
      hints: ['$x$ 에서 자른 단면의 넓이를 먼저 구하세요.', '구멍 난 원판(와셔)의 넓이 = 큰 원 − 작은 원 $= \\pi R^2 - \\pi r^2$ 이지 $\\pi(R - r)^2$ 이 아닙니다.'],
      solution: washer ? '단면은 바깥 반지름 $f$, 안쪽 반지름 $g$ 인 와셔이고 넓이는 $\\pi(f^2 - g^2)$ 입니다.' : '단면은 반지름 $f(x)$ 인 원판이고 넓이는 $\\pi f(x)^2$ 입니다.',
    };
  },
  rng => { // b 를 끌어 부피 맞추기: y = √x → V = πb²/2
    const b0 = randInt(rng, 1, 4), T = b0 * b0 / 2;
    return {
      kind: 'manipulate',
      prompt: `$y = \\sqrt x$, $0 \\le x \\le b$ 를 $x$축 둘레로 회전시킨 입체의 부피가 $${fracTex(b0 * b0, 2)}\\pi$ 가 되도록 점 $b$ 를 끄세요.`,
      mount: el => createGraph(el, { width: 380, height: 260, x: [-0.3, 4.6], y: [-2.4, 2.4],
        points: [{ id: 'b', x: 0.5, on: () => 0, color: COL.sec, draggable: true, min: 0, max: 4.5, snap: 0.5, label: 'b' }],
        draw: (g, s) => { const b = s.points.b.x, f = x => Math.sqrt(Math.max(0, x));
          g.fillBetween(f, x => -f(x), 0, b, PAL.blueSoft); g.fn(f, COL.f, 2.5); g.fn(x => -f(x), COL.f, 1.5, [5, 4]);
          return `부피 $= ${fmt(b * b / 2, 3)}\\pi$<br><span class="muted">점선은 회전한 뒤의 아래쪽 윤곽</span>`; } }),
      check: api => Math.abs(api.get().b ** 2 / 2 - T) < 1e-6,
      expected: { get: () => ({ b: b0 }) },
      hints: ['$V = \\pi\\int_0^b (\\sqrt x)^2\\,dx = \\pi\\int_0^b x\\,dx$', `$\\frac{b^2}{2} = ${fracTex(b0 * b0, 2)}$`],
      solution: `$\\pi\\frac{b^2}{2} = ${fracTex(b0 * b0, 2)}\\pi$ 이므로 $b = ${b0}$.`,
    };
  },
  rng => { // 여러 단계: y = s² − x² 와 x축 사이를 x축 둘레로 → 16 s⁵/15 π
    const s = randInt(rng, 1, 2), s2 = s * s, N = 16 * s ** 5;
    return {
      kind: 'numeric', answer: N / 15, expected: fracStr(N, 15), check: near(N / 15),
      prompt: `포물선 $y = ${s2} - x^2$ 과 $x$축으로 둘러싸인 영역을 $x$축 둘레로 회전시킨 입체(럭비공 모양)의 부피는? ${PI_NOTE}`,
      hints: [
        `1단계: 적분 구간은 포물선이 $x$축과 만나는 곳입니다. $${s2} - x^2 = 0$ 에서 $x = \\pm ${s}$.`,
        `2단계: 단면 넓이 $\\pi(${s2} - x^2)^2$ 를 전개하세요: $(${s2} - x^2)^2 = ${s2 * s2} - ${2 * s2}x^2 + x^4$.`,
        `3단계: 짝함수이므로 $2\\pi\\int_0^{${s}} (${s2 * s2} - ${2 * s2}x^2 + x^4)\\,dx$ 로 계산합니다.`,
      ],
      solution: `$2\\pi\\left[${s === 1 ? '' : s2 * s2}x - \\frac{${2 * s2}}{3}x^3 + \\frac{x^5}{5}\\right]_0^{${s}} = 2\\pi\\left(${s ** 5} - \\frac{${2 * s ** 5}}{3} + \\frac{${s ** 5}}{5}\\right) = 2\\pi\\cdot\\frac{${8 * s ** 5}}{15} = ${fracTex(N, 15)}\\pi$`,
    };
  },
  rng => { // "왜?" 개념 문제: 보기 순서를 섞고 정답 위치를 계산한다
    const [prompt, right, wrongs, why] = pick(rng, WHY);
    const choices = shuffle(rng, [right, ...wrongs]);
    const k = String(choices.indexOf(right));
    return { kind: 'choice', choices, answer: k, expected: k, prompt, hints: ['회전축에 수직으로 자른 단면이 어떤 도형인지, 그 넓이가 무엇인지 떠올리세요.'], solution: why };
  },
];

export default {
  id: 'c1u8-03',
  title: '회전체의 부피',
  skill: 'c1u8.volume',
  cards: [
    { tag: '생각해 보기', title: '나팔 모양 그릇의 부피',
      html: `<p>곡선 $y = \\sqrt x$ ($0 \\le x \\le 4$)를 $x$축을 축으로 빙글 돌리면 나팔 모양 그릇 같은 입체가 생깁니다. 이 입체에는 물이 얼마나 들어갈까요?</p>
        <p>원기둥이나 원뿔이라면 공식이 있습니다. 하지만 옆모습이 곡선인 입체에는 외워 둔 공식이 없습니다. 넓이를 구할 때 곡선 아래를 얇은 직사각형으로 잘랐던 것을 떠올려 보세요. 이번에는 무엇으로 잘라야 할까요?</p>` },

    { tag: '왜 필요한가', title: '썰면 단순해진다',
      html: `<p>무는 통째로는 모양이 복잡해도, 얇게 썬 한 조각은 거의 <b>납작한 원기둥</b>(동전 모양)이고 부피는 (원의 넓이) × (두께)입니다.</p>
        <p>그림의 ${c(COL.df, '주황 조각')} 하나가 회전체를 얇게 썬 원판을 옆에서 본 모습입니다.</p>`,
      mount: el => createGraph(el, { x: [-0.3, 4.6], y: [-2.4, 2.4], width: 480, height: 300,
        points: [{ id: 'x', x: 2.5, on: () => 0, color: COL.f, label: 'x', draggable: true, min: 0.2, max: 3.9 }],
        draw: sliceDraw }) },

    { tag: '왜 필요한가', title: '회전체의 단면은 언제나 원',
      html: `<p>회전체도 무와 마찬가지입니다. 회전축($x$축)에 수직으로 썰면 단면은 언제나 원입니다. 그 원의 반지름은 잘린 위치에서 곡선까지의 높이 $f(x)$ 입니다.</p>
        <p>앞 카드 그림의 ${c(COL.df, '주황 조각')}이 바로 반지름 $f(x)$, 두께 $dx$ 인 얇은 원판입니다. 부피는 (원의 넓이) × (두께) $= \\pi f(x)^2\\,dx$ 로 바로 계산됩니다.</p>` },

    { tag: '숫자로 먼저', title: '원판 몇 개로 어림하기',
      html: `<p>$[0, 4]$ 를 $n$ 등분해 원판 $n$ 개를 쌓아 봅니다. 각 원판의 두께는 $\\Delta x = \\frac4n$, 반지름은 각 칸 오른쪽 끝의 높이 $\\sqrt{x_i}$ 로 잡습니다. 원판 하나의 부피는 $\\pi(\\sqrt{x_i})^2\\,\\Delta x = \\pi x_i\\,\\Delta x$ 입니다.</p>
        ${discTable}
        <p>원판이 많아질수록 합이 줄어들며 어떤 값으로 모입니다. 오른쪽 끝을 반지름으로 썼으므로 원판은 늘 실제 입체보다 조금 튀어나와 있고, 그래서 합은 위에서부터 다가갑니다.</p>`,
      check: { kind: 'numeric', answer: 10, expected: '10',
        prompt: '표에서 빠진 $n = 4$ 일 때 원판 부피의 합은 $k\\pi$ 입니다. $k$ 는?',
        hint: '두께는 1이고, 반지름은 $\\sqrt1, \\sqrt2, \\sqrt3, \\sqrt4$ 입니다. 반지름의 제곱을 더하세요.',
        why: '$\\pi(1 + 2 + 3 + 4)\\cdot 1 = 10\\pi$. 표의 규칙 $16\\pi, 12\\pi, 10\\pi, 9\\pi, 8.5\\pi, \\dots$ 는 $8\\pi\\cdot\\frac{n+1}{n}$ 이고, $n$ 이 커지면 $8\\pi$ 로 갑니다.' } },

    { tag: '숫자로 먼저', title: '옆에서 본 원판 계단',
      html: `<p>원판들을 옆에서 보면 곡선과 그 거울상 사이를 채운 계단이 됩니다. 슬라이더로 원판 수를 늘려 보세요. 계단이 곡선에 달라붙을수록 ${c(COL.df, '원판 부피의 합')}은 $8\\pi$ 에 다가갑니다. 넓이 단원의 리만 합 그림과 똑같은 모습이고, 직사각형 대신 원판을 쌓았을 뿐입니다.</p>`,
      mount: el => createGraph(el, { x: [-0.3, 4.6], y: [-2.4, 2.4], width: 480, height: 300, state: { n: 4 },
        controls: '<label class="row">원판 수 <input type="range" min="1" max="40" step="1" data-s="n"><b data-out="n"></b></label>',
        draw: stairDraw }) },

    { tag: '직접 해 보기', title: '원판을 쌓아 입체 만들기',
      html: `<p>다음 카드에서는 원판을 3차원으로 쌓아 봅니다. 곡선과 구간 끝 $b$, 원판 개수 $n$ 을 바꿀 수 있고, 마우스로 끌면 돌려 볼 수 있습니다. <b>원판 보기</b>를 끄면 매끈한 ${c(COL.tan, '회전체')}가, 켜면 ${c(COL.df, '원판 더미')}가 보입니다.</p>
        <p>읽은 값에서 원판 합과 정확한 부피를 비교해 보세요. $n$ 이 커질수록 두 값의 차이가 줄어듭니다. "원뿔" 곡선을 고르면 원뿔 공식 $\\frac13\\pi r^2h$ 와 같은 값이 나오는지도 확인할 수 있습니다.</p>` },

    { tag: '직접 해 보기', title: '3차원으로 돌려 보기',
      html: `<p>$n$ 을 키우며 ${c(COL.df, '원판 합')}이 정확한 부피에 다가가는지 보세요.</p>`,
      mount: mountSolid },

    { tag: '일반화', title: '원판법의 식 읽기',
      html: `<p>곡선 $y = f(x)$ ($f \\ge 0$)와 $x$축 사이, $a \\le x \\le b$ 부분을 $x$축 둘레로 회전시킨 입체의 부피는 다음과 같습니다. 이것을 ${term('원판법', 'disk method')}이라고 부릅니다.</p>
        <p class="big-idea">$$V = \\int_a^b \\pi f(x)^2\\,dx$$</p>
        <p>"다음 단계"를 눌러 기호 하나하나가 그림의 어디에 해당하는지 읽어 봅시다(두 번째 카드의 그림을 떠올리세요).</p>`,
      steps: [
        `$x$: 칼로 자르는 위치. 회전축 위의 한 점입니다.`,
        `$f(x)$: 그 위치에서 곡선까지의 높이. 회전하면 이 높이가 단면 원의 ${c(COL.tan, '반지름')}이 됩니다.`,
        `$\\pi f(x)^2$: 단면 원의 ${c(COL.df, '넓이')}. 반지름을 제곱하는 이유는 원의 넓이가 $\\pi r^2$ 이기 때문입니다.`,
        `$dx$: 원판의 ${c(COL.sec, '두께')}. 그래서 $\\pi f(x)^2\\,dx$ 는 얇은 원판 하나의 부피입니다.`,
        '$\\int_a^b$: 이 원판들을 $a$ 부터 $b$ 까지 모두 더한다는 뜻입니다. 두께를 0으로 보내는 극한까지 포함해서요.',
      ] },

    { tag: '유도', title: '리만 합에서 적분으로',
      html: '<p>원판법의 식은 새로 외울 공식이 아니라, 넓이 단원의 리만 합 논리를 그대로 옮긴 것입니다. 한 단계씩 펼쳐 봅시다.</p>',
      steps: [
        '<b>1단계. 썰기.</b> $[a, b]$ 를 $n$ 등분합니다. 각 조각의 두께는 $\\Delta x = \\frac{b - a}{n}$ 입니다.',
        '<b>2단계. 조각 하나를 원판으로.</b> $i$ 번째 조각에서 점 $x_i$ 를 골라, 그 조각을 반지름 $f(x_i)$, 두께 $\\Delta x$ 인 원판으로 바꿉니다. 부피는 $\\pi f(x_i)^2\\,\\Delta x$.',
        '<b>3단계. 더하기.</b> 전체 부피의 근삿값은 $$V \\approx \\sum_{i=1}^{n} \\pi f(x_i)^2\\,\\Delta x.$$ 이 식은 함수 $A(x) = \\pi f(x)^2$ 의 리만 합입니다.',
        '<b>4단계. 극한.</b> $n \\to \\infty$ 이면 리만 합은 정적분으로 갑니다. $$V = \\int_a^b \\pi f(x)^2\\,dx.$$ 원판이 얇아질수록 실제 입체와의 차이(조각 가장자리의 작은 턱)가 사라지기 때문입니다.',
        '<b>핵심.</b> 실제로 쓴 사실은 "단면의 넓이가 $A(x)$ 이다"뿐입니다. 그래서 단면이 원이 아니어도 $V = \\int_a^b A(x)\\,dx$ 가 그대로 성립합니다. 뒤에서 이 점을 다시 씁니다.',
      ] },

    { tag: '유도', title: '원뿔 공식이 나오는 이유',
      html: `<p>밑면 반지름 $r$, 높이 $h$ 인 원뿔은 직선 $y = \\frac{r}{h}x$ ($0 \\le x \\le h$)를 $x$축 둘레로 돌린 것입니다. 꼭짓점이 원점, 밑면이 $x = h$ 에 놓입니다.</p>
        <p>원판법에 넣으면 $$V = \\int_0^h \\pi\\left(\\frac{r}{h}x\\right)^2 dx = \\frac{\\pi r^2}{h^2}\\int_0^h x^2\\,dx = \\frac{\\pi r^2}{h^2}\\cdot\\frac{h^3}{3} = \\frac13\\pi r^2 h.$$</p>
        <p>중학교에서 "원기둥의 $\\frac13$"이라고 외운 공식이, 단면 넓이가 $x^2$ 에 비례하고 $\\int_0^h x^2\\,dx = \\frac{h^3}{3}$ 이라는 데서 나온다는 것을 알 수 있습니다. 숫자 $\\frac13$ 은 적분에서 온 것입니다.</p>`,
      check: { kind: 'numeric', answer: 12, expected: '12',
        prompt: '밑면 반지름 3, 높이 4인 원뿔의 부피는 $k\\pi$ 입니다. $k$ 는?',
        hint: '$y = \\frac34x$, $0 \\le x \\le 4$ 를 돌린 것입니다. $\\frac13\\pi r^2h$ 에 넣어도 됩니다.',
        why: '$\\pi\\int_0^4 \\frac{9}{16}x^2\\,dx = \\pi\\cdot\\frac{9}{16}\\cdot\\frac{64}{3} = 12\\pi$. 공식으로도 $\\frac13\\pi\\cdot 9\\cdot 4 = 12\\pi$ 입니다.' } },

    { tag: '일반화', title: '가운데가 빈 입체: 와셔',
      html: `<p>이번에는 두 곡선 $f \\ge g \\ge 0$ 사이의 영역을 $x$축 둘레로 돌립니다. 이 영역은 $x$축에서 떨어져 있으므로, 돌리면 가운데에 구멍이 뚫린 입체가 됩니다.</p>
        <p>회전축에 수직으로 자른 단면은 이제 원이 아니라 가운데가 빈 고리, ${term('와셔', 'washer')}입니다. ${c(COL.df, '바깥 반지름')}은 바깥 곡선 $R = f(x)$, ${c(COL.tan, '안쪽 반지름')}은 안쪽 곡선 $r = g(x)$ 입니다. 고리의 넓이는 큰 원에서 구멍을 뺀 $\\pi R^2 - \\pi r^2$ 이므로</p>
        <p class="big-idea">$$V = \\int_a^b \\pi\\big(f(x)^2 - g(x)^2\\big)\\,dx$$</p>` },

    { tag: '일반화', title: '고리의 넓이',
      html: `<p>슬라이더로 두 반지름을 바꾸며, 고리 넓이와 흔히 하는 잘못된 계산 $\\pi(R - r)^2$ 을 비교해 보세요.</p>`,
      mount: el => createGraph(el, { x: [-2.8, 2.8], y: [-2.8, 2.8], width: 320, height: 320, state: { R: 2, r: 1 },
        controls: `<label class="row">R <input type="range" min="0.5" max="2.6" step="0.1" data-s="R"><b data-out="R"></b></label>
          <label class="row">r <input type="range" min="0" max="2.5" step="0.1" data-s="r"><b data-out="r"></b></label>`,
        draw: washerDraw }) },

    { tag: '일반화', title: '와셔 단면의 넓이',
      html: '<p>앞 카드에서 본 두 계산 가운데 어느 쪽이 고리의 넓이인지 숫자로 확인해 봅시다.</p>',
      check: { kind: 'choice', answer: 1, expected: '1',
        choices: ['$\\pi$', '$3\\pi$', '$4\\pi$', '$5\\pi$'],
        prompt: '바깥 반지름 $R = 2$, 안쪽 반지름 $r = 1$ 인 고리(와셔 단면)의 넓이는?',
        hint: '큰 원의 넓이에서 구멍의 넓이를 빼세요.',
        why: '$\\pi\\cdot 2^2 - \\pi\\cdot 1^2 = 4\\pi - \\pi = 3\\pi$. $\\pi(2 - 1)^2 = \\pi$ 로 계산하면 반지름 1인 작은 원 하나의 넓이밖에 되지 않습니다.' } },

    { tag: '일반화', title: '단면이 원이 아니어도',
      html: `<p>유도의 마지막 단계에서 본 것처럼, 부피에 필요한 것은 단면의 넓이 $A(x)$ 뿐입니다. $$V = \\int_a^b A(x)\\,dx$$</p>
        <p>예를 들어 밑면이 한 변 $s$ 인 정사각형이고 높이가 $h$ 인 사각뿔을 꼭짓점에서부터 $x$ 만큼 떨어진 곳에서 자르면, 단면은 한 변이 $\\frac{s}{h}x$ 인 정사각형입니다(닮음). 넓이는 $A(x) = \\frac{s^2}{h^2}x^2$ 이고</p>
        <p>$$V = \\int_0^h \\frac{s^2}{h^2}x^2\\,dx = \\frac{s^2}{h^2}\\cdot\\frac{h^3}{3} = \\frac13 s^2 h.$$</p>
        <p>원뿔과 똑같이 "밑넓이 × 높이 × $\\frac13$"이 나옵니다. 둘 다 단면이 꼭짓점에서의 거리의 제곱에 비례하기 때문입니다.</p>`,
      check: { kind: 'numeric', answer: 15, expected: '15',
        prompt: '밑면이 한 변 3인 정사각형이고 높이가 5인 사각뿔의 부피는?',
        hint: '$\\frac13 s^2h$ 에 $s = 3$, $h = 5$ 를 넣으세요.',
        why: '$A(x) = \\frac{9}{25}x^2$ 이므로 $V = \\frac{9}{25}\\cdot\\frac{125}{3} = 15$. 같은 밑넓이·높이의 직육면체 $45$ 의 $\\frac13$ 입니다.' } },

    { tag: '흔한 오해', title: '식을 세울 때의 오해',
      html: `<div class="note warn"><b>오해 1. "와셔의 넓이는 $\\pi(R - r)^2$ 이다"</b>
          고리는 큰 원에서 작은 원을 뺀 것이므로 $\\pi R^2 - \\pi r^2 = \\pi(R - r)(R + r)$ 입니다. $\\pi(R - r)^2$ 은 반지름이 고리의 폭인 작은 원의 넓이라서 항상 더 작습니다. 그래서 와셔법의 피적분함수는 $\\pi(f^2 - g^2)$ 이지 $\\pi(f - g)^2$ 이 아닙니다.</div>
        <div class="note warn"><b>오해 2. "$\\pi$ 는 적분이 끝난 뒤 아무 데나 붙이면 된다"</b>
          $\\pi$ 는 상수라 적분 밖으로 꺼낼 수 있는 것은 맞습니다. 하지만 빠뜨리기 쉬운 이유는 "넓이 공식에서 온다"는 것을 잊기 때문입니다. 단면이 정사각형이면 $\\pi$ 가 아예 없습니다. 언제나 "단면 넓이가 무엇인가"부터 적으세요.</div>` },

    { tag: '흔한 오해', title: '반지름과 회전축에 대한 오해',
      html: `<div class="note warn"><b>오해 3. "반지름은 늘 $f(x)$ 이다"</b>
          반지름은 <b>회전축에서 곡선까지의 거리</b>입니다. 축이 $x$축일 때만 $f(x)$ 입니다. 예를 들어 직선 $y = -1$ 둘레로 돌리면 반지름은 $f(x) + 1$ 이 됩니다. 축을 바꾸면 반지름부터 다시 세웁니다.</div>
        <div class="note warn"><b>오해 4. "$y$축 둘레로 돌려도 $\\int \\pi f(x)^2\\,dx$ 를 쓴다"</b>
          $y$축 둘레로 돌리면 $x$ 에서 세로로 자른 단면은 원이 아닙니다. 회전축에 수직으로 자르려면 $y$ 에 대해 적분해야 합니다($x$ 를 $y$ 의 함수로 고쳐 $\\pi\\int x(y)^2\\,dy$). 세로 띠를 축 둘레로 감아 원통 껍질로 보는 또 다른 방법(원통 껍질법)도 있는데, 다음 과정에서 다룹니다.</div>` },

    { tag: '풀이 예제', title: '나팔 모양 입체의 부피',
      html: '<p>문제: $y = \\sqrt x$, $0 \\le x \\le 4$ 를 $x$축 둘레로 회전시킨 입체의 부피를 구하라. 첫 카드의 질문에 답하는 문제입니다.</p>',
      steps: [
        '단면 확인: $x$ 에서 자르면 반지름 $\\sqrt x$ 인 원이고, 넓이는 $A(x) = \\pi(\\sqrt x)^2 = \\pi x$ 입니다. 제곱근이 제곱으로 사라져 적분이 쉬워졌습니다.',
        '적분: $V = \\int_0^4 \\pi x\\,dx = \\pi\\left[\\tfrac{x^2}{2}\\right]_0^4 = \\pi\\cdot\\tfrac{16}{2} = 8\\pi \\approx 25.13$.',
        '숫자 표와 비교: 원판 100개의 합이 $8.08\\pi$ 였고, $8\\pi$ 로 모이고 있었습니다. 맞습니다.',
        '감 잡기: 같은 반지름 2, 길이 4인 원기둥(나팔을 감싸는 통)의 부피는 $\\pi\\cdot 2^2\\cdot 4 = 16\\pi$ 입니다. 나팔은 그 정확히 절반입니다. 단면 넓이 $\\pi x$ 가 0부터 $4\\pi$ 까지 일정하게 늘기 때문에 평균 단면이 최댓값의 절반이기 때문입니다.',
      ] },

    { tag: '풀이 예제', title: '두 곡선 사이를 돌리기',
      html: '<p>문제: $y = x$ 와 $y = x^2$ 사이의 영역을 $x$축 둘레로 회전시킨 입체의 부피를 구하라.</p>',
      mount: el => createGraph(el, { x: [-0.2, 1.3], y: [-1.2, 1.2], width: 360, height: 280, draw: washerExDraw }),
      steps: [
        '교점: $x = x^2$ 에서 $x(x - 1) = 0$, 즉 $x = 0, 1$. 적분 구간은 $[0, 1]$ 입니다.',
        '위아래: $0 \\lt x \\lt 1$ 에서 $x \\gt x^2$ (예: $x = 0.5$ 이면 $0.5 \\gt 0.25$). 그래서 바깥 반지름 $R = x$, 안쪽 반지름 $r = x^2$ 입니다.',
        '단면 넓이: $\\pi(R^2 - r^2) = \\pi(x^2 - x^4)$.',
        '적분: $V = \\pi\\int_0^1 (x^2 - x^4)\\,dx = \\pi\\left(\\tfrac13 - \\tfrac15\\right) = \\tfrac{2}{15}\\pi \\approx 0.419$.',
        '점검: 잘못된 식 $\\pi\\int_0^1 (x - x^2)^2\\,dx = \\pi\\left(\\tfrac13 - \\tfrac12 + \\tfrac15\\right) = \\tfrac{1}{30}\\pi$ 는 정답의 $\\frac14$ 밖에 되지 않습니다. 오해 1의 차이가 이만큼 큽니다.',
      ] },

    { tag: 'AI 연결', title: '고차원에서의 부피',
      html: `<p>이번 레슨의 아이디어는 "입체를 얇게 썰어 단면의 넓이를 더한다"였습니다. 이 생각을 한 차원씩 반복하면 3차원 공의 부피($\\frac43\\pi r^3$)에서 멈추지 않고 4차원, 100차원 공의 부피도 구할 수 있습니다.</p>
        <p>결과는 직관과 다릅니다. 차원이 커질수록 공의 부피는 거의 전부 <b>바깥 껍질 근처</b>에 몰립니다. 반지름 1인 공에서 반지름 0.99 안쪽이 차지하는 비율은 $0.99^d$ 인데, $d = 1000$ 이면 $0.99^{1000} \\approx 0.00004$ 입니다. 고차원 가우시안에서 뽑은 표본의 길이가 거의 일정하게 나오는 현상, 이른바 "차원의 저주"가 여기서 나옵니다.</p>
        <p>정규화 흐름 같은 생성 모델에서는 변환이 작은 부피 조각을 몇 배로 늘이는지(야코비안 행렬식)를 계산해 확률을 맞춥니다. "작은 조각의 부피를 더해 전체를 얻는다"는 이번 레슨의 생각이 그 출발점입니다.</p>` },
  ],
  extras: [
    { kind: 'rigor', title: '단면 공식(카발리에리)',
      html: `<p>입체를 $x$ 에 수직인 평면으로 자른 단면의 넓이가 연속함수 $A(x)$ 라 하자. $[a, b]$ 를 $n$ 등분하면 각 조각은 두께 $\\Delta x$, 단면 $A(x_i^*)$ 인 얇은 기둥으로 근사되고</p>
        $$V \\approx \\sum_{i=1}^n A(x_i^*)\\,\\Delta x \\ \\xrightarrow{n\\to\\infty}\\ \\int_a^b A(x)\\,dx$$
        <p>이것이 부피의 정의입니다. 따름 정리(${term('카발리에리의 원리', "Cavalieri's principle")}): 모든 높이에서 단면 넓이가 같은 두 입체는 부피가 같습니다. 원판법은 $A(x) = \\pi f(x)^2$ 인 특수한 경우입니다.</p>
        <p>원판 근사가 정말 수렴하는지도 확인할 수 있습니다. $f$ 가 $[x_{i-1}, x_i]$ 에서 최솟값 $m_i$, 최댓값 $M_i$ 를 가지면 그 조각은 반지름 $m_i$ 원판과 반지름 $M_i$ 원판 사이에 끼어 있습니다. 두 합의 차이 $\\sum \\pi(M_i^2 - m_i^2)\\Delta x$ 는 $f$ 가 연속이면 $n \\to \\infty$ 일 때 0으로 가므로(상합과 하합이 만나므로), 부피는 $\\int_a^b \\pi f^2\\,dx$ 로 하나로 정해집니다.</p>` },
  ],
  practice: { count: 7, generators },
};
