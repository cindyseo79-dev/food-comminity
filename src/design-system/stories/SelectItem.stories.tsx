import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect } from 'storybook/test';

import { SelectItem } from '../components/SelectItem';
import { Text } from '../typography/Text';

const meta = {
  title: 'Components/Select Item',
  component: SelectItem,
  parameters: { layout: 'fullscreen' },
  args: { label: '한식', size: 'md' },
} satisfies Meta<typeof SelectItem>;

export default meta;
type Story = StoryObj<typeof meta>;

const SIZES = ['sm', 'md'] as const;
const STATES = ['default', 'selected', 'disabled'] as const;

export const Matrix: Story = {
  render: () => (
    <div className="flex flex-col gap-8 bg-background-default p-8">
      <div className="flex flex-col gap-1.5">
        <Text variant="label-md" className="uppercase text-text-brand">
          Components / Select Item
        </Text>
        <Text variant="display-sm" as="h1">
          Select Item · State × Size
        </Text>
        <Text variant="body-md" className="text-text-muted">
          Sm / Md 만 정의되어 있다 (원본에 Lg 없음). Select 의 팝업 목록이 내부적으로 이 컴포넌트를
          쓴다.
        </Text>
      </div>

      {SIZES.map((size) => (
        <div key={size} className="flex flex-col gap-3">
          <Text variant="heading-sm">{size}</Text>
          <div className="flex w-[280px] flex-col gap-2">
            {STATES.map((state) => (
              <SelectItem
                key={state}
                label="한식"
                size={size}
                selected={state === 'selected'}
                disabled={state === 'disabled'}
                data-testid={`si-${size}-${state}`}
              />
            ))}
          </div>
        </div>
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    // selected 상태에서만 체크 아이콘이 보인다.
    const selectedMd = canvasElement.querySelector('[data-testid="si-md-selected"]')!;
    const defaultMd = canvasElement.querySelector('[data-testid="si-md-default"]')!;

    await expect(selectedMd.querySelectorAll('svg')).toHaveLength(1);
    await expect(defaultMd.querySelectorAll('svg')).toHaveLength(0);
  },
};
