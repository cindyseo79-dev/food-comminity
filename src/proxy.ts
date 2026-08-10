import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';

/**
 * Next.js 16의 proxy — 15까지의 middleware 가 이름을 바꾼 것이다.
 *
 * 두 가지 일을 한다.
 *   1. 만료가 임박한 세션 토큰을 갱신한다. 서버 컴포넌트는 쿠키를 쓸 수 없어서
 *      갱신할 수 있는 자리가 여기뿐이다.
 *   2. 로그인이 필요한 경로를 막는다.
 */

/** 로그인해야 볼 수 있는 경로. 접두사로 비교한다. */
const PROTECTED_PREFIXES = ['/my', '/restaurants/new'];

/**
 * 맛집 수정 화면. 접두사로는 걸러지지 않는다 — `/restaurants/<id>` 상세는 공개고
 * 그 아래 `/edit` 만 막아야 하는데, 접두사 목록에 `/restaurants` 를 넣으면
 * 상세까지 로그인 벽 뒤로 들어간다.
 */
const PROTECTED_PATTERNS = [/^\/restaurants\/[^/]+\/edit\/?$/];

function isProtected(pathname: string): boolean {
  const byPrefix = PROTECTED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );

  return byPrefix || PROTECTED_PATTERNS.some((pattern) => pattern.test(pathname));
}

function redirectToLogin(request: NextRequest, params: Record<string, string>) {
  const url = new URL('/login', request.url);
  for (const [key, value] of Object.entries(params)) {
    url.searchParams.set(key, value);
  }
  return NextResponse.redirect(url);
}

export async function proxy(request: NextRequest) {
  const supabaseUrl = process.env.SUPABASE_URL;
  const supabaseKey = process.env.SUPABASE_PUBLISHABLE_KEY;

  // 환경변수가 없으면 로그인 자체가 불가능하다. 공개 페이지는 그대로 통과시키고
  // 보호 경로만 막는다 — 설정이 없다는 이유로 보호가 조용히 풀리면 안 된다.
  if (!supabaseUrl || !supabaseKey) {
    return isProtected(request.nextUrl.pathname)
      ? redirectToLogin(request, { error: 'not_configured' })
      : NextResponse.next();
  }

  let response = NextResponse.next({ request });

  const supabase = createServerClient(supabaseUrl, supabaseKey, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (cookiesToSet) => {
        // 갱신된 토큰을 이번 요청(서버 컴포넌트가 읽을 값)과 응답(브라우저가 받을 값)
        // 양쪽에 반영해야 한다. 한쪽만 하면 다음 요청까지 옛 토큰이 남는다.
        for (const { name, value } of cookiesToSet) {
          request.cookies.set(name, value);
        }
        response = NextResponse.next({ request });
        for (const { name, value, options } of cookiesToSet) {
          response.cookies.set(name, value, options);
        }
      },
    },
  });

  // getSession() 이 아니라 getClaims() 다. getSession() 은 쿠키 값을 검증 없이
  // 믿기 때문에 인가 판단에 쓰면 안 된다.
  const { data } = await supabase.auth.getClaims();

  if (!data?.claims && isProtected(request.nextUrl.pathname)) {
    return redirectToLogin(request, { next: request.nextUrl.pathname });
  }

  return response;
}

export const config = {
  matcher: [
    /*
     * 세션 갱신이 필요 없는 요청은 제외한다.
     * - api: BFF 라우트가 쿠키를 직접 다루므로 끼어들지 않는다.
     * - _next/static, _next/image, 이미지 파일: 인증과 무관하다.
     */
    '/((?!api|_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
};
