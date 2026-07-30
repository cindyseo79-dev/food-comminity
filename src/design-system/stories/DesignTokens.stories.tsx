import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect } from 'storybook/test';

import {
  COLOR_SCALES,
  COLOR_STEPS,
  PRIMITIVE_COLORS,
  SCALE_ROLES,
  SEMANTIC_COLORS,
  SPACING,
  SPACING_UTILITIES,
  TRACKING,
  TYPOGRAPHY,
  type SemanticColor,
} from '../tokens/tokens';
import { Text } from '../typography/Text';

/**
 * 토큰 목록 문서.
 *
 * 값은 전부 tokens.ts 에서 읽는다. 사람이 hex 를 손으로 적지 않는다 —
 * 원본 .pen 의 Color Palette 프레임이 정확히 그 방식이어서 브랜드 색 교체 후
 * hex 라벨 11개가 코발트 블루로 남아있게 됐다.
 */

const meta = {
  title: 'Foundation/Design Tokens',
  parameters: {
    layout: 'fullscreen',
  },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

function Section({
  eyebrow,
  title,
  description,
  count,
  children,
}: {
  eyebrow: string;
  title: string;
  description: string;
  count?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="flex flex-col gap-6 bg-background-default p-8">
      <header className="flex items-end justify-between gap-6">
        <div className="flex flex-col gap-1.5">
          <Text variant="label-md" className="uppercase text-text-brand">
            {eyebrow}
          </Text>
          <Text variant="display-sm" as="h1">
            {title}
          </Text>
          <Text variant="body-md" className="text-text-muted">
            {description}
          </Text>
        </div>
        {count ? (
          <div className="shrink-0 rounded-xl border border-border-brand bg-background-brand-subtle px-3 py-2">
            <Text variant="label-md" className="text-text-brand">
              {count}
            </Text>
          </div>
        ) : null}
      </header>
      {children}
    </section>
  );
}

function TokenRow({
  name,
  value,
  note,
  swatch,
}: {
  name: string;
  value: string;
  note?: string;
  swatch?: string;
}) {
  return (
    <div className="flex items-center gap-4 border-b border-border-default py-2.5 last:border-b-0">
      {swatch ? (
        <span
          className="size-6 shrink-0 rounded-md border border-border-default"
          style={{ backgroundColor: swatch }}
        />
      ) : null}
      <Text variant="label-lg" className="w-72 shrink-0">
        {name}
      </Text>
      <Text variant="body-md" className="w-40 shrink-0 text-text-muted">
        {value}
      </Text>
      {note ? (
        <Text variant="body-md" className="text-text-subtle">
          {note}
        </Text>
      ) : null}
    </div>
  );
}

export const Primitive: Story = {
  render: () => (
    <Section
      eyebrow="Design Foundation / Tokens"
      title="Primitive Tokens"
      description="6개 컬러 계열 × 11단계. 시맨틱 토큰만 이 값을 참조하고, 컴포넌트는 직접 쓰지 않는다."
      count={`${Object.keys(PRIMITIVE_COLORS).length} PRIMITIVES`}
    >
      <div className="flex flex-col gap-6">
        {COLOR_SCALES.map((scale) => (
          <div key={scale} className="flex flex-col gap-2">
            <div className="flex items-baseline gap-2">
              <Text variant="heading-sm">{scale}</Text>
              <Text variant="label-md" className="uppercase text-text-muted">
                {SCALE_ROLES[scale]}
              </Text>
            </div>
            {/* 라벨은 스와치 밖에 둔다 — 이유는 Foundation/Color > Palette 주석 참고. */}
            <div className="flex flex-wrap gap-2">
              {COLOR_STEPS.map((step) => {
                const token = `${scale}-${step}` as keyof typeof PRIMITIVE_COLORS;
                return (
                  <div key={token} className="flex w-[84px] flex-col gap-1.5">
                    <div
                      className="h-12 rounded-lg border border-border-default"
                      style={{ backgroundColor: PRIMITIVE_COLORS[token] }}
                    />
                    <div className="flex flex-col">
                      <Text variant="label-lg">{step}</Text>
                      <Text variant="label-md" className="text-text-muted">
                        {PRIMITIVE_COLORS[token]}
                      </Text>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </Section>
  ),
  play: async ({ canvas }) => {
    // 프리미티브 66개가 전부 렌더되는지. .pen 의 "66 PRIMITIVES" 배지와 일치해야 한다.
    await expect(canvas.getByText('66 PRIMITIVES')).toBeVisible();
    await expect(Object.keys(PRIMITIVE_COLORS)).toHaveLength(66);
  },
};

export const Semantic: Story = {
  render: () => {
    const groups = ['background', 'text', 'border'] as const;

    return (
      <Section
        eyebrow="Design Foundation / Tokens"
        title="Semantic Tokens"
        description="역할 기반 토큰. 리터럴 hex 없이 프리미티브만 참조한다 — SEMANTIC → PRIMITIVE REFERENCES ONLY."
        count={`${Object.keys(SEMANTIC_COLORS).length} SEMANTICS`}
      >
        <div className="flex flex-col gap-8">
          {groups.map((group) => {
            const entries = (Object.keys(SEMANTIC_COLORS) as SemanticColor[]).filter((name) =>
              name.startsWith(`${group}-`)
            );

            return (
              <div key={group} className="flex flex-col gap-2">
                <div className="flex items-baseline gap-2">
                  <Text variant="heading-sm">{group}</Text>
                  <Text variant="label-md" className="text-text-muted">
                    {entries.length}개
                  </Text>
                </div>
                <div>
                  {entries.map((name) => {
                    const ref = SEMANTIC_COLORS[name];
                    return (
                      <TokenRow
                        key={name}
                        name={`color-${name}`}
                        value={ref}
                        note={PRIMITIVE_COLORS[ref]}
                        swatch={PRIMITIVE_COLORS[ref]}
                      />
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </Section>
    );
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByText('39 SEMANTICS')).toBeVisible();
    // 원본 프레임 배지는 아직 "31 SEMANTICS" 로 남아있다. 실제 값은 39다.
    await expect(Object.keys(SEMANTIC_COLORS)).toHaveLength(39);
  },
};

export const Spacing: Story = {
  render: () => (
    <Section
      eyebrow="Design Foundation / Tokens"
      title="Spacing Tokens"
      description="Tailwind 기본 동적 스케일이 디자인 토큰과 1:1 로 일치하므로 별도 유틸리티를 만들지 않는다."
      count={`${Object.keys(SPACING).length} SPACINGS`}
    >
      <div className="rounded-xl border border-border-default bg-background-surface p-4">
        <Text variant="body-md" className="text-text-subtle">
          @theme 에 --spacing-8 을 넣으면 Tailwind 의 p-8 이 32px → 8px 로 바뀐다. 그래서 스페이싱
          토큰은 @theme 밖의 :root 에 두고, 아래 유틸리티를 그대로 쓴다.
        </Text>
      </div>
      <div className="flex flex-col">
        {(Object.keys(SPACING) as (keyof typeof SPACING)[]).map((token) => (
          <div
            key={token}
            className="flex items-center gap-4 border-b border-border-default py-3 last:border-b-0"
          >
            <Text variant="label-lg" className="w-32 shrink-0">
              {token}
            </Text>
            <Text variant="body-md" className="w-16 shrink-0 text-text-muted">
              {SPACING[token]}
            </Text>
            <code className="w-40 shrink-0 rounded-md bg-background-surface px-2 py-1 text-200 text-text-brand">
              {SPACING_UTILITIES[token].utility}
            </code>
            {/* 실제 Tailwind 패딩 유틸리티로 그린다. 인라인 px 를 쓰면 매핑 표가 옳다는 걸
                보여주지 못하므로, 이 박스의 computed padding 을 play 함수가 검증한다. */}
            <span
              data-testid={`probe-${token}`}
              className={`${SPACING_UTILITIES[token].padding} rounded bg-background-brand-subtle`}
            >
              <span className="block size-1 rounded-full bg-background-brand" />
            </span>
            <Text variant="body-md" className="text-text-subtle">
              {SPACING_UTILITIES[token].usage}
            </Text>
          </div>
        ))}
      </div>
    </Section>
  ),
  play: async ({ canvas }) => {
    // 매핑 표의 주장을 브라우저에서 검증한다.
    // spacing-32 -> p-8 이 정말 32px 인지 (Tailwind 기본 동적 스케일과 1:1 이라는 근거).
    for (const token of Object.keys(SPACING) as (keyof typeof SPACING)[]) {
      const probe = canvas.getByTestId(`probe-${token}`);

      await expect(getComputedStyle(probe).paddingTop).toBe(SPACING[token]);
      await expect(getComputedStyle(probe).paddingLeft).toBe(SPACING[token]);
    }
  },
};

export const Typography: Story = {
  render: () => (
    <Section
      eyebrow="Design Foundation / Tokens"
      title="Typography Tokens"
      description="사이즈 9 · 두께 3 · 행간 2 · 패밀리 1. 자간은 원본에 토큰이 없어 파생 생성했다."
      count={`${Object.keys(TYPOGRAPHY).length} TYPOGRAPHY`}
    >
      <div className="flex flex-col">
        {(Object.keys(TYPOGRAPHY) as (keyof typeof TYPOGRAPHY)[]).map((token) => (
          <TokenRow
            key={token}
            name={token}
            value={TYPOGRAPHY[token]}
            note={
              token === 'font-size-900'
                ? '정의되어 있지만 어떤 variant 에도 쓰이지 않음'
                : undefined
            }
          />
        ))}
        <TokenRow
          name="tracking-ds"
          value={TRACKING}
          note="원본에 없던 파생 토큰. 각 텍스트 노드의 px 하드코딩 -2% 를 em 하나로 대체"
        />
      </div>
    </Section>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByText('font-size-900')).toBeVisible();
    await expect(
      canvas.getByText('정의되어 있지만 어떤 variant 에도 쓰이지 않음')
    ).toBeVisible();
  },
};
