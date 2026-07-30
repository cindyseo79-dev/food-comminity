import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { useState } from 'react';

import { expect, fn, userEvent, waitFor } from 'storybook/test';

import { Chip } from '../components/Chip';
import { CHIP_SIZES, type SelectionSize } from '../components/selection-spec';
import { Text } from '../typography/Text';

const meta = {
  title: 'Components/Chip',
  component: Chip,
  parameters: { layout: 'fullscreen' },
  args: { label: '추천', icon: 'star', onClick: fn() },
} satisfies Meta<typeof Chip>;

export default meta;
type Story = StoryObj<typeof meta>;

const SIZES: SelectionSize[] = ['sm', 'md'];

export const Matrix: Story = {
  render: () => (
    <div className="flex flex-col gap-8 bg-background-default p-8">
      <div className="flex flex-col gap-1.5">
        <Text variant="label-md" className="uppercase text-text-brand">
          Components / Chip
        </Text>
        <Text variant="display-sm" as="h1">
          Chip · Selection × State × Size
        </Text>
        <Text variant="body-md" className="text-text-muted">
          필터 토글 용도라 aria-pressed 버튼으로 구현했다. radius 는 높이의 절반이라 알약
          의도로 판단해 rounded-full 을 쓴다. 스페이싱 명세의 &ldquo;spacing-8: 칩 나열&rdquo;
          에 따라 gap-2 로 나열한다.
        </Text>
      </div>

      {SIZES.map((size) => (
        <div key={size} className="flex flex-col gap-3">
          <Text variant="heading-sm">{size}</Text>
          <div className="flex flex-wrap gap-2">
            <Chip label="추천" icon="star" size={size} data-testid={`chip-un-${size}`} />
            <Chip label="선택됨" icon="star" size={size} selected data-testid={`chip-sel-${size}`} />
            <Chip label="추천" icon="star" size={size} disabled />
            <Chip label="선택됨" icon="star" size={size} selected disabled />
            <Chip label="아이콘 없음" size={size} />
          </div>
        </div>
      ))}
    </div>
  ),
  play: async ({ canvas }) => {
    for (const size of SIZES) {
      const spec = CHIP_SIZES[size];
      const chip = canvas.getByTestId(`chip-un-${size}`);
      const style = getComputedStyle(chip);

      await expect(style.height).toBe(`${spec.height}px`);
      await expect(style.paddingLeft).toBe(`${spec.paddingX}px`);
      // 알약: radius 가 높이 절반 이상으로 계산되어야 한다.
      await expect(Number.parseFloat(style.borderRadius)).toBeGreaterThanOrEqual(spec.height / 2);

      await expect(chip).toHaveAttribute('aria-pressed', 'false');
      await expect(canvas.getByTestId(`chip-sel-${size}`)).toHaveAttribute('aria-pressed', 'true');
    }
  },
};

function FilterChips() {
  const [active, setActive] = useState<Set<string>>(new Set(['추천']));
  const toggle = (name: string) =>
    setActive((prev) => {
      const next = new Set(prev);
      if (next.has(name)) next.delete(name);
      else next.add(name);
      return next;
    });

  return (
    <div className="flex gap-2">
      {['추천', '신규', '인기'].map((name) => (
        <Chip key={name} label={name} selected={active.has(name)} onClick={() => toggle(name)} />
      ))}
    </div>
  );
}

/** 다중 선택 필터로 토글되는지. */
export const Interaction: Story = {
  render: () => (
    <div className="bg-background-default p-8">
      <FilterChips />
    </div>
  ),
  play: async ({ canvas }) => {
    const recommended = canvas.getByRole('button', { name: '추천' });
    const fresh = canvas.getByRole('button', { name: '신규' });

    await expect(recommended).toHaveAttribute('aria-pressed', 'true');
    await expect(fresh).toHaveAttribute('aria-pressed', 'false');

    await userEvent.click(fresh);
    await waitFor(async () => {
      await expect(fresh).toHaveAttribute('aria-pressed', 'true');
    });
    // 라디오와 달리 다중 선택 — 기존 선택이 유지된다.
    await expect(recommended).toHaveAttribute('aria-pressed', 'true');

    await userEvent.click(recommended);
    await waitFor(async () => {
      await expect(recommended).toHaveAttribute('aria-pressed', 'false');
    });
  },
};

export const Playground: Story = {
  argTypes: {
    size: { control: 'inline-radio', options: SIZES },
    selected: { control: 'boolean' },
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
