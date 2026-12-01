// 라이트/다크 테마. 페이지 <head>의 인라인 스크립트가 첫 페인트 전에 .dark 클래스를 붙이고,
// 이 모듈은 상단 바에 토글 버튼을 단다. 캔버스 위젯은 그릴 때 색을 정하므로 테마를 바꾸면 새로고침한다.
const KEY = 'mathapp:theme';
const SUN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M2 12h2m16 0h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';
const MOON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z"/></svg>';

export const isDark = () => typeof document !== 'undefined' && document.documentElement.classList.contains('dark');

if (typeof document !== 'undefined') {
  const header = document.querySelector('header.top');
  if (header && !header.querySelector('[data-theme-toggle]')) {
    const b = document.createElement('button');
    b.className = 'icon-btn'; b.dataset.themeToggle = '';
    b.title = isDark() ? '라이트 모드' : '다크 모드';
    b.setAttribute('aria-label', b.title);
    b.innerHTML = isDark() ? SUN : MOON;
    b.onclick = () => { try { localStorage.setItem(KEY, isDark() ? 'light' : 'dark'); } catch {} location.reload(); };
    header.append(b);
  }
}
