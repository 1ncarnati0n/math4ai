// C1-U8 적분의 응용 · 레슨 3: 회전체의 부피 (원판·와셔)
import { createGraph, COL, fmt } from '../../js/viz/graph.js';
import { createSpace } from '../../js/viz/space3d.js';
import { randInt, pick, shuffle } from '../../js/practice/engine.js';
import { terms } from '../../js/core/term.js';

const term = terms();
const num = s => { const t = String(s).trim(); return t.includes('/') ? t.split('/').reduce((a, b) => +a / +b) : parseFloat(t); };
const near = (v, tol = 1e-6) => s => Math.abs(num(s) - v) <= tol;
const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
const fracStr = (n, d) => { const k = gcd(n, d) * Math.sign(d); return d / k === 1 ? String(n / k) : `${n / k}/${d / k}`; };
const fracTex = (n, d) => { const k = gcd(n, d) * Math.sign(d), N = n / k, D = d / k; return D === 1 ? String(N) : `${N < 0 ? '-' : ''}\\frac{${Math.abs(N)}}{${D}}`; };
const PI_NOTE = '<span class="muted">(부피를 $k\\pi$ 로 쓸 때 $k$ 를 입력, 분수 가능)</span>';

// 회전시킬 곡선들 (x축 둘레, 0 ≤ x ≤ b)
const SOL = [
  { name: 'y = √x', f: x => Math.sqrt(Math.max(0, x)) },
  { name: 'y = x/2 (원뿔)', f: x => x / 2 },
  { name: 'y = 1 + 0.5 sin 2x', f: x => 1 + 0.5 * Math.sin(2 * x) },
];
const vol = (f, b, n = 600) => { let s = 0; const h = b / n; for (let i = 0; i < n; i++) { const r = f((i + 0.5) * h); s += Math.PI * r * r * h; } return s; };

function solidUpdate(api) {
  const { THREE } = api, s = api.state, S = SOL[s.fn | 0], b = s.b, n = Math.round(s.n);
  if (!api.solid) { // 이 위젯 전용 그룹과 조명 (한 번만). three r155+ 는 물리 단위라 세기에 π 를 곱함
    api.solid = new THREE.Group();
    api.scene.add(api.solid, new THREE.AmbientLight(0xffffff, 0.55 * Math.PI));
    const sun = new THREE.DirectionalLight(0xffffff, 0.9 * Math.PI); sun.position.set(3, -6, 8); api.scene.add(sun);
  }
  const G = api.solid;
  for (const o of G.children.slice()) { G.remove(o); o.geometry?.dispose(); o.material?.dispose(); }
  const toX = m => { m.rotation.z = -Math.PI / 2; return m; }; // 로컬 y축(회전축) → x축
  // 옆면 곡선(프로필)
  const prof = [];
  for (let i = 0; i <= 80; i++) { const x = b * i / 80; prof.push(new THREE.Vector3(x, 0, S.f(x))); }
  G.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(prof), new THREE.LineBasicMaterial({ color: 0x3d7bd9 })));
  if (s.discs) {
    const dx = b / n;
    for (let i = 0; i < n; i++) {
      const r = Math.max(1e-3, S.f((i + 1) * dx));
      const m = toX(new THREE.Mesh(new THREE.CylinderGeometry(r, r, dx * 0.96, 40), new THREE.MeshLambertMaterial({ color: i % 2 ? 0xf08c1a : 0xf5a742 })));
      m.position.set((i + 0.5) * dx, 0, 0);
      G.add(m);
    }
  } else {
    const pts = [];
    for (let i = 0; i <= 80; i++) { const x = b * i / 80; pts.push(new THREE.Vector2(Math.max(1e-3, S.f(x)), x)); }
    G.add(toX(new THREE.Mesh(new THREE.LatheGeometry(pts, 60), new THREE.MeshLambertMaterial({ color: 0x3d7bd9, transparent: true, opacity: 0.75, side: THREE.DoubleSide }))));
  }
  const dx = b / n;
  let sum = 0;
  for (let i = 0; i < n; i++) { const r = S.f((i + 1) * dx); sum += Math.PI * r * r * dx; }
  const V = vol(S.f, b);
  api.readout(`${S.name}, 0 ≤ x ≤ ${fmt(b, 2)}<br>원판 ${n}개(오른쪽 끝 반지름) 부피의 합 ≈ <b>${fmt(sum, 4)}</b><br>정확한 부피 π∫f² dx = <b>${fmt(V, 4)}</b> (= ${fmt(V / Math.PI, 4)}π)<br><span class="muted">마우스로 끌어 회전, 휠로 확대</span>`);
}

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
      solution: `$\\pi\\left[\\frac{${c * c}x^3}{3} - \\frac{x^5}{5}\\right]_0^{${c}} = \\pi\\left(\\frac{${c ** 5}}{3} - \\frac{${c ** 5}}{5}\\right) = ${fracTex(N, 15)}\\pi$`,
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
      prompt: `$y = \\sqrt x$, $0 \\le x \\le b$ 를 $x$축 둘레로 회전시킨 입체의 부피가 $${fracTex(b0 * b0, 2)}\\pi$ 가 되도록 보라 점 $b$ 를 끄세요.`,
      mount: el => createGraph(el, { width: 380, height: 260, x: [-0.3, 4.6], y: [-2.4, 2.4],
        points: [{ id: 'b', x: 0.5, on: () => 0, color: COL.sec, draggable: true, min: 0, max: 4.5, snap: 0.5, label: 'b' }],
        draw: (g, s) => { const b = s.points.b.x, f = x => Math.sqrt(Math.max(0, x));
          g.fillBetween(f, x => -f(x), 0, b, 'rgba(55,114,187,0.15)'); g.fn(f, COL.f, 2.5); g.fn(x => -f(x), COL.f, 1.5, [5, 4]);
          return `부피 $= ${fmt(b * b / 2, 3)}\\pi$<br><span class="muted">점선은 회전한 뒤의 아래쪽 윤곽</span>`; } }),
      check: api => Math.abs(api.get().b ** 2 / 2 - T) < 1e-6,
      expected: { get: () => ({ b: b0 }) },
      hints: ['$V = \\pi\\int_0^b (\\sqrt x)^2\\,dx = \\pi\\int_0^b x\\,dx$', `$\\frac{b^2}{2} = ${fracTex(b0 * b0, 2)}$`],
      solution: `$\\pi\\frac{b^2}{2} = ${fracTex(b0 * b0, 2)}\\pi$ 이므로 $b = ${b0}$.`,
    };
  },
];

export default {
  id: 'c1u8-03',
  title: '회전체의 부피',
  skill: 'c1u8.volume',
  sections: [
    { kind: 'hook', title: '먼저 예측해 보기',
      html: `<p>곡선 $y = \\sqrt x$ 를 $x$축을 축으로 빙글 돌리면 나팔 모양 그릇이 생깁니다. 이 그릇의 부피를 구하려면 무엇을 잘게 잘라 더하면 될까요? 넓이를 직사각형으로 잘랐던 것을 떠올려 보세요. 이번에는 무엇으로 자를까요?</p>` },
    { kind: 'explore', title: '원판을 쌓아 입체 만들기',
      html: `<p>곡선과 구간 끝 $b$, 원판 개수 $n$ 을 바꿔 보세요. <b>원판 보기</b>를 끄면 매끈한 회전체가 나옵니다. 원판이 많아질수록 원판 부피의 합이 정확한 부피에 다가가는지 확인하세요. 마우스로 돌려 볼 수 있습니다.</p>`,
      mount: el => createSpace(el, { state: { fn: 0, n: 6, b: 4, discs: true }, update: solidUpdate,
        controls: `<label class="row">곡선 <select data-s="fn">${SOL.map((S, i) => `<option value="${i}">${S.name}</option>`).join('')}</select></label>
          <label class="row">b <input type="range" min="0.5" max="4" step="0.1" data-s="b"></label>
          <label class="row">n <input type="range" min="1" max="40" step="1" data-s="n"></label>
          <label class="row"><input type="checkbox" data-s="discs"> 원판 보기</label>` }) },
    { kind: 'explain', title: '핵심 아이디어',
      html: `<p class="big-idea">부피는 단면의 넓이를 적분한 것이다: $V = \\int_a^b A(x)\\,dx$. 곡선 $y = f(x)$ 를 $x$축 둘레로 돌리면 단면이 원이므로 $V = \\pi\\int_a^b f(x)^2\\,dx$ (${term('원판법', 'disk method')}).</p>
        <ul><li>두께 $dx$, 반지름 $f(x)$ 인 원판의 부피 $\\pi f(x)^2\\,dx$ 를 모두 더하는(적분하는) 것입니다. 리만 합의 직사각형이 원판으로 바뀌었을 뿐입니다.</li>
        <li>두 곡선 $f \\ge g \\ge 0$ 사이를 돌리면 가운데가 빈 ${term('와셔', 'washer')}가 되고 $V = \\pi\\int_a^b (f^2 - g^2)\\,dx$.</li>
        <li>$y$축 둘레로 돌릴 때는 $y$ 에 대해 적분하거나 원통 껍질법 $V = 2\\pi\\int x f(x)\\,dx$ 를 씁니다.</li></ul>` },
    { kind: 'example', title: '풀이 예제',
      steps: [
        '문제: $y = \\sqrt x$, $0 \\le x \\le 4$ 를 $x$축 둘레로 회전시킨 입체의 부피를 구하라.',
        '$x$ 에서의 단면: 반지름 $\\sqrt x$ 인 원, 넓이 $\\pi(\\sqrt x)^2 = \\pi x$.',
        '$V = \\int_0^4 \\pi x\\,dx = \\pi\\left[\\tfrac{x^2}{2}\\right]_0^4 = 8\\pi \\approx 25.13$.',
        '비교: 같은 반지름 2, 길이 4 인 원기둥은 $16\\pi$. 나팔 모양은 그 절반입니다.',
      ] },
    { kind: 'ai', level: 'link', title: 'AI 연결: 고차원에서의 부피',
      html: `<ul><li>단면을 쌓아 부피를 구하는 생각을 차원마다 반복하면 $n$차원 공의 부피를 얻습니다. 결과를 보면 차원이 커질수록 부피가 거의 전부 <b>껍질 근처</b>에 몰립니다. 고차원 가우시안 표본의 노름이 거의 일정한 것(“차원의 저주”)도 이 때문입니다.</li>
        <li>정규화 흐름에서 변환이 공간을 얼마나 늘이는지(야코비안 행렬식)는 "작은 부피 조각이 몇 배가 되는가"입니다. 이 레슨의 원판처럼 작은 조각의 부피를 더한다는 생각이 그 출발점입니다.</li></ul>` },
    { kind: 'rigor', title: '단면 공식(카발리에리)',
      html: `<p>입체를 $x$ 에 수직인 평면으로 자른 단면의 넓이가 연속함수 $A(x)$ 라 하자. $[a, b]$ 를 $n$ 등분하면 각 조각은 두께 $\\Delta x$, 단면 $A(x_i^*)$ 인 얇은 기둥으로 근사되고</p>
        $$V \\approx \\sum_{i=1}^n A(x_i^*)\\,\\Delta x \\ \\xrightarrow{n\\to\\infty}\\ \\int_a^b A(x)\\,dx$$
        <p>이것이 부피의 정의입니다. 따름 정리(${term('카발리에리의 원리', "Cavalieri's principle")}): 모든 높이에서 단면 넓이가 같은 두 입체는 부피가 같습니다. 원판법은 $A(x) = \\pi f(x)^2$ 인 특수한 경우입니다.</p>` },
  ],
  practice: { count: 6, generators },
};
