// 서비스 워커 등록(오프라인 지원). localhost/https에서만 동작한다.
if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}
