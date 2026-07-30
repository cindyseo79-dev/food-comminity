import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect } from 'storybook/test';

import { Spinner } from '../components/Spinner';
import { Text } from '../typography/Text';

const meta = {
  title: 'Components/Spinner',
  component: Spinner,
  parameters: { layout: 'fullscreen' },
  args: {},
} satisfies Meta<typeof Spinner>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => (
    <div className="flex flex-col gap-6 bg-background-default p-8">
      <div className="flex flex-col gap-1.5">
        <Text variant="label-md" className="uppercase text-text-brand">
          Components / Spinner
        </Text>
        <Text variant="display-sm" as="h1">
          Spinner · 24
        </Text>
        <Text variant="body-md" className="text-text-muted">
          원본은 트랙(border-default)과 105° 브랜드 아크를 겹친 24×24 정지 이미지다. 스피너의 의도는
          회전이므로 애니메이션을 붙였고, 동작 축소를 선호하는 사용자에게는 회전하지 않는다.
        </Text>
      </div>

      <div className="flex items-center gap-8 rounded-12 border border-border-default bg-background-elevated p-8">
        <div className="flex flex-col items-center gap-2">
          <Spinner />
          <Text variant="label-md" className="text-text-muted">
            장식용 (aria-hidden)
          </Text>
        </div>
        <div className="flex items-center gap-3">
          <Spinner label="불러오는 중" />
          <Text variant="body-md" className="text-text-subtle">
            label 있음 → role=&quot;status&quot;
          </Text>
        </div>
      </div>
    </div>
  ),
  play: async ({ canvas, canvasElement }) => {
    // 24×24 인지
    const svg = canvasElement.querySelector('svg');
    await expect(svg).not.toBeNull();
    await expect(svg!.getAttribute('width')).toBe('24');

    // label 이 있으면 status 역할로 노출되어야 한다
    await expect(canvas.getByRole('status', { name: '불러오는 중' })).toBeTruthy();

    // label 이 없는 것은 접근성 트리에서 빠진다 -> status 는 하나뿐
    await expect(canvas.getAllByRole('status')).toHaveLength(1);
  },
};
