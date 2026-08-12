/**
 * 설치 배너를 띄울지 판정한다.
 *
 * 브라우저 API 를 직접 읽지 않고 값으로 받는다. 판정 규칙은 경계가 많은데
 * (7일 만료, 맥으로 위장한 iPad, 이벤트가 오지 않는 브라우저) 이걸 훅 안에 묻어두면
 * 실기기 없이는 확인할 방법이 없다. 값만 받는 함수로 떼어내면 테스트로 고정할 수 있다.
 */

/** 닫기 시각을 담아두는 localStorage 키. */
export const DISMISS_KEY = 'pwa:install-dismissed-at';

/** 한 번 닫으면 이 기간 동안 다시 띄우지 않는다. */
export const DISMISS_WINDOW_MS = 7 * 24 * 60 * 60 * 1000;

export type InstallEnvironment = {
  userAgent: string;
  /** 화면이 인식하는 동시 터치 지점 수. iPadOS 를 맥과 구분하는 유일한 단서다. */
  maxTouchPoints: number;
  /** `matchMedia('(display-mode: standalone)').matches` */
  displayModeStandalone: boolean;
  /** iOS 홈 화면에서 실행 중일 때만 true 인 비표준 속성. */
  navigatorStandalone: boolean;
};

export type BannerDecision =
  /** `prompt` = 눌러서 바로 설치, `guide` = 바텀시트로 수동 설치 안내. */
  | { show: true; mode: 'prompt' | 'guide' }
  | { show: false; reason: 'installed' | 'dismissed' | 'unsupported' };

/** iOS·iPadOS 기기인가. */
export function isIosDevice({ userAgent, maxTouchPoints }: InstallEnvironment): boolean {
  if (/iPhone|iPod/.test(userAgent)) return true;

  // iPadOS 13 부터 아이패드 Safari 는 데스크톱 맥과 똑같은 UA 를 보낸다.
  // 맥에는 터치스크린이 없으므로 maxTouchPoints 로 가른다.
  return /iPad|Macintosh/.test(userAgent) && maxTouchPoints > 1;
}

/**
 * iOS 의 Safari 인가.
 *
 * Chrome·Firefox·Edge 의 iOS 판은 홈 화면 추가 경로가 Safari 와 달라
 * 같은 안내를 보여주면 있지도 않은 버튼을 찾게 만든다. 그래서 Safari 만 대상으로 한다.
 */
export function isIosSafari(environment: InstallEnvironment): boolean {
  if (!isIosDevice(environment)) return false;
  return !/CriOS|FxiOS|EdgiOS|OPiOS|mercury/i.test(environment.userAgent);
}

/** 이미 홈 화면에서 실행 중인가. */
export function isInstalled({
  displayModeStandalone,
  navigatorStandalone,
}: InstallEnvironment): boolean {
  return displayModeStandalone || navigatorStandalone;
}

/**
 * 닫은 기록이 아직 유효한가.
 *
 * 기기 시계를 되돌리면 미래 시각이 저장돼 있을 수 있다. 그 경우도 창을 벗어난 것으로 봐서
 * 배너가 영영 안 뜨는 상태에 갇히지 않게 한다.
 */
export function isDismissed(dismissedAt: string | null, now: number): boolean {
  if (dismissedAt === null) return false;

  const at = Number(dismissedAt);
  if (!Number.isFinite(at)) return false;

  const elapsed = now - at;
  return elapsed >= 0 && elapsed < DISMISS_WINDOW_MS;
}

export function decideBanner({
  environment,
  hasInstallPrompt,
  dismissedAt,
  now,
}: {
  environment: InstallEnvironment;
  /** `beforeinstallprompt` 를 실제로 받아 보관 중인가. */
  hasInstallPrompt: boolean;
  dismissedAt: string | null;
  now: number;
}): BannerDecision {
  // 순서가 중요하다. 설치를 마친 사용자에게는 닫기 기록과 무관하게 아무것도 띄우지 않는다.
  if (isInstalled(environment)) return { show: false, reason: 'installed' };
  if (isDismissed(dismissedAt, now)) return { show: false, reason: 'dismissed' };

  // Android·데스크톱 Chrome 계열. 이벤트가 곧 설치 가능 여부라 따로 판정하지 않는다.
  if (hasInstallPrompt) return { show: true, mode: 'prompt' };

  // iOS 는 이 이벤트가 없다. 안내로 대신한다.
  if (isIosSafari(environment)) return { show: true, mode: 'guide' };

  return { show: false, reason: 'unsupported' };
}
