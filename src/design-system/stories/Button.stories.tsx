import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect } from 'storybook/test';

import { Button } from '../components/Button';
import { BUTTON_SIZES, type ButtonSize, type ButtonVariant } from '../components/button-spec';
import { RADIUS } from '../tokens/tokens';
import { Text } from '../typography/Text';

const meta = {
  title: 'Components/Button',
  component: Button,
  parameters: { layout: 'fullscreen' },
  args: { children: '등록하기', variant: 'primary', size: 'md' },
} satisfies Meta<typeof Button>;

export default meta;
type Story = StoryObj<typeof meta>;

const VARIANTS: ButtonVariant[] = ['primary', 'secondary', 'destructive'];
const SIZES: ButtonSize[] = ['sm', 'md', 'lg'];
const STATES = ['default', 'disabled', 'loading'] as const;

const LABELS: Record<ButtonVariant, string> = {
  primary: '등록하기',
  secondary: '자세히 보기',
  destructive: '삭제하기',
};

/** 원본 프레임과 같은 타입 × 상태 × 사이즈 매트릭스. Pencil 컴포넌트 27개에 대응한다. */
export const Matrix: Story = {
  render: () => (
    <div className="flex flex-col gap-8 bg-background-default p-8">
      <div className="flex flex-col gap-1.5">
        <Text variant="label-md" className="uppercase text-text-brand">
          Components / Button
        </Text>
        <Text variant="display-sm" as="h1">
          Button · Type × State × Size
        </Text>
        <Text variant="body-md" className="text-text-muted">
          Pencil 컴포넌트 27개(타입 3 × 상태 3 × 사이즈 3)가 코드에서는 variant · size · disabled ·
          loading 네 개의 프로퍼티로 접힌다.
        </Text>
      </div>

      {VARIANTS.map((variant) => (
        <div key={variant} className="flex flex-col gap-3">
          <Text variant="heading-sm">{variant}</Text>
          {STATES.map((state) => (
            <div key={state} className="flex items-center gap-4">
              <Text variant="label-md" className="w-20 shrink-0 text-text-muted">
                {state}
              </Text>
              {SIZES.map((size) => (
                <Button
                  key={size}
                  variant={variant}
                  size={size}
                  disabled={state === 'disabled'}
                  loading={state === 'loading'}
                  leftIcon="plus"
                  rightIcon="arrow-right"
                  data-testid={`btn-${variant}-${state}-${size}`}
                >
                  {LABELS[variant]}
                </Button>
              ))}
            </div>
          ))}
        </div>
      ))}

      <div className="flex flex-col gap-2 rounded-12 border border-border-warning bg-background-warning p-4">
        <Text variant="heading-sm" className="text-text-warning">
          원본에 없어서 파생시킨 것
        </Text>
        <Text variant="body-md" className="text-text-subtle">
          Pencil 에는 Default / Disabled / Loading 만 있고 <code>hover</code> · <code>active</code>{' '}
          상태가 없다. 피드백 없는 버튼은 쓸 수 없으므로 프리미티브 스케일에서 한 단계 진한 색을
          파생시켰다 (primary: brand-600 → 700 → 800). 디자이너 확인이 필요한 값이다.
        </Text>
        <Text variant="body-md" className="text-text-subtle">
          반면 <code>focus</code> 는 파생이 아니다 — 원본에 <code>color-border-focus</code> 시맨틱
          토큰이 있어 포커스 표현이 이미 의도되어 있었고, 그 토큰을 focus-visible 링에 쓴다.
        </Text>
      </div>
    </div>
  ),
  play: async ({ canvas }) => {
    // Pencil 치수가 실제 렌더 결과와 맞는지 브라우저에서 확인한다.
    for (const size of SIZES) {
      const spec = BUTTON_SIZES[size];
      const node = canvas.getByTestId(`btn-primary-default-${size}`);
      const style = getComputedStyle(node);

      await expect(style.height).toBe(`${spec.height}px`);
      await expect(style.paddingLeft).toBe(`${spec.paddingX}px`);
      await expect(style.columnGap).toBe(`${spec.gap}px`);
      await expect(style.borderRadius).toBe(RADIUS[spec.radius].value);
      // 라벨은 사이즈와 무관하게 14px 다.
      await expect(style.fontSize).toBe('14px');
      await expect(style.fontWeight).toBe('600');
    }
  },
};

/** 상태별 동작 — 색이 아니라 접근성 속성과 DOM 구조를 확인한다. */
export const States: Story = {
  render: () => (
    <div className="flex flex-col items-start gap-4 bg-background-default p-8">
      <Button variant="primary" leftIcon="plus" rightIcon="arrow-right" data-testid="s-default">
        기본
      </Button>
      <Button variant="primary" disabled leftIcon="plus" rightIcon="arrow-right" data-testid="s-disabled">
        비활성
      </Button>
      <Button variant="primary" loading leftIcon="plus" rightIcon="arrow-right" data-testid="s-loading">
        로딩
      </Button>
    </div>
  ),
  play: async ({ canvas }) => {
    const defaultBtn = canvas.getByTestId('s-default');
    const disabledBtn = canvas.getByTestId('s-disabled');
    const loadingBtn = canvas.getByTestId('s-loading');

    await expect(defaultBtn).toBeEnabled();
    await expect(defaultBtn).not.toHaveAttribute('aria-busy');

    await expect(disabledBtn).toBeDisabled();

    // loading 은 클릭을 막지만 aria-busy 로 이유를 알린다.
    await expect(loadingBtn).toBeDisabled();
    await expect(loadingBtn).toHaveAttribute('aria-busy', 'true');

    // 원본 Loading 상태는 오른쪽 아이콘을 숨긴다.
    // default 는 왼쪽+오른쪽 2개, loading 은 스피너 1개만 남아야 한다.
    await expect(defaultBtn.querySelectorAll('svg')).toHaveLength(2);
    await expect(loadingBtn.querySelectorAll('svg')).toHaveLength(1);

    // disabled 는 아이콘을 숨기지 않는다.
    await expect(disabledBtn.querySelectorAll('svg')).toHaveLength(2);
  },
};

/** 아이콘 없이도 쓸 수 있다 — 원본은 항상 아이콘이 있지만 필수는 아니다. */
export const LabelOnly: Story = {
  render: () => (
    <div className="flex items-center gap-4 bg-background-default p-8">
      {SIZES.map((size) => (
        <Button key={size} size={size} data-testid={`label-only-${size}`}>
          등록하기
        </Button>
      ))}
    </div>
  ),
  play: async ({ canvas }) => {
    for (const size of SIZES) {
      const node = canvas.getByTestId(`label-only-${size}`);

      await expect(node.querySelectorAll('svg')).toHaveLength(0);
      await expect(node).toHaveTextContent('등록하기');
    }
  },
};

export const Playground: Story = {
  argTypes: {
    variant: { control: 'inline-radio', options: VARIANTS },
    size: { control: 'inline-radio', options: SIZES },
    loading: { control: 'boolean' },
    disabled: { control: 'boolean' },
  },
  decorators: [
    (StoryFn) => (
      <div className="bg-background-default p-12">
        <StoryFn />
      </div>
    ),
  ],
};
