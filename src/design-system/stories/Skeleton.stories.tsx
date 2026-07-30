import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect } from 'storybook/test';

import { Skeleton } from '../components/Skeleton';
import { Text } from '../typography/Text';

const meta = {
  title: 'Components/Skeleton',
  component: Skeleton,
  parameters: { layout: 'fullscreen' },
  args: {},
} satisfies Meta<typeof Skeleton>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Types: Story = {
  render: () => (
    <div className="flex flex-col gap-8 bg-background-default p-8">
      <div className="flex flex-col gap-1.5">
        <Text variant="label-md" className="uppercase text-text-brand">
          Components / Skeleton
        </Text>
        <Text variant="display-sm" as="h1">
          Skeleton
        </Text>
        <Text variant="body-md" className="text-text-muted">
          로딩 플레이스홀더는 장식이므로 aria-hidden — 로딩 상태 안내는 Spinner 의 label 이나
          aria-busy 영역이 담당한다. 크기는 대신할 콘텐츠가 정하므로 className 으로 받는다.
        </Text>
      </div>

      <div className="flex flex-wrap items-start gap-10">
        <div className="flex w-[300px] flex-col gap-2" data-testid="sk-text-wrap">
          <Text variant="label-md" className="text-text-muted">
            text · 3줄
          </Text>
          <Skeleton variant="text" />
        </div>
        <div className="flex flex-col gap-2">
          <Text variant="label-md" className="text-text-muted">
            rectangle · 240×96
          </Text>
          <Skeleton variant="rectangle" data-testid="sk-rect" />
        </div>
        <div className="flex flex-col gap-2">
          <Text variant="label-md" className="text-text-muted">
            circle · 72
          </Text>
          <Skeleton variant="circle" data-testid="sk-circle" />
        </div>
      </div>

      <div className="flex w-[300px] flex-col gap-3 rounded-14 border border-border-default bg-background-elevated p-4">
        <Text variant="label-md" className="text-text-muted">
          조합 예시 — 카드 로딩
        </Text>
        <div className="flex items-center gap-3">
          <Skeleton variant="circle" className="size-10" />
          <Skeleton variant="text" lines={2} className="flex-1" />
        </div>
        <Skeleton variant="rectangle" className="h-32 w-full" />
      </div>
    </div>
  ),
  play: async ({ canvas }) => {
    // 장식이므로 접근성 트리에서 빠져야 한다.
    const rect = canvas.getByTestId('sk-rect');
    await expect(rect).toHaveAttribute('aria-hidden', 'true');

    // circle 은 실제로 원이어야 한다.
    const circle = canvas.getByTestId('sk-circle');
    const style = getComputedStyle(circle);
    await expect(style.width).toBe('72px');
    await expect(Number.parseFloat(style.borderRadius)).toBeGreaterThanOrEqual(36);

    // text 는 지정한 줄 수만큼 렌더된다.
    const textWrap = canvas.getByTestId('sk-text-wrap');
    await expect(textWrap.querySelectorAll('[aria-hidden] > div')).toHaveLength(3);
  },
};
