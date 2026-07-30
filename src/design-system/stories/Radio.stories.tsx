import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { useState } from 'react';

import { expect, fn, userEvent, waitFor } from 'storybook/test';

import { Radio, RadioGroup } from '../components/Radio';
import { RADIO_SIZES, type SelectionSize } from '../components/selection-spec';
import { Text } from '../typography/Text';

const meta = {
  title: 'Components/Radio',
  component: RadioGroup,
  parameters: { layout: 'fullscreen' },
  args: { label: '방문 시간대', value: null, onChange: fn(), children: null },
} satisfies Meta<typeof RadioGroup>;

export default meta;
type Story = StoryObj<typeof meta>;

const SIZES: SelectionSize[] = ['sm', 'md'];

export const Matrix: Story = {
  render: () => (
    <div className="flex flex-col gap-8 bg-background-default p-8">
      <div className="flex flex-col gap-1.5">
        <Text variant="label-md" className="uppercase text-text-brand">
          Components / Radio
        </Text>
        <Text variant="display-sm" as="h1">
          Radio · Selection × State × Size
        </Text>
        <Text variant="body-md" className="text-text-muted">
          Group-only · 단독 사용 금지 — 원본 주석을 코드로 강제한다. Radio 를 RadioGroup 밖에서
          렌더하면 throw 한다. Selected 링은 border-brand 가 아니라 border-focus(2px)다.
        </Text>
      </div>

      <div className="flex flex-wrap gap-12">
        {SIZES.map((size) => (
          <div key={size} className="flex flex-col gap-4">
            <Text variant="heading-sm">{size}</Text>
            <RadioGroup label="기본" value="a" onChange={fn()} size={size}>
              <Radio value="a" label="라디오 항목" />
              <Radio value="b" label="라디오 항목" />
            </RadioGroup>
            <RadioGroup label="비활성" value="a" onChange={fn()} size={size} disabled>
              <Radio value="a" label="라디오 항목" />
              <Radio value="b" label="라디오 항목" />
            </RadioGroup>
          </div>
        ))}
      </div>
    </div>
  ),
  play: async ({ canvas, canvasElement }) => {
    const inputs = canvasElement.querySelectorAll('input[type="radio"]');
    await expect(inputs.length).toBe(8);

    // 링 실측. sm 그룹이 먼저, md 그룹이 나중에 렌더된다 — 각 그룹 첫 input 의
    // 형제 span 이 시각 링이다.
    const smRing = inputs[0].nextElementSibling as HTMLElement;
    const mdRing = inputs[4].nextElementSibling as HTMLElement;

    await expect(getComputedStyle(smRing).width).toBe(`${RADIO_SIZES.sm.ring}px`);
    await expect(getComputedStyle(mdRing).width).toBe(`${RADIO_SIZES.md.ring}px`);

    // 선택된 항목에만 점이 있다 (그룹당 value="a" 하나).
    await expect(smRing.querySelectorAll('span')).toHaveLength(1);
    await expect((inputs[1].nextElementSibling as HTMLElement).querySelectorAll('span')).toHaveLength(0);

    // fieldset legend 가 그룹 이름을 제공한다.
    await expect(canvas.getAllByRole('radiogroup')).toHaveLength(4);
  },
};

function ControlledGroup() {
  const [value, setValue] = useState<string | null>('lunch');
  return (
    <RadioGroup label="방문 시간대" value={value} onChange={setValue}>
      <Radio value="breakfast" label="아침" />
      <Radio value="lunch" label="점심" />
      <Radio value="dinner" label="저녁" />
    </RadioGroup>
  );
}

/** 클릭·화살표 키 순회가 브라우저 네이티브 동작으로 되는지. */
export const Interaction: Story = {
  render: () => (
    <div className="bg-background-default p-8">
      <ControlledGroup />
    </div>
  ),
  play: async ({ canvas }) => {
    const lunch = canvas.getByRole('radio', { name: '점심' });
    const dinner = canvas.getByRole('radio', { name: '저녁' });

    await expect(lunch).toBeChecked();

    // 클릭으로 선택 이동
    await userEvent.click(canvas.getByText('저녁'));
    await waitFor(async () => {
      await expect(dinner).toBeChecked();
    });

    // 네이티브 name 공유 덕분에 화살표 키 순회가 동작한다.
    dinner.focus();
    await userEvent.keyboard('{ArrowUp}');
    await waitFor(async () => {
      await expect(lunch).toBeChecked();
    });
    await expect(lunch).toHaveFocus();
  },
};
