import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect, userEvent, waitFor } from 'storybook/test';

import { Textarea } from '../components/Textarea';
import { Text } from '../typography/Text';

const meta = {
  title: 'Components/Textarea',
  component: Textarea,
  parameters: { layout: 'fullscreen' },
  args: {
    label: '맛집 내용',
    placeholder: '방문 후기와 추천 메뉴를 입력하세요.\n최대 300자까지 작성할 수 있어요.',
  },
} satisfies Meta<typeof Textarea>;

export default meta;
type Story = StoryObj<typeof meta>;

export const States: Story = {
  render: () => (
    <div className="flex flex-col gap-8 bg-background-default p-8">
      <div className="flex flex-col gap-1.5">
        <Text variant="label-md" className="uppercase text-text-brand">
          Components / Textarea
        </Text>
        <Text variant="display-sm" as="h1">
          Textarea
        </Text>
        <Text variant="body-md" className="text-text-muted">
          원본에 사이즈 변형이 없다 (높이 96 고정, 너비 fill). Focused 는 :focus 로 직접 표현한다.
        </Text>
      </div>

      <div className="flex flex-wrap gap-4">
        <div className="w-[320px]">
          <Textarea
            label="맛집 내용"
            placeholder="방문 후기와 추천 메뉴를 입력하세요."
            helperText="이웃에게 도움이 되는 내용을 남겨주세요."
            maxLength={300}
            data-testid="ta-default"
          />
        </div>
        <div className="w-[320px]">
          <Textarea
            label="맛집 내용"
            placeholder="방문 후기와 추천 메뉴를 입력하세요."
            helperText="이웃에게 도움이 되는 내용을 남겨주세요."
            maxLength={300}
            disabled
            data-testid="ta-disabled"
          />
        </div>
        <div className="w-[320px]">
          <Textarea
            label="맛집 내용"
            placeholder="방문 후기와 추천 메뉴를 입력하세요."
            helperText="내용을 10자 이상 입력해주세요."
            maxLength={300}
            error
            data-testid="ta-error"
          />
        </div>
      </div>
    </div>
  ),
  play: async ({ canvas }) => {
    const disabled = canvas.getByTestId('ta-disabled');
    await expect(disabled).toBeDisabled();

    await expect(canvas.getByText('내용을 10자 이상 입력해주세요.')).toBeVisible();

    // 카운터 초기값
    const counters = canvas.getAllByText('0 / 300');
    await expect(counters).toHaveLength(3);
  },
};

/** 글자 수 카운터가 실제 입력에 반응하는지. */
export const CharacterCounter: Story = {
  args: { maxLength: 20 },
  render: (args) => (
    <div className="w-[320px] bg-background-default p-8">
      <Textarea {...args} data-testid="ta-counter" />
    </div>
  ),
  play: async ({ canvas }) => {
    const textarea = canvas.getByTestId('ta-counter');

    await expect(canvas.getByText('0 / 20')).toBeVisible();

    await userEvent.type(textarea, '연남동 파스타'); // 공백 포함 7자

    await waitFor(async () => {
      await expect(canvas.getByText('7 / 20')).toBeVisible();
    });

    // maxLength 를 실제로 강제하는지 — 20자를 넘는 입력은 브라우저가 자른다.
    await userEvent.type(textarea, '이 문장은 스무 글자를 훌쩍 넘기는 아주 긴 문장입니다');
    await expect((textarea as HTMLTextAreaElement).value.length).toBeLessThanOrEqual(20);
  },
};

/** 포커스 시 테두리가 굵어지는지 — :focus 직접 적용을 확인한다. */
export const FocusRing: Story = {
  render: (args) => (
    <div className="w-[320px] bg-background-default p-8">
      <Textarea {...args} data-testid="ta-focus" />
    </div>
  ),
  play: async ({ canvas }) => {
    const textarea = canvas.getByTestId('ta-focus');

    await expect(getComputedStyle(textarea).borderWidth).toBe('1px');

    await userEvent.click(textarea);

    await waitFor(async () => {
      await expect(getComputedStyle(textarea).borderWidth).toBe('2px');
    });
  },
};
