'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

import {
  DISMISS_KEY,
  decideBanner,
  type BannerDecision,
  type InstallEnvironment,
} from './install-state';

/**
 * `beforeinstallprompt` 는 아직 표준이 아니라 lib.dom 에 타입이 없다.
 * 필요한 부분만 적어 둔다.
 */
type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
};

function readEnvironment(): InstallEnvironment {
  return {
    userAgent: navigator.userAgent,
    maxTouchPoints: navigator.maxTouchPoints,
    displayModeStandalone: window.matchMedia('(display-mode: standalone)').matches,
    // iOS 전용 비표준 속성.
    navigatorStandalone: (navigator as Navigator & { standalone?: boolean }).standalone === true,
  };
}

/** localStorage 는 사파리 프라이빗 모드 등에서 접근만 해도 던진다. 실패는 "기록 없음" 으로 본다. */
function readDismissedAt(): string | null {
  try {
    return window.localStorage.getItem(DISMISS_KEY);
  } catch {
    return null;
  }
}

function writeDismissedAt(value: number): void {
  try {
    window.localStorage.setItem(DISMISS_KEY, String(value));
  } catch {
    // 저장하지 못하면 이번 세션에만 숨는다. 배너를 못 닫는 것보다는 낫다.
  }
}

/**
 * 설치 배너의 상태와 동작.
 *
 * 서버 렌더 결과에는 배너가 없다. 설치 여부·플랫폼·닫은 기록은 모두 브라우저에만 있는
 * 정보라 서버에서는 어느 쪽으로 그려도 하이드레이션 뒤에 뒤집힌다. 처음엔 숨긴 상태로
 * 두고 마운트 후에 판정한다.
 */
export function useInstallPrompt() {
  const [decision, setDecision] = useState<BannerDecision>({ show: false, reason: 'unsupported' });
  const promptEvent = useRef<BeforeInstallPromptEvent | null>(null);

  const reevaluate = useCallback(() => {
    setDecision(
      decideBanner({
        environment: readEnvironment(),
        hasInstallPrompt: promptEvent.current !== null,
        dismissedAt: readDismissedAt(),
        now: Date.now(),
      }),
    );
  }, []);

  useEffect(() => {
    // 서비스워커가 있어야 beforeinstallprompt 가 발생한다 (public/sw.js 주석 참고).
    // 등록 실패는 치명적이지 않다 — 배너만 안 뜨고 앱은 그대로 동작한다.
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').catch(() => {});
    }

    function onBeforeInstallPrompt(event: Event) {
      // 기본 미니 인포바를 막고 우리 배너로 시점을 잡는다.
      event.preventDefault();
      promptEvent.current = event as BeforeInstallPromptEvent;
      reevaluate();
    }

    function onInstalled() {
      promptEvent.current = null;
      setDecision({ show: false, reason: 'installed' });
    }

    window.addEventListener('beforeinstallprompt', onBeforeInstallPrompt);
    window.addEventListener('appinstalled', onInstalled);
    reevaluate();

    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstallPrompt);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, [reevaluate]);

  /**
   * 설치 프롬프트를 띄운다. Android 계열에서만 의미가 있다.
   * @returns 사용자가 설치를 수락했는가
   */
  const install = useCallback(async () => {
    const event = promptEvent.current;
    if (!event) return false;

    await event.prompt();
    const { outcome } = await event.userChoice;

    // 이벤트는 한 번만 쓸 수 있다. 재사용하면 브라우저가 무시한다.
    promptEvent.current = null;

    if (outcome === 'accepted') {
      setDecision({ show: false, reason: 'installed' });
      return true;
    }

    // 거절했으면 배너는 남긴다. 프롬프트를 거절한 것이지 배너를 닫은 게 아니다.
    // 다만 이벤트를 잃었으므로 이제는 안내 모드로 내려간다.
    reevaluate();
    return false;
  }, [reevaluate]);

  const dismiss = useCallback(() => {
    writeDismissedAt(Date.now());
    setDecision({ show: false, reason: 'dismissed' });
  }, []);

  return { decision, install, dismiss };
}
