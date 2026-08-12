'use client';

import Image from 'next/image';
import { useState } from 'react';

import { useInstallPrompt } from '@/lib/pwa/useInstallPrompt';

import { IosInstallSheet } from './IosInstallSheet';

/**
 * 배너 한 줄의 높이. 아이콘 44 + 위아래 여백 12 씩 = 68.
 * 아래 스페이서가 같은 값을 써야 하므로 상수로 묶어 둔다.
 */
const BANNER_HEIGHT = 'h-[68px]';

/** md 이상에서는 배너에 safe-area 패딩이 붙으므로 스페이서도 같이 커진다. */
const SPACER_HEIGHT = 'h-[68px] md:h-[calc(68px_+_env(safe-area-inset-bottom))]';

/**
 * 하단 설치 유도 띠배너.
 *
 * 디자인 시스템 컴포넌트를 쓰지 않는다 — 이 배너는 시안에 없는 브라우저 기능용 UI 이고,
 * 앱 안의 어떤 화면에도 속하지 않는다. 대신 색·타이포·반경·간격은 전부 토큰으로 맞춘다.
 * 가로 컨테이너 값(max-w-[1280px] px-4 md:px-6 lg:px-8)은 PageShell 과 같게 적었다.
 *
 * 배치: 모바일에서는 BottomNav(h-14 + pb-3 = 68px) 위에 얹고, md 이상에서는 BottomNav 가
 * 사라지므로 화면 하단에 붙인다. 홈 인디케이터를 피하려고 safe-area 를 더한다.
 */
export function InstallBanner() {
  const { decision, install, dismiss } = useInstallPrompt();
  const [guideOpen, setGuideOpen] = useState(false);
  const [installing, setInstalling] = useState(false);

  if (!decision.show) return null;

  async function handleInstall() {
    if (decision.show && decision.mode === 'guide') {
      setGuideOpen(true);
      return;
    }

    setInstalling(true);
    try {
      await install();
    } finally {
      setInstalling(false);
    }
  }

  return (
    <>
      {/*
        고정 배너가 덮는 만큼 문서 흐름에서 자리를 비워 둔다.
        이게 없으면 페이지 맨 아래 콘텐츠가 배너에 가려 읽히지 않는다 —
        스크롤을 끝까지 내려도 배너가 늘 그 위에 떠 있기 때문이다.
        높이가 BANNER_HEIGHT 로 고정이라(제목·부제는 truncate 라 줄바꿈이 없다) 값을 맞출 수 있다.
      */}
      <div aria-hidden="true" className={SPACER_HEIGHT} />

      <div
        // 하단 고정. BottomNav 는 z-20 이라 그보다 위에 와야 가려지지 않는다.
        //
        // bottom-[68px] 은 BottomNav 가 차지하는 높이다 — 바 h-14(56) + 컨테이너 pb-3(12).
        // md 이상에서는 BottomNav 가 숨으므로 화면 바닥에 붙이고, 그때만 홈 인디케이터를
        // 피하려고 safe-area 를 더한다. 모바일에서는 BottomNav 가 이미 그 아래를 덮는다.
        className="fixed inset-x-0 bottom-[68px] z-30 border-t border-border-default bg-background-elevated md:bottom-0 md:pb-[env(safe-area-inset-bottom)]"
      >
        <div
          className={`mx-auto flex w-full max-w-[1280px] items-center gap-3 px-4 md:px-6 lg:px-8 ${BANNER_HEIGHT}`}
        >
          <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-12 border border-border-default bg-background-default">
            <Image
              src="/brand/logo-mark.svg"
              alt=""
              fill
              sizes="44px"
              // 이미지 최적화를 거치지 않는다. Next 의 옵티마이저는 SVG 를 기본적으로 거부해
              // (dangerouslyAllowSVG 가 필요하다) /_next/image 가 400 을 준다. 벡터라 리사이즈로
              // 얻을 것도 없다. 이 플래그를 빼면 배너 아이콘이 깨진 이미지로 뜬다.
              unoptimized
              className="object-contain p-1.5"
            />
          </div>

          <div className="min-w-0 flex-1">
            <p className="truncate text-300 font-semibold leading-tight tracking-ds text-text-default">
              홈 화면에 추가하기
            </p>
            <p className="truncate text-200 leading-normal tracking-ds text-text-muted">
              앱처럼 한 번에 열 수 있어요
            </p>
          </div>

          <button
            type="button"
            onClick={handleInstall}
            disabled={installing}
            className="h-10 shrink-0 rounded-10 bg-background-brand px-4 text-200 font-semibold leading-tight tracking-ds text-text-on-brand transition-colors hover:bg-brand-700 disabled:bg-background-disabled disabled:text-text-disabled focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-border-focus"
          >
            {decision.mode === 'guide' ? '설치 방법' : '설치'}
          </button>

          <button
            type="button"
            onClick={dismiss}
            aria-label="설치 안내 닫기"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-10 text-text-muted transition-colors hover:bg-background-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-border-focus"
          >
            {/* 디자인 시스템 Icon 을 쓰지 않으므로 같은 lucide X 를 직접 그린다 (24px 기준). */}
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-5 w-5"
              aria-hidden="true"
            >
              <path d="M18 6 6 18" />
              <path d="m6 6 12 12" />
            </svg>
          </button>
        </div>
      </div>

      <IosInstallSheet open={guideOpen} onClose={() => setGuideOpen(false)} />
    </>
  );
}
