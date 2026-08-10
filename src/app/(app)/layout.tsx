import type { ReactNode } from 'react';

import { AppHeader, BottomNav } from '@/components/SiteNav';

/**
 * 앱 화면 공통 셸. 로그인 화면은 이 그룹 밖에 있어 내비게이션이 붙지 않는다.
 *
 * 모바일은 시안대로 하단 탭바, md 이상은 상단바로 바뀐다. 하단 탭바가 떠 있으므로
 * 콘텐츠 아래쪽에 탭바 높이(56)+여백만큼 패딩을 준다.
 */
export default function AppLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <AppHeader />
      <main className="flex-1 pb-24 md:pb-12">{children}</main>
      <BottomNav />
    </>
  );
}
