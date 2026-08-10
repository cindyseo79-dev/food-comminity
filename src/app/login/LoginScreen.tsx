import { Icon } from '@/design-system/icons/Icon';
import { Text } from '@/design-system/typography/Text';

/**
 * FINAL · 04 로그인 페이지 (IxWZk) 의 화면 부분.
 *
 * page.tsx 에서 분리한 이유는 두 가지다. searchParams 를 읽으려면 page 가 async 가
 * 되어야 하는데 Storybook 이 async 서버 컴포넌트를 렌더하지 못하고, 화면과 라우팅
 * 관심사를 나눠 두면 스토리가 props 만으로 모든 상태를 재현할 수 있다.
 */

/** BFF 라우트가 실패할 때 붙여 보내는 error 코드. */
const ERROR_MESSAGES: Record<string, string> = {
  not_configured: 'Supabase 설정이 아직 없어요. .env.local 을 확인해 주세요.',
  oauth_init: 'Google 로그인 화면을 여는 데 실패했어요. 잠시 후 다시 시도해 주세요.',
  missing_code: '인증 코드가 오지 않았어요. 다시 시도해 주세요.',
  exchange_failed: '로그인 처리에 실패했어요. 다시 시도해 주세요.',
  access_denied: '로그인이 취소됐어요.',
  dev_login_failed:
    '개발용 로그인에 실패했어요. Supabase 대시보드에서 익명 로그인(Anonymous sign-ins)이 켜져 있는지 확인해 주세요.',
};

function errorMessage(code: string) {
  return ERROR_MESSAGES[code] ?? '로그인 중 문제가 생겼어요. 다시 시도해 주세요.';
}

type LoginScreenProps = {
  /** 로그인 후 돌아갈 경로. 보호 경로에서 튕겨 온 경우 채워진다. */
  next?: string;
  /** 실패 코드. 없으면 안내 문구를 띄우지 않는다. */
  error?: string;
  /**
   * 개발용 익명 로그인 버튼을 띄운다. 프로덕션 빌드에서는 항상 false 다.
   * 자세한 사정은 `src/lib/dev-login.ts` 참고.
   */
  devLogin?: boolean;
};

/**
 * 시안은 세로 space-between 으로 소개 블록은 위, 로그인 액션은 화면 맨 아래에 붙는다.
 * 넓은 화면에서는 폭 420 로 묶어 가운데 정렬한다 — 로그인은 카드 그리드가 없어
 * 1280 까지 늘릴 콘텐츠가 없다.
 */
export function LoginScreen({ next, error, devLogin = false }: LoginScreenProps) {
  return (
    <main className="flex flex-1 flex-col items-center px-6 pb-6 pt-[72px]">
      <div className="flex w-full max-w-[420px] flex-1 flex-col justify-between gap-12">
        {/* 로그인 소개 (cj6Zq) */}
        <div className="flex flex-col items-center gap-3">
          <div className="flex size-[88px] items-center justify-center rounded-full border border-border-brand">
            <div className="flex size-16 items-center justify-center rounded-full bg-background-brand">
              <Icon name="image" size={32} className="text-text-on-brand" />
            </div>
          </div>

          <Text variant="label-lg" className="text-text-brand">
            구로 맛집 지도
          </Text>

          <Text variant="display-sm" as="h1" className="whitespace-pre-line text-center">
            {'이번 주말,\n진짜 맛집으로 출발해요'}
          </Text>

          <Text variant="body-md" className="whitespace-pre-line text-center text-text-muted">
            {'구로 이웃이 직접 다녀온 숨은 맛집을\n사진과 지도로 만나보세요.'}
          </Text>

          {/* 신뢰 안내 칩 (dg7aa) — 상호작용이 없어 Chip 컴포넌트가 아니라 표시용 박스다 */}
          <div className="flex h-9 items-center gap-2 rounded-18 border border-border-default bg-background-elevated px-3">
            <Icon name="check" size={16} className="shrink-0 text-text-brand" />
            <Text variant="label-md" className="text-text-muted">
              광고 없이, 진짜 다녀온 후기만
            </Text>
          </div>
        </div>

        {/* 로그인 하단 액션 (PEEvW) */}
        <div className="flex flex-col items-center gap-3">
          {/*
            실패 안내는 시안에 없다. Toast 는 자동으로 사라져서 새로고침으로 도착한
            이 화면에는 맞지 않아, 신뢰 칩과 같은 박스 형태에 error 토큰만 바꿔 쓴다.
          */}
          {error ? (
            <div
              role="alert"
              className="w-full rounded-14 border border-border-error bg-background-error px-4 py-3"
            >
              <Text variant="label-md" className="text-text-error">
                {errorMessage(error)}
              </Text>
            </div>
          ) : null}

          {/*
            시안은 Button/Secondary/Lg 인스턴스의 배경을 elevated, 테두리를 border-strong 로
            덮어 외곽선 버튼으로 만든다. 코드의 Button secondary 는 어두운 채움이라 그 형태가
            나오지 않아, Lg 치수(h48 · radius14 · px18 · gap8 · label-lg)만 맞춘 별도 버튼으로 만든다.

            링크가 아니라 form POST 인 이유: 로그인 URL을 만드는 일이 서버에서 일어나야
            브라우저가 Supabase 주소를 몰라도 된다. 이것이 BFF 의 핵심이다.
          */}
          <form action="/api/auth/login" method="post" className="w-full">
            {next ? <input type="hidden" name="next" value={next} /> : null}
            <button
              type="submit"
              className="flex h-12 w-full items-center justify-center gap-2 rounded-14 border border-border-strong bg-background-elevated px-[18px] font-sans text-200 font-semibold leading-normal tracking-ds text-text-default transition-colors hover:bg-background-surface active:bg-neutral-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-border-focus"
            >
              <span aria-hidden="true" className="font-bold">
                G
              </span>
              Google로 시작하기
            </button>
          </form>

          {/*
            개발용 익명 로그인. 시안에 없는 요소이고 프로덕션 빌드에서는 렌더되지 않는다.
            Google OAuth 설정이 막혀 있는 동안 기능을 검증하기 위한 통로다.
          */}
          {devLogin ? (
            <form action="/api/auth/dev-login" method="post" className="w-full">
              {next ? <input type="hidden" name="next" value={next} /> : null}
              <button
                type="submit"
                className="flex h-12 w-full items-center justify-center gap-2 rounded-14 border border-dashed border-border-strong bg-background-surface px-[18px] font-sans text-200 leading-normal tracking-ds text-text-muted transition-colors hover:bg-background-elevated focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-border-focus"
              >
                개발용 로그인 (익명)
              </button>
            </form>
          ) : null}

          <Text variant="label-md" className="text-center text-text-muted">
            계속하면 이용약관과 개인정보처리방침에 동의하게 됩니다.
          </Text>
        </div>
      </div>
    </main>
  );
}
