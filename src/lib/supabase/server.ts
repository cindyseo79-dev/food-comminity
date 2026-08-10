import { createServerClient, type CookieOptions } from '@supabase/ssr';
import { cookies } from 'next/headers';
import type { NextResponse } from 'next/server';

import type { Database } from './database.types';

/**
 * BFF(Backend For Frontend) 패턴의 서버 전용 Supabase 클라이언트.
 *
 * 환경변수에 `NEXT_PUBLIC_` 접두사를 일부러 붙이지 않는다. 접두사가 붙으면 값이
 * 브라우저 번들에 그대로 들어가서 "브라우저는 Supabase를 모른다"는 BFF의 전제가
 * 깨진다. 같은 이유로 이 프로젝트에는 `createBrowserClient` 를 쓰는 파일이 없다.
 */

type PendingCookie = { name: string; value: string; options: CookieOptions };

/**
 * 스키마 타입이 붙은 서버 클라이언트.
 *
 * `database.types.ts` 를 물려서 `.from('profiles').select('image_path')` 의 오타가
 * 런타임이 아니라 빌드에서 잡히게 한다.
 */
export type SupabaseServerClient = ReturnType<typeof createServerClient<Database>>;

function readEnv() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_PUBLISHABLE_KEY;

  if (!url || !key) {
    throw new Error(
      'SUPABASE_URL / SUPABASE_PUBLISHABLE_KEY 가 없다. .env.example 을 .env.local 로 복사하고 값을 채운다.'
    );
  }

  return { url, key };
}

/** 예외를 던지면 안 되는 곳(proxy·헬스체크)에서 설정 여부만 확인한다. */
export function isSupabaseConfigured(): boolean {
  return Boolean(process.env.SUPABASE_URL && process.env.SUPABASE_PUBLISHABLE_KEY);
}

/**
 * Route Handler 전용 클라이언트.
 *
 * 세션 쿠키 변경분을 모아 두었다가 `applyCookies` 로 응답에 직접 붙인다.
 * 리다이렉트 응답을 새로 만들면 쿠키가 함께 실려 나가지 않을 수 있어, 암묵적으로
 * 기대하지 않고 명시적으로 옮긴다.
 */
export async function createRouteClient() {
  const { url, key } = readEnv();
  const cookieStore = await cookies();
  const pending: PendingCookie[] = [];

  const supabase = createServerClient<Database>(url, key, {
    cookies: {
      getAll: () => cookieStore.getAll(),
      setAll: (cookiesToSet) => {
        pending.push(...cookiesToSet);
      },
    },
  });

  return {
    supabase,
    applyCookies<T extends NextResponse>(response: T): T {
      for (const { name, value, options } of pending) {
        response.cookies.set(name, value, options);
      }
      return response;
    },
  };
}

/**
 * 서버 컴포넌트 전용 클라이언트.
 *
 * 서버 컴포넌트는 쿠키를 쓸 수 없으므로 `setAll` 을 비워 둔다.
 * 만료된 토큰 갱신은 `src/proxy.ts` 가 담당한다.
 */
export async function createReadOnlyClient() {
  const { url, key } = readEnv();
  const cookieStore = await cookies();

  return createServerClient<Database>(url, key, {
    cookies: {
      getAll: () => cookieStore.getAll(),
      setAll: () => {
        // 서버 컴포넌트에서는 쓸 수 없다. proxy 가 갱신한다.
      },
    },
  });
}

export type SessionUser = {
  id: string;
  email?: string;
  name?: string;
  avatarUrl?: string;
};

/**
 * 로그인한 사용자를 돌려준다. 로그인 상태가 아니면 null.
 *
 * `getSession()` 은 쿠키 값을 그대로 믿기 때문에 서버에서 인가 판단에 쓰면 안 된다.
 * `getClaims()` 는 JWT 서명을 검증한다.
 */
export async function getSessionUser(): Promise<SessionUser | null> {
  if (!isSupabaseConfigured()) return null;

  return readSessionUser(await createReadOnlyClient());
}

/**
 * 이미 만들어 둔 클라이언트로 로그인 사용자를 확인한다.
 *
 * Route Handler 는 쿠키를 다루는 클라이언트를 이미 들고 있다. 같은 요청 안에서
 * 클라이언트를 하나 더 만들면 세션 갱신 결과가 두 곳으로 갈릴 수 있어 분리해 두었다.
 */
export async function readSessionUser(
  supabase: SupabaseServerClient
): Promise<SessionUser | null> {
  const { data, error } = await supabase.auth.getClaims();

  if (error || !data?.claims) return null;

  const { claims } = data;
  const metadata = claims.user_metadata ?? {};

  return {
    id: claims.sub,
    email: claims.email,
    name: typeof metadata.full_name === 'string' ? metadata.full_name : undefined,
    avatarUrl: typeof metadata.avatar_url === 'string' ? metadata.avatar_url : undefined,
  };
}
