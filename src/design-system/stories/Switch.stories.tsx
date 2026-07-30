import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { useState } from 'react';

import { expect, fn, userEvent, waitFor } from 'storybook/test';

import { Switch } from '../components/Switch';
import { SWITCH_SIZES, type SelectionSize } from '../components/selection-spec';
import { Text } from '../typography/Text';

const meta = {
  title: 'Components/Switch',
  component: Switch,
  parameters: { layout: 'fullscreen' },
  args: { label: '알림', checked: false, onChange: fn() },
} satisfies Meta<typeof Switch>;

export default meta;
type Story = StoryObj<typeof meta>;

const SIZES: SelectionSize[] = ['sm', 'md'];

export const Matrix: Story = {
  render: () => (
    <div className="flex flex-col gap-8 bg-background-default p-8">
      <div className="flex flex-col gap-1.5">
        <Text variant="label-md" className="uppercase text-text-brand">
          Components / Switch
        </Text>
        <Text variant="display-sm" as="h1">
          Switch · Selection × State × Size
        </Text>
        <Text variant="body-md" className="text-text-muted">
          Standalone-only · 단독 사용 전용 — 그룹 개념이 없고 즉시 적용되는 on/off 에만 쓴다.
          Off 썸은 회색이 아니라 text-default(진한 색)다 — 명세 그대로다.
        </Text>
      </div>

      {SIZES.map((size) => (
        <div key={size} className="flex flex-col gap-3">
          <Text variant="heading-sm">{size}</Text>
          <div className="flex flex-wrap gap-10">
            <Switch label="알림 꺼짐" size={size} checked={false} onChange={fn()} data-testid={`sw-off-${size}`} />
            <Switch label="알림 켜짐" size={size} checked onChange={fn()} data-testid={`sw-on-${size}`} />
            <Switch label="알림 꺼짐" size={size} checked={false} disabled onChange={fn()} />
            <Switch label="알림 켜짐" size={size} checked disabled onChange={fn()} />
          </div>
        </div>
      ))}
    </div>
  ),
  play: async ({ canvas }) => {
    for (const size of SIZES) {
      const spec = SWITCH_SIZES[size];
      const track = canvas.getByTestId(`sw-off-${size}`);
      const style = getComputedStyle(track);

      await expect(style.width).toBe(`${spec.trackWidth}px`);
      await expect(style.height).toBe(`${spec.trackHeight}px`);

      // role=switch + aria-checked 로 노출되는지.
      await expect(track).toHaveAttribute('role', 'switch');
      await expect(track).toHaveAttribute('aria-checked', 'false');
      await expect(canvas.getByTestId(`sw-on-${size}`)).toHaveAttribute('aria-checked', 'true');
    }
  },
};

function ControlledSwitch() {
  const [on, setOn] = useState(false);
  return <Switch label={on ? '알림 켜짐' : '알림 꺼짐'} checked={on} onChange={setOn} data-testid="sw-live" />;
}

/** 클릭·스페이스로 토글되고 썸이 실제로 이동하는지. */
export const Interaction: Story = {
  render: () => (
    <div className="bg-background-default p-8">
      <ControlledSwitch />
    </div>
  ),
  play: async ({ canvas }) => {
    const sw = canvas.getByTestId('sw-live');
    const thumb = sw.querySelector('span')!;

    await expect(sw).toHaveAttribute('aria-checked', 'false');
    const offX = thumb.getBoundingClientRect().x;

    await userEvent.click(sw);

    await waitFor(async () => {
      await expect(sw).toHaveAttribute('aria-checked', 'true');
    });
    await expect(canvas.getByText('알림 켜짐')).toBeVisible();

    // 썸이 오른쪽으로 이동했는지 — md 이동거리는 20px 다.
    await waitFor(async () => {
      const onX = thumb.getBoundingClientRect().x;
      await expect(onX - offX).toBeCloseTo(20, 0);
    });

    // 스페이스 키로도 토글
    sw.focus();
    await userEvent.keyboard(' ');
    await waitFor(async () => {
      await expect(sw).toHaveAttribute('aria-checked', 'false');
    });
  },
};

export const Playground: Story = {
  argTypes: {
    size: { control: 'inline-radio', options: SIZES },
    checked: { control: 'boolean' },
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
