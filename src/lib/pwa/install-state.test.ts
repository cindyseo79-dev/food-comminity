import { describe, expect, it } from 'vitest';

import { DISMISS_WINDOW_MS, decideBanner, type InstallEnvironment } from './install-state';

const UA = {
  androidChrome:
    'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Mobile Safari/537.36',
  iphoneSafari:
    'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1',
  iphoneChrome:
    'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/126.0.0.0 Mobile/15E148 Safari/604.1',
  // iPadOS 13 부터 아이패드는 자신을 맥으로 소개한다. UA 만으로는 맥과 구분되지 않는다.
  ipadSafari:
    'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Safari/605.1.15',
  macSafari:
    'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Safari/605.1.15',
};

function environment(overrides: Partial<InstallEnvironment> = {}): InstallEnvironment {
  return {
    userAgent: UA.androidChrome,
    maxTouchPoints: 5,
    displayModeStandalone: false,
    navigatorStandalone: false,
    ...overrides,
  };
}

const NOW = Date.UTC(2026, 7, 12, 3, 0, 0);

function decide(overrides: Parameters<typeof decideBanner>[0] extends infer T ? Partial<T> : never) {
  return decideBanner({
    environment: environment(),
    hasInstallPrompt: false,
    dismissedAt: null,
    now: NOW,
    ...overrides,
  });
}

describe('decideBanner — 이미 설치된 경우', () => {
  it('standalone 으로 실행 중이면 숨긴다', () => {
    const result = decide({
      environment: environment({ displayModeStandalone: true }),
      hasInstallPrompt: true,
    });

    expect(result).toEqual({ show: false, reason: 'installed' });
  });

  it('iOS 의 navigator.standalone 도 설치된 것으로 본다', () => {
    const result = decide({
      environment: environment({ userAgent: UA.iphoneSafari, navigatorStandalone: true }),
    });

    expect(result).toEqual({ show: false, reason: 'installed' });
  });
});

describe('decideBanner — 닫은 기록', () => {
  it('7일이 지나지 않았으면 숨긴다', () => {
    const result = decide({
      hasInstallPrompt: true,
      dismissedAt: String(NOW - DISMISS_WINDOW_MS + 1000),
    });

    expect(result).toEqual({ show: false, reason: 'dismissed' });
  });

  it('정확히 7일이 지나면 다시 보여준다', () => {
    const result = decide({
      hasInstallPrompt: true,
      dismissedAt: String(NOW - DISMISS_WINDOW_MS),
    });

    expect(result).toEqual({ show: true, mode: 'prompt' });
  });

  it('숫자로 읽을 수 없는 값은 기록이 없는 것으로 친다', () => {
    const result = decide({ hasInstallPrompt: true, dismissedAt: 'null' });

    expect(result).toEqual({ show: true, mode: 'prompt' });
  });

  it('미래 시각이 저장돼 있어도 창을 벗어나면 다시 보여준다', () => {
    // 기기 시계를 되돌린 경우. 기록에 갇혀 영영 안 뜨는 상태를 만들지 않는다.
    const result = decide({
      hasInstallPrompt: true,
      dismissedAt: String(NOW + DISMISS_WINDOW_MS * 2),
    });

    expect(result).toEqual({ show: true, mode: 'prompt' });
  });
});

describe('decideBanner — Android', () => {
  it('beforeinstallprompt 를 받았으면 즉시 설치 모드로 보여준다', () => {
    expect(decide({ hasInstallPrompt: true })).toEqual({ show: true, mode: 'prompt' });
  });

  it('이벤트를 받지 못했으면 보여주지 않는다', () => {
    // 눌러도 아무 일 없는 배너를 띄우느니 안 띄운다.
    expect(decide({ hasInstallPrompt: false })).toEqual({ show: false, reason: 'unsupported' });
  });
});

describe('decideBanner — iOS', () => {
  it('iPhone Safari 는 이벤트가 없어도 안내 모드로 보여준다', () => {
    const result = decide({ environment: environment({ userAgent: UA.iphoneSafari }) });

    expect(result).toEqual({ show: true, mode: 'guide' });
  });

  it('맥으로 위장한 iPad 도 터치 지점 수로 가려낸다', () => {
    const result = decide({
      environment: environment({ userAgent: UA.ipadSafari, maxTouchPoints: 5 }),
    });

    expect(result).toEqual({ show: true, mode: 'guide' });
  });

  it('같은 UA 라도 터치가 없으면 맥이므로 보여주지 않는다', () => {
    const result = decide({
      environment: environment({ userAgent: UA.macSafari, maxTouchPoints: 0 }),
    });

    expect(result).toEqual({ show: false, reason: 'unsupported' });
  });

  it('iOS 의 Chrome 은 공유 시트 안내가 맞지 않아 보여주지 않는다', () => {
    const result = decide({ environment: environment({ userAgent: UA.iphoneChrome }) });

    expect(result).toEqual({ show: false, reason: 'unsupported' });
  });
});

describe('decideBanner — 판정 순서', () => {
  it('설치 여부를 닫은 기록보다 먼저 본다', () => {
    // 설치까지 끝난 사용자에게 "7일 뒤 다시" 같은 상태가 남아 있으면 안 된다.
    const result = decide({
      environment: environment({ displayModeStandalone: true }),
      hasInstallPrompt: true,
      dismissedAt: String(NOW),
    });

    expect(result).toEqual({ show: false, reason: 'installed' });
  });
});
