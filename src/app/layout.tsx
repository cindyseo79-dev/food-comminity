import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Food Community",
  description: "음식으로 이어지는 사람들의 커뮤니티",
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
