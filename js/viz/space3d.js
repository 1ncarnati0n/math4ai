// Space3D: Three.js 기반 3D 벡터 공간. 마우스로 회전/확대(OrbitControls).
// createSpace(root, { size, vectors:[{id, v:[x,y,z], color, label}], showSpan, controls, update(api) })
// 좌표 규약: 수학의 (x, y, z) → Three의 (x, z, -y)가 아니라, 카메라를 z-up으로 설정해 그대로 쓴다.
// Three.js는 브라우저에서만 동적으로 불러온다(Node 테스트에서 레슨 모듈을 import할 수 있도록).
import { P as PAL } from './palette.js';
export async function createSpace(root, opts) {
  const THREE = await import('three');
  const { OrbitControls } = await import('../../vendor/three/OrbitControls.js');
  const size = opts.size ?? 420;
  root.classList.add('viz');
  root.innerHTML = `<div class="space3d" style="width:${size}px;height:${size}px"></div>
    <div class="viz-controls">${opts.controls ?? ''}<div class="readout"></div></div>`;
  const host = root.querySelector('.space3d');

  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
  renderer.setSize(size, size);
  renderer.setClearColor(new THREE.Color(PAL.bg));
  host.append(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
  camera.up.set(0, 0, 1);
  camera.position.set(7, -9, 6);
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;

  // 축과 바닥 격자
  const grid = new THREE.GridHelper(8, 8, new THREE.Color(PAL.axis), new THREE.Color(PAL.grid));
  grid.rotation.x = Math.PI / 2;
  scene.add(grid);
  for (const [dir, col] of [[[1, 0, 0], PAL.axis], [[0, 1, 0], PAL.axis], [[0, 0, 1], PAL.axis]]) {
    const g = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(...dir.map(d => -4 * d)), new THREE.Vector3(...dir.map(d => 4 * d))]);
    scene.add(new THREE.Line(g, new THREE.LineBasicMaterial({ color: col })));
  }

  const dyn = new THREE.Group(); // 매 업데이트마다 다시 그리는 객체들
  scene.add(dyn);

  const api = {
    THREE, scene, root,
    clear() { dyn.children.slice().forEach(o => { dyn.remove(o); o.geometry?.dispose(); }); },
    arrow(v, color) {
      const vec = new THREE.Vector3(...v), len = vec.length();
      if (len < 1e-6) return;
      dyn.add(new THREE.ArrowHelper(vec.clone().normalize(), new THREE.Vector3(), len, new THREE.Color(color).getHex(), Math.min(0.35, len * 0.25), 0.18));
    },
    // span{a, b}: 두 벡터가 만드는 평면을 반투명 사각형으로 표시
    plane(a, b, color = PAL.blue, extent = 3) {
      const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b);
      const n = A.clone().cross(B);
      if (n.length() < 1e-6) return false;
      // 정규직교 기저로 큰 사각형
      const e1 = A.clone().normalize(), e2 = n.clone().cross(e1).normalize();
      const pts = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([s, t]) => e1.clone().multiplyScalar(s * extent).add(e2.clone().multiplyScalar(t * extent)));
      const geo = new THREE.BufferGeometry().setFromPoints([pts[0], pts[1], pts[2], pts[0], pts[2], pts[3]]);
      dyn.add(new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.3, side: THREE.DoubleSide, depthWrite: false })));
      return true;
    },
    lineThrough(v, color = PAL.blue, extent = 5) {
      const d = new THREE.Vector3(...v);
      if (d.length() < 1e-6) return;
      d.normalize().multiplyScalar(extent);
      const geo = new THREE.BufferGeometry().setFromPoints([d.clone().negate(), d]);
      dyn.add(new THREE.Line(geo, new THREE.LineBasicMaterial({ color, linewidth: 3 })));
    },
    point(v, color) {
      const m = new THREE.Mesh(new THREE.SphereGeometry(0.09), new THREE.MeshBasicMaterial({ color }));
      m.position.set(...v); dyn.add(m);
    },
    readout(html) { root.querySelector('.readout').innerHTML = html; },
    state: { ...(opts.state ?? {}) },
    refresh() { api.clear(); opts.update?.(api); },
  };

  root.querySelectorAll('[data-s]').forEach(el => {
    const key = el.dataset.s;
    if (el.type === 'checkbox') el.checked = !!api.state[key]; else el.value = api.state[key];
    el.addEventListener('input', () => { api.state[key] = el.type === 'checkbox' ? el.checked : parseFloat(el.value); api.refresh(); });
  });

  let alive = true;
  (function loop() {
    if (!alive || !root.isConnected) { renderer.dispose(); renderer.forceContextLoss(); return; } // 카드를 떠나면 WebGL 컨텍스트까지 놓는다
    controls.update(); renderer.render(scene, camera); requestAnimationFrame(loop);
  })();
  api.refresh();
  return api;
}
