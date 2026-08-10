import { NextResponse, type NextRequest } from 'next/server';

import { resolveOrigin } from '@/lib/site-url';
import { createRouteClient } from '@/lib/supabase/server';

/**
 * 로그아웃.
 *
 * Supabase에 세션 폐기를 알리고, 그 과정에서 비워진 쿠키를 응답에 실어 보낸다.
 * 브라우저에서 쿠키를 지우는 방식이 아니라 서버가 만료시키는 방식이다.
 */
export async function POST(request: NextRequest) {
  const origin = resolveOrigin(request);

  let client;
  try {
    client = await createRouteClient();
  } catch {
    return NextResponse.redirect(`${origin}/login`, { status: 303 });
  }

  const { supabase, applyCookies } = client;
  await supabase.auth.signOut();

  return applyCookies(NextResponse.redirect(`${origin}/login`, { status: 303 }));
}
