// KaTeX auto-render(CDN, 전역 renderMathInElement)로 $...$, $$...$$ 수식을 렌더링한다.
export function renderMath(el) {
  if (typeof window === 'undefined' || typeof window.renderMathInElement !== 'function') return;
  window.renderMathInElement(el, {
    delimiters: [{ left: '$$', right: '$$', display: true }, { left: '$', right: '$', display: false }],
    throwOnError: false, trust: true, strict: false,
  });
}
