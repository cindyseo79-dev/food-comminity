/**
 * 개발 전용 로그인 스위치.
 *
 * Google OAuth 설정이 막혀 있는 동안 로컬에서 기능을 검증하기 위한 통로다.
 * Supabase 익명 로그인(`signInAnonymously`)으로 진짜 세션을 만든다 — 가짜 쿠키를
 * 심는 게 아니라 `auth.users` 에 행이 생기고 RLS 도 그대로 적용된다. 그래서
 * 이 경로로 검증한 결과는 실제 로그인과 같은 값을 갖는다.
 *
 * 프로덕션에서는 반드시 꺼져야 한다. 켜진 채로 배포되면 누구나 버튼 한 번으로
 * 로그인된 세션을 얻는다. `next build` 는 NODE_ENV 를 production 으로 고정하므로
 * 배포 빌드에서는 이 값이 false 가 되고, 라우트도 404 를 돌려준다.
 *
 * Google 로그인이 정상화되면 이 파일과 `src/app/api/auth/dev-login/` 을 지우고
 * `LoginScreen` 의 devLogin 프로퍼티만 걷어내면 된다.
 */
export const DEV_LOGIN_ENABLED = process.env.NODE_ENV !== 'production';
