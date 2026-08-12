import type { ReactNode } from 'react';

import { InstallBanner } from '@/components/pwa/InstallBanner';
import { AppHeader, BottomNav } from '@/components/SiteNav';

/**
 * 앱 화면 공통 셸. 로그인 화면은 이 그룹 밖에 있어 내비게이션이 붙지 않는다.
 *
 * 모바일은 시안대로 하단 탭바, md 이상은 상단바로 바뀐다. 하단 탭바가 떠 있으므로
 * 콘텐츠 아래쪽에 탭바 높이(56)+여백만큼 패딩을 준다.
 *
 * 설치 배너도 여기에 둔다. 로그인 화면에서 설치를 권하면 아직 앱을 보지도 못한 사람에게
 * 설치를 묻는 꼴이 된다. 배너는 설치 가능할 때만 나타나므로 평소 레이아웃에는 영향이 없다.
 */
export default function AppLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <AppHeader />
      <main className="flex-1 pb-24 md:pb-12">{children}</main>
      <InstallBanner />
      <BottomNav />
    </>
  );
}
