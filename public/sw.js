/**
 * 설치 가능 조건을 채우기 위한 최소 서비스워커.
 *
 * Chrome 은 108(모바일)/112(데스크톱)부터 *메뉴를 통한 수동 설치*에서 서비스워커 요구를
 * 없앴지만, `beforeinstallprompt` 이벤트는 여전히 fetch 핸들러를 가진 서비스워커가
 * 등록돼 있을 때만 발생한다. 하단 띠배너의 "바로 설치"가 이 이벤트에 의존한다.
 * https://developer.chrome.com/blog/update-install-criteria
 *
 * 그래서 fetch 리스너를 달되 아무것도 하지 않는다. respondWith 를 부르지 않으면
 * 브라우저가 평소대로 네트워크에 나간다. 캐시를 쓰지 않으므로 오프라인 동작도,
 * 오래된 응답이 남는 문제도 생기지 않는다 — 오프라인 화면은 Chrome 기본값을 쓴다.
 *
 * 캐싱을 넣게 된다면 이 파일이 아니라 별도 전략 파일로 시작할 것. 여기에 조금씩
 * 덧붙이면 "설치용"이라는 이 파일의 존재 이유가 흐려진다.
 */

self.addEventListener('install', () => {
  // 새 워커를 기다리게 두지 않는다. 캐시가 없어 이전 버전과 충돌할 것도 없다.
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener('fetch', () => {
  // 의도적으로 비어 있다. 위 주석 참고.
});
