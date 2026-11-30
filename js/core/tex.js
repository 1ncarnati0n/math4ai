// LaTeX 문자열 헬퍼 (KaTeX auto-render가 $...$ 안에서 렌더링)
export const vec = (...xs) => `\\begin{bmatrix} ${xs.join(' \\\\ ')} \\end{bmatrix}`;
export const mat = (rows) => `\\begin{bmatrix} ${rows.map(r => r.join(' & ')).join(' \\\\ ')} \\end{bmatrix}`;
export const colored = (color, tex) => `\\color{${color}}{${tex}}`;
/** 색 있는 굵은 기호 (본문 HTML용) */
export const sym = (color, s) => `<b style="color:${color}">${s}</b>`;
/** 계수 표기: 1 → "", -1 → "-" */
export const coef = c => (c === 1 ? '' : c === -1 ? '-' : String(c));
