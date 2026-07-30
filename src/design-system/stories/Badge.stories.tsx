import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect } from 'storybook/test';

import { Badge } from '../components/Badge';
import { BADGE_SIZES, type BadgeSize, type BadgeType } from '../components/feedback-spec';
import { Text } from '../typography/Text';

const meta = {
  title: 'Components/Badge',
  component: Badge,
  parameters: { layout: 'fullscreen' },
  args: { children: '일반', type: 'neutral', size: 'md' },
} satisfies Meta<typeof Badge>;

export default meta;
type Story = StoryObj<typeof meta>;

const LABELS: Record<BadgeType, string> = {
  neutral: '일반',
  success: '운영 중',
  error: '오류',
  info: '새 소식',
  warning: '확인 필요',
};

const SIZES: BadgeSize[] = ['md', 'lg'];

export const Matrix: Story = {
  render: () => (
    <div className="flex flex-col gap-8 bg-background-default p-8">
      <div className="flex flex-col gap-1.5">
        <Text variant="label-md" className="uppercase text-text-brand">
          Components / Badge
        </Text>
        <Text variant="display-sm" as="h1">
          Badge · Type × Size
        </Text>
        <Text variant="body-md" className="text-text-muted">
          상태 라벨 전용 — 상호작용이 없다. 라벨은 두 사이즈 모두 label-md(12px)이고 높이만
          20/24 로 달라진다. neutral 만 secondary 배경, 나머지는 -strong 계열이다.
        </Text>
      </div>

      {SIZES.map((size) => (
        <div key={size} className="flex flex-col gap-3">
          <Text variant="heading-sm">{size}</Text>
          <div className="flex flex-wrap items-center gap-2">
            {(Object.keys(LABELS) as BadgeType[]).map((type) => (
              <Badge key={type} type={type} size={size} data-testid={`badge-${type}-${size}`}>
                {LABELS[type]}
              </Badge>
            ))}
          </div>
        </div>
      ))}
    </div>
  ),
  play: async ({ canvas }) => {
    for (const size of SIZES) {
      const spec = BADGE_SIZES[size];
      const badge = canvas.getByTestId(`badge-neutral-${size}`);
      const style = getComputedStyle(badge);

      await expect(style.height).toBe(`${spec.height}px`);
      await expect(style.paddingLeft).toBe(`${spec.paddingX}px`);
      // 라벨은 사이즈와 무관하게 12px
      await expect(style.fontSize).toBe('12px');
      // 알약
      await expect(Number.parseFloat(style.borderRadius)).toBeGreaterThanOrEqual(spec.height / 2);
    }
  },
};

export const Playground: Story = {
  argTypes: {
    type: { control: 'inline-radio', options: Object.keys(LABELS) },
    size: { control: 'inline-radio', options: SIZES },
  },
  decorators: [
    (StoryFn) => (
      <div className="bg-background-default p-12">
        <StoryFn />
      </div>
    ),
  ],
};
