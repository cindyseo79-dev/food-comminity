import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect } from 'storybook/test';

import { IconButton } from '../components/IconButton';
import { ICON_BUTTON_SIZE, type IconButtonVariant } from '../components/icon-button-spec';
import { ICON_NAMES } from '../icons/icon-map';
import { Text } from '../typography/Text';

const meta = {
  title: 'Components/Icon Button',
  component: IconButton,
  parameters: { layout: 'fullscreen' },
  args: { name: 'heart', label: '찜하기', variant: 'ghost' },
} satisfies Meta<typeof IconButton>;

export default meta;
type Story = StoryObj<typeof meta>;

const VARIANTS: IconButtonVariant[] = ['ghost', 'circleBrand', 'circleNeutral'];

/** 36종 전부를 넣으면 페이지가 길어지므로 앞 12개만 예시로 보인다. */
const GALLERY_ICONS = ICON_NAMES.slice(0, 12);

export const Variants: Story = {
  render: () => (
    <div className="flex flex-col gap-8 bg-background-default p-8">
      <div className="flex flex-col gap-1.5">
        <Text variant="label-md" className="uppercase text-text-brand">
          Components / Icon Button
        </Text>
        <Text variant="display-sm" as="h1">
          Icon Button
        </Text>
        <Text variant="body-md" className="text-text-muted">
          48×48 · 아이콘 24 · 원형. 원본 이름의 <code>Heart</code> 는 변형 축이 아니라 예시 아이콘이라
          <code>name</code> 프로퍼티로 열었다.
        </Text>
      </div>

      <div className="flex items-center gap-8">
        {VARIANTS.map((variant) => (
          <div key={variant} className="flex flex-col items-center gap-2">
            <IconButton
              name="heart"
              variant={variant}
              label="찜하기"
              data-testid={`ib-${variant}`}
            />
            <Text variant="label-md" className="text-text-muted">
              {variant}
            </Text>
          </div>
        ))}
        <div className="flex flex-col items-center gap-2">
          <IconButton name="heart" variant="circleBrand" label="찜하기" disabled data-testid="ib-disabled" />
          <Text variant="label-md" className="text-text-muted">
            disabled
          </Text>
        </div>
      </div>

      <div className="flex flex-col gap-3">
        <Text variant="heading-sm">아이콘 36종 전부 사용 가능</Text>
        <div className="flex flex-wrap gap-2">
          {GALLERY_ICONS.map((name) => (
            <IconButton key={name} name={name} variant="circleNeutral" label={name} />
          ))}
        </div>
      </div>
    </div>
  ),
  play: async ({ canvas }) => {
    for (const variant of VARIANTS) {
      const node = canvas.getByTestId(`ib-${variant}`);
      const style = getComputedStyle(node);

      await expect(style.height).toBe(`${ICON_BUTTON_SIZE.box}px`);
      await expect(style.width).toBe(`${ICON_BUTTON_SIZE.box}px`);
      // radius 24 = 높이의 절반 -> 원형. rounded-full 이 실제로 원을 만드는지.
      await expect(Number.parseFloat(style.borderRadius)).toBeGreaterThanOrEqual(
        ICON_BUTTON_SIZE.box / 2
      );
    }

    // 아이콘 전용 버튼은 접근성 이름이 필수다 — label 이 aria-label 로 나가는지.
    // '찜하기' 버튼은 변형 3개 + disabled 1개로 4개다.
    await expect(canvas.getAllByRole('button', { name: '찜하기' })).toHaveLength(4);
    await expect(canvas.getByTestId('ib-ghost')).toHaveAttribute('aria-label', '찜하기');

    // 아이콘 갤러리 버튼은 아이콘 이름을 접근성 이름으로 쓴다.
    // 갤러리는 ICON_NAMES 앞 12개(arrow · chevron · home · calendar · copy · refresh)다.
    await expect(canvas.getByRole('button', { name: GALLERY_ICONS[0] })).toBeTruthy();
    await expect(canvas.getAllByRole('button')).toHaveLength(4 + GALLERY_ICONS.length);

    await expect(canvas.getByTestId('ib-disabled')).toBeDisabled();
  },
};

export const Playground: Story = {
  argTypes: {
    name: { control: 'select', options: ICON_NAMES },
    variant: { control: 'inline-radio', options: VARIANTS },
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
