import { NextResponse, type NextRequest } from 'next/server';

import { resolveOrigin, toSafeNextPath } from '@/lib/site-url';
import { createRouteClient } from '@/lib/supabase/server';

/**
 * 로그인 시작 — BFF의 진입점.
 *
 * 브라우저가 아는 주소는 이 라우트뿐이다. Google 인증 URL을 만드는 일도,
 * Supabase 키를 쥐는 일도 전부 서버에서 끝난다. 브라우저는 302 응답만 받는다.
 *
 * GET이 아니라 POST인 이유: 링크를 눌러 들어오는 요청이나 브라우저의 링크
 * 프리페치가 로그인 흐름을 실수로 시작하지 않게 하려는 것이다.
 */
export async function POST(request: NextRequest) {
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

  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo: `${origin}/api/auth/callback?next=${encodeURIComponent(next)}`,
    },
  });

  if (error || !data.url) {
    return NextResponse.redirect(`${origin}/login?error=oauth_init`, { status: 303 });
  }

  // signInWithOAuth 가 PKCE code verifier 쿠키를 만든다. 콜백에서 code 교환에
  // 쓰이므로 이 리다이렉트 응답에 반드시 실어 보내야 한다.
  return applyCookies(NextResponse.redirect(data.url, { status: 303 }));
}
