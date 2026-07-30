import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect, fn, userEvent, waitFor } from 'storybook/test';

import { Toast } from '../components/Toast';
import { TOAST_LAYOUT, type ToastType } from '../components/feedback-spec';
import { RADIUS } from '../tokens/tokens';
import { Text } from '../typography/Text';

const meta = {
  title: 'Components/Toast',
  component: Toast,
  parameters: { layout: 'fullscreen' },
  args: { type: 'success', children: '맛집 등록이 완료되었습니다.', onClose: fn() },
} satisfies Meta<typeof Toast>;

export default meta;
type Story = StoryObj<typeof meta>;

const MESSAGES: Record<ToastType, string> = {
  success: '맛집 등록이 완료되었습니다.',
  error: '등록 중 오류가 발생했습니다.',
  info: '새로운 맛집 정보가 업데이트됐어요.',
  warning: '입력한 주소를 다시 확인해주세요.',
};

export const Types: Story = {
  render: () => (
    <div className="flex flex-col gap-8 bg-background-default p-8">
      <div className="flex flex-col gap-1.5">
        <Text variant="label-md" className="uppercase text-text-brand">
          Components / Toast
        </Text>
        <Text variant="display-sm" as="h1">
          Toast
        </Text>
        <Text variant="body-md" className="text-text-muted">
          error·warning 은 role=&quot;alert&quot;, success·info 는 role=&quot;status&quot; —
          실패는 즉시 읽혀야 하지만 성공 확인이 진행 중인 낭독을 끊을 이유는 없다. 너비는
          원본 주석(desktop 400 · mobile 328)대로 컨테이너가 정한다.
        </Text>
      </div>

      <div className="flex flex-col gap-3">
        <Text variant="heading-sm">desktop 400</Text>
        <div className="flex w-[400px] flex-col gap-3">
          {(Object.keys(MESSAGES) as ToastType[]).map((type) => (
            <Toast key={type} type={type} onClose={fn()} data-testid={`toast-${type}`}>
              {MESSAGES[type]}
            </Toast>
          ))}
        </div>

        <Text variant="heading-sm">mobile 328</Text>
        <div className="flex w-[328px] flex-col gap-3">
          <Toast type="success" onClose={fn()}>
            {MESSAGES.success}
          </Toast>
        </div>
      </div>
    </div>
  ),
  play: async ({ canvas }) => {
    const success = canvas.getByTestId('toast-success');
    const style = getComputedStyle(success);

    await expect(style.height).toBe(`${TOAST_LAYOUT.height}px`);
    await expect(style.borderRadius).toBe(RADIUS[TOAST_LAYOUT.radius].value);
    await expect(style.paddingLeft).toBe(`${TOAST_LAYOUT.paddingX}px`);
    await expect(style.columnGap).toBe(`${TOAST_LAYOUT.gap}px`);
    await expect(style.width).toBe('400px');

    // 긴급도에 따른 role 분기
    await expect(success).toHaveAttribute('role', 'status');
    await expect(canvas.getByTestId('toast-info')).toHaveAttribute('role', 'status');
    await expect(canvas.getByTestId('toast-error')).toHaveAttribute('role', 'alert');
    await expect(canvas.getByTestId('toast-warning')).toHaveAttribute('role', 'alert');
  },
};

/** 닫기 버튼이 실제로 콜백을 부르는지. */
export const Dismiss: Story = {
  render: (args) => (
    <div className="w-[400px] bg-background-default p-8">
      <Toast {...args} />
    </div>
  ),
  play: async ({ canvas, args }) => {
    await userEvent.click(canvas.getByRole('button', { name: '알림 닫기' }));

    await waitFor(async () => {
      await expect(args.onClose).toHaveBeenCalledOnce();
    });
  },
};
