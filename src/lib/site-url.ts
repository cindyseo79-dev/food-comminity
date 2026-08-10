import type { NextRequest } from 'next/server';

/**
 * 이 앱이 브라우저에게 보이는 주소(origin)를 구한다.
 *
 * OAuth 콜백 주소를 만들 때 쓴다. 여기서 만든 값이 Supabase 대시보드의
 * Redirect URLs 허용 목록과 맞지 않으면, 로그인 후 주소창에 `?code=...` 가
 * 남은 채 홈으로 넘어가지 않는다.
 */
export function resolveOrigin(request: NextRequest): string {
  // 배포 환경에서 프록시 뒤에 있을 때를 대비해 명시 설정을 가장 먼저 본다.
  const configured = process.env.SITE_URL;
  if (configured) return configured.replace(/\/+$/, '');

  const forwardedHost = request.headers.get('x-forwarded-host');
  if (forwardedHost) {
    const protocol = request.headers.get('x-forwarded-proto') ?? 'https';
    return `${protocol}://${forwardedHost}`;
  }

  return request.nextUrl.origin;
}

/**
 * 로그인 후 돌아갈 내부 경로인지 확인한다.
 *
 * `//evil.com` 은 프로토콜 상대 URL이라 `/` 로 시작하지만 외부로 나간다.
 * 열린 리다이렉트를 막으려면 이 경우를 따로 걸러야 한다.
 */
export function toSafeNextPath(value: unknown): string {
  if (typeof value !== 'string') return '/';
  if (!value.startsWith('/') || value.startsWith('//')) return '/';
  return value;
}
