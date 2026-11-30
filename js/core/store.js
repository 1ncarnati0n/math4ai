// localStorage 래퍼. Node 테스트 환경에서는 메모리 저장소로 대체된다.
const KEY = 'mathapp:v1';
const mem = new Map();
const backend = typeof localStorage !== 'undefined'
  ? { get: k => localStorage.getItem(k), set: (k, v) => localStorage.setItem(k, v) }
  : { get: k => mem.get(k) ?? null, set: (k, v) => mem.set(k, v) };

function load() {
  try { return JSON.parse(backend.get(KEY)) ?? { skills: {}, reviews: {} }; }
  catch { return { skills: {}, reviews: {} }; }
}

export function getState() { return load(); }

export function update(fn) {
  const s = load();
  fn(s);
  backend.set(KEY, JSON.stringify(s));
  return s;
}

export function resetAll() { backend.set(KEY, JSON.stringify({ skills: {}, reviews: {} })); }
