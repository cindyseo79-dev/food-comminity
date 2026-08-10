import { NextResponse, type NextRequest } from 'next/server';

import { resolveOrigin, toSafeNextPath } from '@/lib/site-url';
import { createRouteClient } from '@/lib/supabase/server';

/**
 * Google 인증 후 되돌아오는 자리.
 *
 * 받은 authorization code를 서버에서 세션으로 교환하고, 그 결과를 HttpOnly 쿠키로
 * 심는다. 토큰이 브라우저 JS의 손에 닿지 않는 지점이 여기다.
 */
export async function GET(request: NextRequest) {
  const origin = resolveOrigin(request);
  const params = request.nextUrl.searchParams;

  // Google 동의 화면에서 취소한 경우 code 대신 error 가 온다.
  const oauthError = params.get('error');
  if (oauthError) {
    return NextResponse.redirect(`${origin}/login?error=${encodeURIComponent(oauthError)}`);
  }

  const code = params.get('code');
  if (!code) {
    return NextResponse.redirect(`${origin}/login?error=missing_code`);
  }

  let client;
  try {
    client = await createRouteClient();
  } catch {
    return NextResponse.redirect(`${origin}/login?error=not_configured`);
  }

  const { supabase, applyCookies } = client;

  const { error } = await supabase.auth.exchangeCodeForSession(code);
  if (error) {
    return NextResponse.redirect(`${origin}/login?error=exchange_failed`);
  }

  const next = toSafeNextPath(params.get('next'));
  return applyCookies(NextResponse.redirect(`${origin}${next}`));
}
