import { DEV_LOGIN_ENABLED } from '@/lib/dev-login';

import { LoginScreen } from './LoginScreen';

export const metadata = {
  title: '로그인 · 구로 맛집 지도',
};

type LoginPageProps = {
  /** Next.js 16 에서 searchParams 는 Promise 다. */
  searchParams: Promise<{ next?: string; error?: string }>;
};

/** FINAL · 04 로그인 페이지 (IxWZk). 화면은 LoginScreen, 여기서는 쿼리만 읽는다. */
export default async function LoginPage({ searchParams }: LoginPageProps) {
  const { next, error } = await searchParams;

  return <LoginScreen next={next} error={error} devLogin={DEV_LOGIN_ENABLED} />;
}
