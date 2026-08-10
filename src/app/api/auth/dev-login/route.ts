import { NextResponse, type NextRequest } from 'next/server';

import { DEV_LOGIN_ENABLED } from '@/lib/dev-login';
import { resolveOrigin, toSafeNextPath } from '@/lib/site-url';
import { createRouteClient } from '@/lib/supabase/server';

/**
 * 개발 전용 로그인 — Supabase 익명 로그인으로 세션을 만든다.
 *
 * 구조는 Google 로그인(`../login/route.ts`)과 같다. 브라우저는 이 주소로 POST 만 하고,
 * Supabase 와 이야기하는 일은 전부 서버에서 끝난다.
 *
 * 다른 점은 외부 제공자를 거치지 않는다는 것뿐이다. 세션·쿠키·`auth.users` 행·RLS 는
 * 모두 실제 로그인과 동일하게 동작한다.
 *
 * GET 이 아니라 POST 인 이유도 같다 — 링크 프리페치가 로그인을 실수로 시작하지 않게 한다.
 */
export async function POST(request: NextRequest) {
  // 프로덕션 빌드에서는 이 라우트가 없는 것처럼 군다. 401 이나 403 을 주면
  // "여기에 뭔가 있다" 는 사실을 알려주게 된다.
  if (!DEV_LOGIN_ENABLED) {
    return new NextResponse(null, { status: 404 });
  }

  const origin = resolveOrigin(request);

  const formData = await request.formData().catch(() => null);
  const next = toSafeNextPath(formData?.get('next'));

  let client;
  try {
    client = await createRouteClient();
  } catch {
    return NextResponse.redirect(`${origin}/login?error=not_configured`, { status: 303 });
  }

  const { supabase, applyCookies } = client;

  const { error } = await supabase.auth.signInAnonymously();

  if (error) {
    // 가장 흔한 원인은 대시보드에서 익명 로그인이 꺼져 있는 경우다.
    return NextResponse.redirect(`${origin}/login?error=dev_login_failed`, { status: 303 });
  }

  // 세션 쿠키를 리다이렉트 응답에 직접 실어 보낸다. 응답을 새로 만들면
  // 쿠키가 함께 나가지 않을 수 있어 명시적으로 옮긴다.
  return applyCookies(NextResponse.redirect(`${origin}${next}`, { status: 303 }));
}
