import { NextResponse, type NextRequest } from 'next/server';

import { loadProfile, updateProfile } from '@/lib/profile';
import { createRouteClient, readSessionUser } from '@/lib/supabase/server';

/**
 * 프로필 BFF.
 *
 * 브라우저가 아는 주소는 이 라우트뿐이다. Supabase 주소·키·버킷 이름은 전부 서버에 남고,
 * 화면은 여기로 JSON 과 FormData 만 주고받는다. 로그인 라우트와 같은 구조다.
 *
 * 인가 판단은 세션 쿠키를 검증한 결과(`readSessionUser`)로만 한다. 요청 본문에 실려 온
 * 사용자 id 는 쓰지 않는다 — 남의 프로필을 고칠 수 있는 길이 그 순간 열린다.
 */

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : '알 수 없는 오류가 발생했어요.';
}

/**
 * 로그인한 사용자의 프로필을 돌려준다.
 *
 * 읽기 전용인데도 Route 클라이언트를 쓰는 이유: 토큰 만료가 임박했다면 이 요청 중에
 * 갱신이 일어난다. `/api` 는 proxy 대상에서 빠져 있어(`proxy.ts` 의 matcher) 갱신된
 * 토큰을 쿠키에 실어줄 자리가 여기밖에 없다. 서버 컴포넌트용 클라이언트로 받으면
 * 갱신 결과가 버려지고 매 요청마다 같은 갱신을 반복하게 된다.
 */
export async function GET() {
  let client;
  try {
    client = await createRouteClient();
  } catch (error) {
    return NextResponse.json({ message: errorMessage(error) }, { status: 500 });
  }

  const { supabase, applyCookies } = client;

  const user = await readSessionUser(supabase);
  if (!user) {
    return applyCookies(NextResponse.json({ message: '로그인이 필요해요.' }, { status: 401 }));
  }

  try {
    const profile = await loadProfile(supabase, user);
    return applyCookies(NextResponse.json({ profile }));
  } catch (error) {
    return applyCookies(NextResponse.json({ message: errorMessage(error) }, { status: 500 }));
  }
}

/**
 * 닉네임·사진을 바꾼다.
 *
 * 파일이 함께 오므로 JSON 이 아니라 `multipart/form-data` 를 받는다.
 *   - `nickname`    : 문자열 (필수)
 *   - `image`       : 새 사진 (선택)
 *   - `removeImage` : 'true' 면 사진을 지우고 구글 계정 사진으로 되돌린다 (선택)
 */
export async function PATCH(request: NextRequest) {
  let client;
  try {
    client = await createRouteClient();
  } catch (error) {
    return NextResponse.json({ message: errorMessage(error) }, { status: 500 });
  }

  const { supabase, applyCookies } = client;
  const json = (body: unknown, status: number) =>
    applyCookies(NextResponse.json(body, { status }));

  const user = await readSessionUser(supabase);
  if (!user) {
    return json({ message: '로그인이 필요해요.' }, 401);
  }

  const formData = await request.formData().catch(() => null);
  if (!formData) {
    return json({ message: '요청 형식이 올바르지 않아요.' }, 400);
  }

  const image = formData.get('image');

  try {
    const result = await updateProfile(supabase, user, {
      nickname: formData.get('nickname'),
      image: image instanceof File ? image : null,
      removeImage: formData.get('removeImage') === 'true',
    });

    if (!result.ok) {
      return json({ message: result.message }, result.status);
    }

    return json({ profile: result.profile }, 200);
  } catch (error) {
    return json({ message: errorMessage(error) }, 500);
  }
}
