// Pyodide 코드 셀: AI★ 단원에서만 사용(ADR-0001). 첫 실행 때 CDN에서 Pyodide와 NumPy를 지연 로딩한다.
const PYODIDE_URL = 'https://cdn.jsdelivr.net/pyodide/v0.27.2/full/';
let pyPromise = null;

function loadPy(status) {
  if (pyPromise) return pyPromise;
  pyPromise = (async () => {
    status('Python 실행 환경을 불러오는 중… (처음 한 번, 약 10MB)');
    if (!window.loadPyodide) await new Promise((ok, err) => {
      const s = document.createElement('script'); s.src = PYODIDE_URL + 'pyodide.js'; s.onload = ok; s.onerror = () => err(new Error('Pyodide를 불러오지 못했습니다(인터넷 연결 필요).'));
      document.head.append(s);
    });
    const py = await window.loadPyodide({ indexURL: PYODIDE_URL });
    status('NumPy 불러오는 중…');
    await py.loadPackage('numpy');
    return py;
  })();
  pyPromise.catch(() => { pyPromise = null; });
  return pyPromise;
}

export function mountCodeCell(el, code) {
  el.innerHTML = `<div class="pycell">
    <textarea spellcheck="false">${code.trim().replace(/</g, '&lt;')}</textarea>
    <div class="row"><button class="primary" data-a="run">▶ 실행</button><button data-a="reset">원래 코드</button><span class="muted status"></span></div>
    <pre class="out"></pre></div>`;
  const ta = el.querySelector('textarea'), out = el.querySelector('.out'), status = t => (el.querySelector('.status').textContent = t);
  ta.rows = Math.min(18, code.trim().split('\n').length + 1);
  el.querySelector('[data-a=reset]').onclick = () => { ta.value = code.trim(); };
  el.querySelector('[data-a=run]').onclick = async () => {
    out.textContent = '';
    try {
      const py = await loadPy(status);
      status('실행 중…');
      py.setStdout({ batched: s => (out.textContent += s + '\n') });
      py.setStderr({ batched: s => (out.textContent += s + '\n') });
      await py.runPythonAsync(ta.value);
      status('완료');
    } catch (e) { out.textContent += String(e.message ?? e); status('오류'); }
  };
}
