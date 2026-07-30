import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect } from 'storybook/test';

import { MenuItem } from '../components/MenuItem';
import { MENU_ITEM_SIZES, type MenuItemSize } from '../components/overlay-spec';
import { Text } from '../typography/Text';

const meta = {
  title: 'Components/Menu Item',
  component: MenuItem,
  parameters: { layout: 'fullscreen' },
  args: { label: '수정하기', icon: 'edit' },
} satisfies Meta<typeof MenuItem>;

export default meta;
type Story = StoryObj<typeof meta>;

const SIZES: MenuItemSize[] = ['sm', 'md', 'lg'];

export const Matrix: Story = {
  render: () => (
    <div className="flex flex-col gap-8 bg-background-default p-8">
      <div className="flex flex-col gap-1.5">
        <Text variant="label-md" className="uppercase text-text-brand">
          Components / Menu Item
        </Text>
        <Text variant="display-sm" as="h1">
          Menu Item · Type × State × Size
        </Text>
        <Text variant="body-md" className="text-text-muted">
          라벨은 세 사이즈 모두 body-lg(16px). Disabled 는 색 교체에 더해 원본대로 opacity
          0.65 를 겹친다. Destructive 는 text-error.
        </Text>
      </div>

      {SIZES.map((size) => (
        <div key={size} className="flex flex-col gap-3">
          <Text variant="heading-sm">{size}</Text>
          <div className="flex w-[190px] flex-col gap-2" role="menu" aria-label={`${size} 예시`}>
            <MenuItem label="수정하기" icon="edit" size={size} data-testid={`mi-default-${size}`} />
            <MenuItem label="수정하기" icon="edit" size={size} disabled />
            <MenuItem label="삭제하기" icon="delete" size={size} destructive data-testid={`mi-destructive-${size}`} />
            <MenuItem label="삭제하기" icon="delete" size={size} destructive disabled />
            <MenuItem label="아이콘 없음" size={size} />
          </div>
        </div>
      ))}
    </div>
  ),
  play: async ({ canvas }) => {
    for (const size of SIZES) {
      const spec = MENU_ITEM_SIZES[size];
      const item = canvas.getByTestId(`mi-default-${size}`);
      const style = getComputedStyle(item);

      await expect(style.height).toBe(`${spec.height}px`);
      await expect(style.borderRadius).toBe('8px');
      await expect(style.paddingLeft).toBe('12px');
      // 라벨은 사이즈와 무관하게 16px
      await expect(style.fontSize).toBe('16px');

      // 아이콘 크기 분기 (sm 16 / md·lg 20)
      const icon = item.querySelector('svg')!;
      await expect(icon.getAttribute('width')).toBe(String(spec.icon));
    }
  },
};

export const Playground: Story = {
  argTypes: {
    size: { control: 'inline-radio', options: SIZES },
    destructive: { control: 'boolean' },
    disabled: { control: 'boolean' },
  },
  decorators: [
    (StoryFn) => (
      <div className="w-[214px] bg-background-default p-12" role="menu" aria-label="플레이그라운드">
        <StoryFn />
      </div>
    ),
  ],
};
