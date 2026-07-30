import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { useState } from 'react';

import { expect, fn, userEvent, waitFor } from 'storybook/test';

import { Checkbox } from '../components/Checkbox';
import { CHECKBOX_SIZES, type SelectionSize } from '../components/selection-spec';
import { Text } from '../typography/Text';

const meta = {
  title: 'Components/Checkbox',
  component: Checkbox,
  parameters: { layout: 'fullscreen' },
  args: { label: '선택 항목', onChange: fn() },
} satisfies Meta<typeof Checkbox>;

export default meta;
type Story = StoryObj<typeof meta>;

const SIZES: SelectionSize[] = ['sm', 'md'];

export const Matrix: Story = {
  render: () => (
    <div className="flex flex-col gap-8 bg-background-default p-8">
      <div className="flex flex-col gap-1.5">
        <Text variant="label-md" className="uppercase text-text-brand">
          Components / Checkbox
        </Text>
        <Text variant="display-sm" as="h1">
          Checkbox · Selection × State × Size
        </Text>
        <Text variant="body-md" className="text-text-muted">
          Checked 상태에서도 테두리는 border-default 그대로이고, Error + Checked 는 배경이
          destructive 로 바뀐다 — 명세에서 확인한 비직관적인 값들이다.
        </Text>
      </div>

      {SIZES.map((size) => (
        <div key={size} className="flex flex-col gap-3">
          <Text variant="heading-sm">{size}</Text>
          <div className="grid w-fit grid-cols-3 gap-x-10 gap-y-2">
            <Checkbox label="선택 항목" size={size} checked={false} onChange={fn()} data-testid={`cb-un-def-${size}`} />
            <Checkbox label="선택 항목" size={size} checked={false} disabled onChange={fn()} />
            <Checkbox label="선택 항목" size={size} checked={false} error onChange={fn()} />
            <Checkbox label="선택 항목" size={size} checked onChange={fn()} data-testid={`cb-ch-def-${size}`} />
            <Checkbox label="선택 항목" size={size} checked disabled onChange={fn()} />
            <Checkbox label="선택 항목" size={size} checked error onChange={fn()} />
            <Checkbox label="선택 항목" size={size} indeterminate onChange={fn()} data-testid={`cb-ind-def-${size}`} />
            <Checkbox label="선택 항목" size={size} indeterminate disabled onChange={fn()} />
            <Checkbox label="선택 항목" size={size} indeterminate error onChange={fn()} />
          </div>
        </div>
      ))}
    </div>
  ),
  play: async ({ canvas }) => {
    for (const size of SIZES) {
      const spec = CHECKBOX_SIZES[size];

      // 컨트롤 박스 실측 — input 은 sr-only 이므로 형제 span 에서 잰다.
      const input = canvas.getByTestId(`cb-un-def-${size}`);
      const box = input.nextElementSibling as HTMLElement;
      const style = getComputedStyle(box);

      await expect(style.width).toBe(`${spec.control}px`);
      await expect(style.height).toBe(`${spec.control}px`);
      await expect(style.borderRadius).toBe('4px');

      // indeterminate 는 DOM 프로퍼티로 반영되어야 한다.
      const ind = canvas.getByTestId(`cb-ind-def-${size}`) as HTMLInputElement;
      await expect(ind.indeterminate).toBe(true);

      // checked 는 체크 마크가, unchecked 는 아무 마크도 없어야 한다.
      const checkedBox = canvas.getByTestId(`cb-ch-def-${size}`).nextElementSibling!;
      await expect(checkedBox.querySelectorAll('svg')).toHaveLength(1);
      await expect(box.querySelectorAll('svg')).toHaveLength(0);
    }
  },
};

function ControlledCheckbox() {
  const [checked, setChecked] = useState(false);
  return (
    <Checkbox
      label="약관에 동의합니다"
      checked={checked}
      onChange={(event) => setChecked(event.target.checked)}
      data-testid="cb-live"
    />
  );
}

/** 라벨 클릭·스페이스 키로 실제 토글되는지. */
export const Interaction: Story = {
  render: () => (
    <div className="bg-background-default p-8">
      <ControlledCheckbox />
    </div>
  ),
  play: async ({ canvas }) => {
    const input = canvas.getByTestId('cb-live') as HTMLInputElement;
    await expect(input).not.toBeChecked();

    // 라벨 텍스트 클릭으로 토글
    await userEvent.click(canvas.getByText('약관에 동의합니다'));
    await waitFor(async () => {
      await expect(input).toBeChecked();
    });

    // 스페이스 키로 다시 해제
    input.focus();
    await userEvent.keyboard(' ');
    await waitFor(async () => {
      await expect(input).not.toBeChecked();
    });
  },
};

export const Playground: Story = {
  args: { checked: false },
  argTypes: {
    size: { control: 'inline-radio', options: SIZES },
    checked: { control: 'boolean' },
    indeterminate: { control: 'boolean' },
    error: { control: 'boolean' },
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
