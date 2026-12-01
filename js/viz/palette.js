// 시각화 색 (그릴링 Q7 합의): 주 곡선은 잉크, 강조는 Ely 파랑, 보조색은 차분한 주황·녹색·보라 3개.
// 테마(라이트/다크)는 페이지를 열 때 한 번 읽는다. 테마를 바꾸면 페이지가 새로고침된다(js/core/theme.js).
// 레슨에서는 색 이름 대신 이 토큰(또는 graph.js의 COL 역할)을 쓴다.
const dark = typeof document !== 'undefined' && document.documentElement.classList.contains('dark');
const L = { ink: '#141312', blue: '#3772bb', orange: '#c0692e', green: '#4f8a5b', violet: '#7a5ea8', gray: '#8a8784',
  bg: '#fcfaf7', grid: '#eeebe7', axis: '#a9a5a0', field: '#a9a5a0', node: '#eef3f9',
  inkSoft: 'rgba(20,19,18,0.10)', blueSoft: 'rgba(55,114,187,0.16)', orangeSoft: 'rgba(192,105,46,0.18)', greenSoft: 'rgba(79,138,91,0.18)', violetSoft: 'rgba(122,94,168,0.18)' };
const D = { ink: '#f4f2f0', blue: '#69a1e8', orange: '#e08a52', green: '#7fb48a', violet: '#a991d6', gray: '#86827e',
  bg: '#131110', grid: '#221f1d', axis: '#5b5854', field: '#6a6662', node: '#1b2330',
  inkSoft: 'rgba(244,242,240,0.12)', blueSoft: 'rgba(105,161,232,0.20)', orangeSoft: 'rgba(224,138,82,0.22)', greenSoft: 'rgba(127,180,138,0.22)', violetSoft: 'rgba(169,145,214,0.22)' };
export const P = dark ? D : L;
export const DARK = dark;
