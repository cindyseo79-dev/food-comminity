import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { useState } from 'react';

import { expect, fn, userEvent, waitFor, within } from 'storybook/test';

import { Select, type SelectOption } from '../components/Select';
import { Text } from '../typography/Text';

const CATEGORY_OPTIONS: SelectOption[] = [
  { value: 'korean', label: '한식' },
  { value: 'japanese', label: '일식' },
  { value: 'chinese', label: '중식' },
  { value: 'western', label: '양식', disabled: true },
  { value: 'cafe', label: '카페' },
];

const meta = {
  title: 'Components/Select',
  component: Select,
  parameters: { layout: 'fullscreen' },
  args: {
    label: '카테고리',
    options: CATEGORY_OPTIONS,
    value: null,
    onChange: fn(),
    placeholder: '카테고리를 선택하세요',
    helperText: '한 가지를 선택해주세요.',
  },
} satisfies Meta<typeof Select>;

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * 실제로 값을 들고 있어야 하는 스토리를 위한 제어 래퍼.
 * Select 는 완전 제어 컴포넌트라 스토리 쪽에서 상태를 가져야 클릭이 반영된다.
 */
function ControlledSelect(props: Parameters<typeof Select>[0]) {
  const [value, setValue] = useState(props.value);
  return <Select {...props} value={value} onChange={(v) => { setValue(v); props.onChange(v); }} />;
}

export const Default: Story = {
  render: () => (
    <div className="flex flex-col gap-8 bg-background-default p-8">
      <div className="flex flex-col gap-1.5">
        <Text variant="label-md" className="uppercase text-text-brand">
          Components / Select
        </Text>
        <Text variant="display-sm" as="h1">
          Select
        </Text>
        <Text variant="body-md" className="text-text-muted">
          네이티브 &lt;select&gt; 대신 WAI-ARIA Listbox Popup 패턴으로 구현했다 — 선택 항목의
          브랜드 배경·체크 아이콘을 OS 렌더 팝업으로는 재현할 수 없기 때문이다.
        </Text>
      </div>

      <div className="flex flex-wrap gap-6">
        <div className="w-[290px]">
          <ControlledSelect
            label="카테고리"
            options={CATEGORY_OPTIONS}
            value={null}
            onChange={fn()}
            placeholder="카테고리를 선택하세요"
            helperText="한 가지를 선택해주세요."
            data-testid="sel-default"
          />
        </div>
        <div className="w-[290px]">
          <Select
            label="카테고리"
            options={CATEGORY_OPTIONS}
            value="korean"
            onChange={fn()}
            disabled
            helperText="한 가지를 선택해주세요."
          />
        </div>
        <div className="w-[290px]">
          <Select
            label="카테고리"
            options={CATEGORY_OPTIONS}
            value={null}
            onChange={fn()}
            placeholder="카테고리를 선택하세요"
            error
            helperText="카테고리를 선택해주세요."
          />
        </div>
      </div>
    </div>
  ),
};

/** 마우스 클릭으로 여닫고 선택하는 기본 플로우. */
export const ClickToSelect: Story = {
  render: () => (
    <div className="w-[290px] bg-background-default p-8">
      <ControlledSelect
        label="카테고리"
        options={CATEGORY_OPTIONS}
        value={null}
        onChange={fn()}
        placeholder="카테고리를 선택하세요"
      />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const trigger = canvas.getByRole('button', { name: /카테고리/ });

    await expect(trigger).toHaveAttribute('aria-expanded', 'false');

    await userEvent.click(trigger);
    await expect(trigger).toHaveAttribute('aria-expanded', 'true');

    const listbox = canvas.getByRole('listbox');
    await expect(within(listbox).getAllByRole('option')).toHaveLength(CATEGORY_OPTIONS.length);

    await userEvent.click(within(listbox).getByText('일식'));

    // 선택 후 닫히고 트리거에 값이 반영된다.
    await waitFor(async () => {
      await expect(trigger).toHaveAttribute('aria-expanded', 'false');
    });
    await expect(trigger).toHaveTextContent('일식');
    await expect(trigger).toHaveFocus();
  },
};

/** 키보드만으로 열기 · 이동 · 선택 · 닫기가 되는지. */
export const KeyboardNavigation: Story = {
  render: () => (
    <div className="w-[290px] bg-background-default p-8">
      <ControlledSelect
        label="카테고리"
        options={CATEGORY_OPTIONS}
        value={null}
        onChange={fn()}
        placeholder="카테고리를 선택하세요"
      />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const trigger = canvas.getByRole('button', { name: /카테고리/ });

    trigger.focus();
    await userEvent.keyboard('{ArrowDown}');

    await waitFor(async () => {
      await expect(trigger).toHaveAttribute('aria-expanded', 'true');
    });

    // 열리면 첫 항목(한식)으로 포커스가 이동한다.
    const first = canvas.getByRole('option', { name: '한식' });
    await waitFor(async () => {
      await expect(first).toHaveFocus();
    });

    // 아래로 두 번 이동 -> 중식. 세 번째(양식)는 disabled 라 건너뛴다.
    await userEvent.keyboard('{ArrowDown}');
    await expect(canvas.getByRole('option', { name: '일식' })).toHaveFocus();

    await userEvent.keyboard('{ArrowDown}');
    await expect(canvas.getByRole('option', { name: '중식' })).toHaveFocus();

    await userEvent.keyboard('{ArrowDown}'); // 양식(disabled) 은 건너뛰고 카페로
    await expect(canvas.getByRole('option', { name: '카페' })).toHaveFocus();

    await userEvent.keyboard('{Enter}');

    await waitFor(async () => {
      await expect(trigger).toHaveAttribute('aria-expanded', 'false');
    });
    await expect(trigger).toHaveTextContent('카페');
    await expect(trigger).toHaveFocus();
  },
};

/** Escape 로 선택 없이 닫고 트리거로 포커스가 돌아오는지. */
export const EscapeCloses: Story = {
  render: () => (
    <div className="w-[290px] bg-background-default p-8">
      <ControlledSelect
        label="카테고리"
        options={CATEGORY_OPTIONS}
        value={null}
        onChange={fn()}
        placeholder="카테고리를 선택하세요"
      />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const trigger = canvas.getByRole('button', { name: /카테고리/ });

    await userEvent.click(trigger);
    await expect(canvas.getByRole('listbox')).toBeVisible();

    await userEvent.keyboard('{Escape}');

    await waitFor(async () => {
      await expect(canvas.queryByRole('listbox')).toBeNull();
    });
    await expect(trigger).toHaveFocus();
    // 선택 없이 닫혔으므로 placeholder 가 유지된다.
    await expect(trigger).toHaveTextContent('카테고리를 선택하세요');
  },
};

export const Playground: Story = {
  argTypes: {
    error: { control: 'boolean' },
    disabled: { control: 'boolean' },
  },
  render: (args) => <ControlledSelect {...args} />,
  decorators: [
    (StoryFn) => (
      <div className="w-[290px] bg-background-default p-12">
        <StoryFn />
      </div>
    ),
  ],
};
