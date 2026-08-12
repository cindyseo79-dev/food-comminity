import type { Metadata, Viewport } from "next";
import "./globals.css";

import { APP_DESCRIPTION, APP_NAME, SURFACE_COLOR } from "@/lib/pwa/brand";
import { SPLASH_SCREENS } from "@/lib/pwa/splash-targets";

export const metadata: Metadata = {
  title: APP_NAME,
  description: APP_DESCRIPTION,
  // 홈 화면에서 실행할 때의 iOS 설정.
  //   title        — 아이콘 밑에 뜨는 이름. 없으면 <title> 전체가 잘려 들어간다.
  //   statusBarStyle — default 는 상태바를 흰 배경으로 그린다. 앱 배경이 크림이라
  //                    검은 글씨에 밝은 바탕인 default 가 가장 덜 튄다.
  //   startupImage — 스플래시. iOS 는 해상도가 정확히 맞는 항목만 쓰고,
  //                  없으면 빈 화면을 잠깐 보여준다. 목록은 생성 파일에서 가져온다.
  appleWebApp: {
    capable: true,
    title: APP_NAME,
    statusBarStyle: "default",
    startupImage: [...SPLASH_SCREENS],
  },
};

export const viewport: Viewport = {
  // Android 주소창·상태바 색. 매니페스트의 theme_color 와 같은 값이어야 설치 전후가 같다.
  themeColor: SURFACE_COLOR,
  // standalone 으로 띄웠을 때 노치·홈 인디케이터 영역까지 배경을 채운다.
  // 그 영역을 피하는 건 각 컴포넌트가 env(safe-area-inset-*) 로 한다.
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    // Geist 폰트 설정은 제거했다. 디자인 시스템 폰트는 tokens.css 의 @font-face 가
    // Pretendard Variable 을 로드하고 --font-sans 로 노출한다. next/font 를 쓰지 않는 이유는
    // Next.js 와 Storybook 이 public/ 을 같은 경로로 서빙해 소스를 하나로 유지할 수 있기 때문이다.
    <html
      lang="ko"
      className="h-full antialiased"
      // 브라우저 확장 프로그램이 하이드레이션 전에 <html>에 속성을 주입하는 경우가 있어
      // (예: data-hwp-extension) 이 엘리먼트의 속성 불일치만 무시한다. 자식에는 영향 없음.
      suppressHydrationWarning
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
