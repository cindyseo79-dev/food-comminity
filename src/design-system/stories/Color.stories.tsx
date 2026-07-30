import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect } from 'storybook/test';

import { contrastRatio, wcagLevel } from '../tokens/contrast';
import {
  COLOR_SCALES,
  COLOR_STEPS,
  PRIMITIVE_COLORS,
  SCALE_ROLES,
  SEMANTIC_COLORS,
  type SemanticColor,
} from '../tokens/tokens';
import { Text } from '../typography/Text';

const meta = {
  title: 'Foundation/Color',
  parameters: {
    layout: 'fullscreen',
  },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

const NEUTRAL_50 = PRIMITIVE_COLORS['neutral-50'];

export const Palette: Story = {
  render: () => (
    <div className="flex flex-col gap-8 bg-background-default p-8">
      <div className="flex flex-col gap-1.5">
        <Text variant="label-md" className="uppercase text-text-brand">
          Design Foundation / Color
        </Text>
        <Text variant="display-sm" as="h1">
          Primitive Color Palette
        </Text>
        <Text variant="body-md" className="text-text-muted">
          6개 컬러 계열 · 각 50–950의 11단계. hex 라벨은 tokens.ts 값에서 계산해 출력한다.
        </Text>
      </div>

      {COLOR_SCALES.map((scale) => (
        <div key={scale} className="flex flex-col gap-2">
          <div className="flex w-40 flex-col">
            <Text variant="heading-sm">{scale}</Text>
            <Text variant="label-md" className="uppercase text-text-muted">
              {SCALE_ROLES[scale]}
            </Text>
          </div>
          {/* 라벨을 스와치 안에 넣지 않는다.
              500 단계 중간톤(brand-500, neutral-500, blue-500, red-500)은 neutral-50 이든
              neutral-900 이든 4.5:1 에 도달하지 못해 어떤 전경색을 골라도 AA 를 만족할 수 없다.
              색은 블록으로 보여주고 라벨은 카드 배경에 두면 66개 전부 AA 가 보장된다. */}
          <div className="flex flex-wrap gap-2">
            {COLOR_STEPS.map((step) => {
              const token = `${scale}-${step}` as keyof typeof PRIMITIVE_COLORS;
              const hex = PRIMITIVE_COLORS[token];
              return (
                <div key={token} className="flex w-[84px] flex-col gap-1.5">
                  <div
                    className="h-14 rounded-[10px] border border-border-default"
                    style={{ backgroundColor: hex }}
                  />
                  <div className="flex flex-col">
                    <Text variant="label-lg">{step}</Text>
                    <Text variant="label-md" className="text-text-muted">
                      {hex}
                    </Text>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  ),
  play: async ({ canvas }) => {
    // 원본 .pen 프레임은 브랜드 색을 오렌지로 바꾼 뒤에도 hex 텍스트가 코발트 블루로 남아있다.
    // 코드에서는 값에서 계산하므로 같은 드리프트가 발생하지 않는다.
    await expect(canvas.getByText(PRIMITIVE_COLORS['brand-600'])).toBeVisible();
    await expect(canvas.queryByText('#4057C7')).toBeNull();
    await expect(canvas.queryByText('#F0F2FF')).toBeNull();
  },
};

export const Semantic: Story = {
  render: () => {
    const groups = ['background', 'text', 'border'] as const;

    return (
      <div className="flex flex-col gap-8 bg-background-default p-8">
        <div className="flex flex-col gap-1.5">
          <Text variant="label-md" className="uppercase text-text-brand">
            Design Foundation / Color
          </Text>
          <Text variant="display-sm" as="h1">
            Semantic Color Tokens
          </Text>
          <Text variant="body-md" className="text-text-muted">
            역할 기반 토큰 39개. 모두 프리미티브를 참조하며 리터럴 hex 를 쓰지 않는다.
          </Text>
        </div>

        {groups.map((group) => {
          const entries = (Object.keys(SEMANTIC_COLORS) as SemanticColor[]).filter((name) =>
            name.startsWith(`${group}-`)
          );

          return (
            <div key={group} className="flex flex-col gap-3">
              <Text variant="heading-sm">{group}</Text>
              <div className="flex flex-wrap gap-3">
                {entries.map((name) => {
                  const ref = SEMANTIC_COLORS[name];
                  const hex = PRIMITIVE_COLORS[ref];

                  return (
                    <div
                      key={name}
                      data-testid={`semantic-${name}`}
                      className="flex w-[260px] flex-col gap-2 rounded-xl border border-border-default bg-background-elevated p-3"
                    >
                      <div className="flex items-center gap-2">
                        <span
                          className="size-8 shrink-0 rounded-md border border-border-default"
                          style={{ backgroundColor: hex }}
                        />
                        <div className="flex min-w-0 flex-col">
                          <Text variant="label-lg" className="truncate">
                            {name}
                          </Text>
                          <Text variant="label-md" className="text-text-muted">
                            → {ref}
                          </Text>
                        </div>
                      </div>
                      <Text variant="label-md" className="text-text-subtle">
                        {hex}
                      </Text>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    );
  },
  play: async ({ canvas }) => {
    // 시맨틱 토큰이 어떤 프리미티브를 참조하는지 문서에 드러나야 한다.
    // brand-600 은 background-brand 와 border-focus 두 곳에서 참조되므로 카드를 특정한다.
    const card = canvas.getByTestId('semantic-background-brand');

    await expect(card).toHaveTextContent('background-brand');
    await expect(card).toHaveTextContent('→ brand-600');
    await expect(card).toHaveTextContent(PRIMITIVE_COLORS['brand-600']);

    // 39개가 모두 카드로 렌더되는지
    for (const name of Object.keys(SEMANTIC_COLORS) as SemanticColor[]) {
      await expect(canvas.getByTestId(`semantic-${name}`)).toBeVisible();
    }
  },
};

export const Contrast: Story = {
  parameters: {
    a11y: {
      config: {
        // 이 스토리는 낮은 명암비 조합을 **의도적으로** 렌더해 어느 단계가 기준에 미달하는지
        // 보여주는 것이 목적이다. 50–400 단계 텍스트가 기준 미달로 표시되는 게 정상 동작이며,
        // 화면의 Fail / AA Large 라벨이 그 사실을 이미 명시한다.
        // 자동 검사를 켜두면 문서가 스스로를 위반으로 신고하게 되므로 이 규칙만 끈다.
        rules: [{ id: 'color-contrast', enabled: false }],
      },
    },
  },
  render: () => (
    <div className="flex flex-col gap-6 bg-background-default p-8">
      <div className="flex flex-col gap-1.5">
        <Text variant="label-md" className="uppercase text-text-brand">
          Design Foundation / Color
        </Text>
        <Text variant="display-sm" as="h1">
          Contrast on neutral-50
        </Text>
        <Text variant="body-md" className="text-text-muted">
          원본 프레임의 주장 &ldquo;neutral-50 대비 3:1 / 4.5:1 선택이 가능하도록 600–950 명도 구간
          제공&rdquo; 을 실제로 계산해 검증한다. 배경 {NEUTRAL_50} 기준.
        </Text>
      </div>

      <div className="flex flex-col gap-6">
        {COLOR_SCALES.map((scale) => (
          <div key={scale} className="flex flex-col gap-2">
            <Text variant="heading-sm">{scale}</Text>
            <div className="flex flex-wrap gap-2">
              {COLOR_STEPS.map((step) => {
                const token = `${scale}-${step}` as keyof typeof PRIMITIVE_COLORS;
                const hex = PRIMITIVE_COLORS[token];
                const ratio = contrastRatio(hex, NEUTRAL_50);
                const level = wcagLevel(ratio);

                return (
                  <div
                    key={token}
                    data-testid={`contrast-${token}`}
                    data-level={level}
                    className="flex w-[104px] flex-col gap-1 rounded-lg border border-border-default p-2"
                    style={{ backgroundColor: NEUTRAL_50 }}
                  >
                    <Text variant="label-lg" style={{ color: hex }}>
                      {step} Aa
                    </Text>
                    <Text variant="label-md" className="text-text-default">
                      {ratio.toFixed(2)}:1
                    </Text>
                    <Text
                      variant="label-md"
                      className={
                        level === 'AA'
                          ? 'text-text-success'
                          : level === 'AA Large'
                            ? 'text-text-warning'
                            : 'text-text-error'
                      }
                    >
                      {level}
                    </Text>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* 스와치 위에 텍스트를 올릴 수 있는지는 위 표와 다른 축이다.
          어떤 색을 배경으로 썼을 때 neutral-50 / neutral-900 중 무엇을 올려도
          4.5:1 에 도달하지 못하는 색이 있고, 그건 팔레트의 실제 제약이다. */}
      <div className="flex flex-col gap-2 rounded-xl border border-border-warning bg-background-warning p-4">
        <Text variant="heading-sm" className="text-text-warning">
          텍스트를 올릴 수 없는 배경색
        </Text>
        <Text variant="body-md" className="text-text-subtle">
          아래 색은 전경으로 neutral-50 을 쓰든 neutral-900 을 쓰든 4.5:1 에 도달하지 못한다. 배경으로
          쓸 때는 본문 텍스트를 얹지 말고, 큰 텍스트(3:1)나 아이콘까지만 올린다.
        </Text>
        <div className="flex flex-wrap gap-2">
          {COLOR_SCALES.flatMap((scale) =>
            COLOR_STEPS.map((step) => {
              const token = `${scale}-${step}` as keyof typeof PRIMITIVE_COLORS;
              const hex = PRIMITIVE_COLORS[token];
              const best = Math.max(
                contrastRatio(hex, PRIMITIVE_COLORS['neutral-50']),
                contrastRatio(hex, PRIMITIVE_COLORS['neutral-900'])
              );

              if (best >= 4.5) return null;

              return (
                <div
                  key={token}
                  data-testid={`no-text-${token}`}
                  className="flex items-center gap-2 rounded-lg border border-border-default bg-background-elevated px-2 py-1.5"
                >
                  <span
                    className="size-5 shrink-0 rounded border border-border-default"
                    style={{ backgroundColor: hex }}
                  />
                  <Text variant="label-md">
                    {token} · 최대 {best.toFixed(2)}:1
                  </Text>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  ),
  play: async ({ canvas }) => {
    // 주석의 주장을 검증: 600–950 구간이 neutral-50 대비 최소 3:1 을 만족해야 한다.
    const failing: string[] = [];

    for (const scale of COLOR_SCALES) {
      for (const step of [600, 700, 800, 900, 950] as const) {
        const token = `${scale}-${step}` as keyof typeof PRIMITIVE_COLORS;
        const ratio = contrastRatio(PRIMITIVE_COLORS[token], NEUTRAL_50);

        if (ratio < 3) failing.push(`${token}=${ratio.toFixed(2)}`);
      }
    }

    await expect(failing).toEqual([]);

    // 화면에도 실제로 렌더되는지
    await expect(canvas.getByTestId('contrast-brand-600')).toHaveAttribute('data-level', 'AA');

    // 텍스트를 올릴 수 없는 색 목록이 계산 결과와 일치하는지.
    // 500 단계 중간톤 4개가 여기 걸린다 — 팔레트를 고치면 이 목록도 따라 바뀐다.
    for (const token of ['brand-500', 'neutral-500', 'blue-500', 'red-500'] as const) {
      await expect(canvas.getByTestId(`no-text-${token}`)).toBeVisible();
    }
  },
};
