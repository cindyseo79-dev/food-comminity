import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect } from 'storybook/test';

import { TRACKING, TYPOGRAPHY } from '../tokens/tokens';
import { TEXT_VARIANTS, TEXT_VARIANT_NAMES, Text } from '../typography/Text';

const meta = {
  title: 'Foundation/Typography',
  component: Text,
  parameters: {
    layout: 'fullscreen',
  },
  // Scale / Specimen 은 자체 render 를 쓰지만, component 를 지정해 autodocs 가
  // Text 의 프로퍼티 표를 만들도록 한다. Playground 스토리가 이 args 를 실제로 소비한다.
  args: {
    variant: 'body-md',
    children: '차로 30분, 주말에 가기 좋은 구로 근처 맛집입니다.',
  },
} satisfies Meta<typeof Text>;

export default meta;
type Story = StoryObj<typeof meta>;

/** 원본 프레임의 각 행에 들어있던 한국어 예문. */
const SAMPLES: Record<(typeof TEXT_VARIANT_NAMES)[number], string> = {
  'display-lg': '동네의 숨은 맛집을 발견하세요',
  'display-md': '오늘의 특별한 한 끼',
  'display-sm': '이웃이 발견한 진짜 맛집',
  'heading-lg': '근처의 맛집',
  'heading-md': '추천 메뉴',
  'heading-sm': '방문한 이웃의 기록',
  'body-lg': '광고 없이 이웃이 직접 다녀온 맛집 이야기를 모았습니다.',
  'body-md': '차로 30분, 주말에 가기 좋은 구로 근처 맛집입니다.',
  'label-lg': '맛집 등록하기',
  'label-md': '서울 구로구 · 자동차 12분',
};

/** 토큰 이름에서 숫자 값을 뽑는다. `font-size-800` -> 36 */
function pixelsOf(token: keyof typeof TYPOGRAPHY): number {
  return Number.parseFloat(TYPOGRAPHY[token]);
}

export const Scale: Story = {
  render: () => (
    <div className="flex flex-col bg-background-default p-12">
      {TEXT_VARIANT_NAMES.map((variant) => {
        const spec = TEXT_VARIANTS[variant];

        return (
          <div
            key={variant}
            className="flex flex-col justify-center gap-1 border-b border-border-default py-5 last:border-b-0"
          >
            <div className="flex flex-wrap items-baseline gap-x-3">
              <Text variant="label-md" className="text-text-brand">
                {variant}
              </Text>
              <Text variant="label-md" className="text-text-muted">
                {spec.fontSize} · {spec.fontWeight} · {spec.lineHeight} · tracking-ds
              </Text>
              <code className="rounded bg-background-surface px-1.5 py-0.5 text-100 text-text-subtle">
                {spec.utilities}
              </code>
            </div>
            <Text variant={variant} data-testid={`specimen-${variant}`}>
              {variant} · {SAMPLES[variant]}
            </Text>
          </div>
        );
      })}
    </div>
  ),
  play: async ({ canvas }) => {
    // 클래스 문자열을 비교하는 대신 브라우저가 실제로 계산한 값을 토큰과 비교한다.
    // Tailwind 가 --text-300 / --font-weight-regular / --leading-tight / --tracking-ds 를
    // 정말 유틸리티로 만들어 주는지까지 여기서 확인된다.
    for (const variant of TEXT_VARIANT_NAMES) {
      const spec = TEXT_VARIANTS[variant];
      const node = canvas.getByTestId(`specimen-${variant}`);
      const style = getComputedStyle(node);

      const expectedSize = pixelsOf(spec.fontSize);
      const expectedRatio = pixelsOf(spec.lineHeight);

      await expect(style.fontFamily).toContain('Pretendard Variable');
      await expect(style.fontSize).toBe(`${expectedSize}px`);
      await expect(style.fontWeight).toBe(TYPOGRAPHY[spec.fontWeight]);

      expect(Number.parseFloat(style.lineHeight)).toBeCloseTo(expectedSize * expectedRatio, 1);
      expect(Number.parseFloat(style.letterSpacing)).toBeCloseTo(
        expectedSize * Number.parseFloat(TRACKING),
        2
      );
    }
  },
};

export const Specimen: Story = {
  render: () => (
    <article className="flex flex-col gap-4 bg-background-default p-12">
      <Text variant="label-md" className="uppercase text-text-brand">
        맛집 상세
      </Text>
      <Text variant="display-md" as="h1">
        오늘의 특별한 한 끼
      </Text>
      <Text variant="body-lg" className="max-w-prose text-text-subtle">
        광고 없이 이웃이 직접 다녀온 맛집 이야기를 모았습니다. 사진과 평점보다 다녀온 사람의 기록을
        먼저 보여줍니다.
      </Text>

      <hr className="my-2 border-border-default" />

      <Text variant="heading-lg" as="h2">
        근처의 맛집
      </Text>
      <Text variant="heading-sm" as="h3">
        방문한 이웃의 기록
      </Text>
      <Text variant="body-md" className="max-w-prose text-text-subtle">
        차로 30분, 주말에 가기 좋은 구로 근처 맛집입니다. 웨이팅이 있지만 회전이 빨라 오래 기다리지
        않았습니다.
      </Text>
      <Text variant="label-md" className="text-text-muted">
        서울 구로구 · 자동차 12분
      </Text>
    </article>
  ),
  play: async ({ canvas }) => {
    // as 프로퍼티가 문서 구조를 만든다 — display-md 가 자동으로 h1 이 되는 게 아니라
    // 소비자가 지정한 결과여야 한다.
    await expect(canvas.getByRole('heading', { level: 1 })).toHaveTextContent(
      '오늘의 특별한 한 끼'
    );
    await expect(canvas.getByRole('heading', { level: 2 })).toHaveTextContent('근처의 맛집');
    await expect(canvas.getByRole('heading', { level: 3 })).toHaveTextContent(
      '방문한 이웃의 기록'
    );

    // 기본값은 p 이므로 헤딩이 아니다.
    await expect(canvas.getByText('서울 구로구 · 자동차 12분').tagName).toBe('P');
  },
};

/** Controls 패널에서 variant 를 바꿔보는 용도. */
export const Playground: Story = {
  argTypes: {
    variant: {
      control: 'select',
      options: TEXT_VARIANT_NAMES,
    },
  },
  decorators: [
    (StoryFn) => (
      <div className="bg-background-default p-12">
        <StoryFn />
      </div>
    ),
  ],
};
