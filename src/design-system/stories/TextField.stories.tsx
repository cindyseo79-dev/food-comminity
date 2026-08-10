import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect, fn, userEvent, waitFor } from 'storybook/test';

import { TextField } from '../components/TextField';
import { TEXTFIELD_SIZES, type FieldSize } from '../components/field-spec';
import { RADIUS } from '../tokens/tokens';
import { Text } from '../typography/Text';

const meta = {
  title: 'Components/Text Field',
  component: TextField,
  parameters: { layout: 'fullscreen' },
  args: { label: '맛집 이름', placeholder: '장소 이름을 입력하세요', onChange: fn() },
} satisfies Meta<typeof TextField>;

export default meta;
type Story = StoryObj<typeof meta>;

const SIZES: FieldSize[] = ['sm', 'md', 'lg'];

export const Matrix: Story = {
  render: () => (
    <div className="flex flex-col gap-8 bg-background-default p-8">
      <div className="flex flex-col gap-1.5">
        <Text variant="label-md" className="uppercase text-text-brand">
          Components / Text Field
        </Text>
        <Text variant="display-sm" as="h1">
          Text Field · Type × State × Size
        </Text>
        <Text variant="body-md" className="text-text-muted">
          Pencil 컴포넌트 24개(타입 2 × 상태 4 × 사이즈 3)가 코드에서는 type · size · disabled ·
          error 프로퍼티로 접힌다. Focused 는 프로퍼티가 아니라 :focus-within 이라 매트릭스에
          없다 — 아래 States 스토리에서 실제 포커스로 확인한다.
        </Text>
      </div>

      {SIZES.map((size) => (
        <div key={size} className="flex flex-col gap-3">
          <Text variant="heading-sm">{size}</Text>
          <div className="flex flex-wrap items-start gap-4">
            <TextField
              label="맛집 이름"
              placeholder="장소 이름을 입력하세요"
              helperText="필수 입력 항목입니다."
              size={size}
              leadingIcon="search"
              trailingIcon="close"
              data-testid={`tf-default-${size}`}
            />
            <TextField
              label="맛집 이름"
              placeholder="장소 이름을 입력하세요"
              helperText="필수 입력 항목입니다."
              size={size}
              disabled
              leadingIcon="search"
              trailingIcon="close"
              data-testid={`tf-disabled-${size}`}
            />
            <TextField
              label="맛집 이름"
              placeholder="장소 이름을 입력하세요"
              helperText="입력값을 다시 확인해주세요."
              size={size}
              error
              leadingIcon="search"
              trailingIcon="close"
              data-testid={`tf-error-${size}`}
            />
            <TextField
              label="비밀번호"
              type="password"
              placeholder="비밀번호를 입력하세요"
              helperText="필수 입력 항목입니다."
              size={size}
              leadingIcon="user"
              data-testid={`tf-password-${size}`}
            />
          </div>
        </div>
      ))}
    </div>
  ),
  play: async ({ canvas }) => {
    // data-testid 는 TextField 의 ...rest 를 통해 <input> 에 그대로 붙는다.
    // 치수는 그 input 을 감싼 "Input Control" 테두리 div 에서 재야 한다.
    for (const size of SIZES) {
      const spec = TEXTFIELD_SIZES[size];
      const input = canvas.getByTestId(`tf-default-${size}`);
      const wrapper = input.closest('div')!;
      const style = getComputedStyle(wrapper);

      await expect(style.height).toBe(`${spec.height}px`);
      await expect(style.borderRadius).toBe(RADIUS[spec.radius].value);
      await expect(style.paddingLeft).toBe(`${spec.paddingX}px`);

      // disabled 는 실제로 입력이 막혀야 한다.
      await expect(canvas.getByTestId(`tf-disabled-${size}`)).toBeDisabled();

      // error 는 helper 텍스트가 바뀐다 (이 스토리에서는 사이즈마다 문구가 같으므로
      // getAllByText 로 개수만 확인한다).

      // password 타입은 실제로 마스킹되어야 한다.
      await expect(canvas.getByTestId(`tf-password-${size}`)).toHaveAttribute('type', 'password');
    }

    // error helper 텍스트가 사이즈 수(3)만큼 렌더됐는지.
    await expect(canvas.getAllByText('입력값을 다시 확인해주세요.')).toHaveLength(SIZES.length);
  },
};

export const States: Story = {
  render: (args) => (
    <div className="flex flex-col items-start gap-6 bg-background-default p-8">
      <TextField {...args} data-testid="tf-focus" />
    </div>
  ),
  play: async ({ canvas }) => {
    const input = canvas.getByTestId('tf-focus');
    const wrapper = input.closest('div')!;

    // 포커스 전: 얇은 기본 테두리
    await expect(getComputedStyle(wrapper).borderWidth).toBe('1px');

    await userEvent.click(input);

    // 포커스 후: :focus-within 이 실제로 테두리를 굵게 바꾸는지 — 클래스가 아니라
    // 브라우저가 계산한 값으로 확인한다.
    await waitFor(async () => {
      await expect(getComputedStyle(wrapper).borderWidth).toBe('2px');
    });

    await userEvent.type(input, '연남동 파스타');
    await expect(input).toHaveValue('연남동 파스타');
  },
};

/** 라벨과 input 이 실제로 연결되어 있는지 — label 클릭 시 포커스가 이동해야 한다. */
export const LabelAssociation: Story = {
  args: { label: '맛집 이름' },
  render: (args) => (
    <div className="bg-background-default p-8">
      <TextField {...args} />
    </div>
  ),
  play: async ({ canvas }) => {
    const input = canvas.getByLabelText('맛집 이름');
    await expect(input).not.toHaveFocus();

    await userEvent.click(canvas.getByText('맛집 이름'));
    await expect(input).toHaveFocus();
  },
};

/**
 * trailing 아이콘은 기본적으로 장식이다. `onTrailingIconClick` 을 넘길 때만 버튼이 된다 —
 * 시안 08·09(CCCIj · MllwR) 검색창의 X 가 그 경우다.
 *
 * 아무 일도 하지 않는 X 를 검색창에 두지 않기 위해 열어둔 프로퍼티라, 넘기지 않았을 때는
 * 버튼이 되지 않는 것까지 함께 확인한다.
 */
export const TrailingIconAction: Story = {
  args: {
    label: '장소 검색',
    leadingIcon: 'search',
    trailingIcon: 'close',
    trailingIconLabel: '검색어 지우기',
    defaultValue: '망원동 티라미수',
    size: 'lg',
    helperText: '검색 결과 3개',
  },
  render: (args) => (
    <div className="flex flex-col gap-6 bg-background-default p-8">
      <TextField {...args} onTrailingIconClick={fn()} />
      {/* onTrailingIconClick 없이 같은 아이콘 — 버튼이 아니라 그냥 그려진 도형이다. */}
      <TextField {...args} label="장소 검색 (장식)" helperText="누를 수 없는 trailing 아이콘" />
    </div>
  ),
  play: async ({ canvas }) => {
    const buttons = canvas.getAllByRole('button', { name: '검색어 지우기' });
    await expect(buttons).toHaveLength(1);

    await userEvent.click(buttons[0]);
    await expect(buttons[0]).toBeVisible();
  },
};

export const Playground: Story = {
  args: { helperText: '필수 입력 항목입니다.' },
  argTypes: {
    size: { control: 'inline-radio', options: SIZES },
    type: { control: 'inline-radio', options: ['text', 'password'] },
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
