import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect } from 'storybook/test';

import { Icon } from '../icons/Icon';
import { ICON_MAP, ICON_NAMES, ICON_SIZES } from '../icons/icon-map';
import { Text } from '../typography/Text';

const meta = {
  title: 'Foundation/Iconography',
  component: Icon,
  parameters: {
    layout: 'fullscreen',
  },
  // Gallery / Sizes 는 자체 render 를 쓰지만, component 를 지정해 autodocs 가
  // Icon 의 프로퍼티 표를 만들도록 한다. Playground 스토리가 이 args 를 실제로 소비한다.
  args: {
    name: 'heart',
    size: 24,
  },
} satisfies Meta<typeof Icon>;

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * 디자인 이름이 Lucide 정식 이름과 다른 15개.
 *
 * 개발자가 `error` 를 찾다가 lucide 문서에서 `circle-x` 를 봐야 하는 상황을 없애려고
 * 갤러리에 별칭을 함께 표시한다.
 */
const LUCIDE_ALIAS: Partial<Record<(typeof ICON_NAMES)[number], string>> = {
  close: 'x',
  delete: 'trash-2',
  logout: 'log-out',
  refresh: 'refresh-cw',
  warning: 'triangle-alert',
  error: 'circle-x',
  notification: 'bell',
  comment: 'message-circle',
  sort: 'arrow-up-down',
  edit: 'pencil',
  filter: 'list-filter',
  'more-horizontal': 'ellipsis',
  'more-vertical': 'ellipsis-vertical',
  home: 'house',
  share: 'share-2',
};

export const Gallery: Story = {
  render: () => (
    <div className="flex flex-col gap-6 bg-background-default p-12">
      <div className="flex items-end justify-between gap-6">
        <div className="flex flex-col gap-1.5">
          <Text variant="label-md" className="uppercase text-text-brand">
            Design Foundation / Iconography
          </Text>
          <Text variant="heading-lg" as="h1">
            Iconography · Lucide
          </Text>
          <Text variant="body-md" className="text-text-muted">
            공개 API 는 디자인 시스템 이름이다. 괄호 안은 실제 Lucide 이름.
          </Text>
        </div>
        <div className="shrink-0 rounded-xl border border-border-brand bg-background-brand-subtle px-3 py-2">
          <Text variant="label-md" className="text-text-brand">
            {ICON_NAMES.length} ICONS · {ICON_SIZES.length} SIZES
          </Text>
        </div>
      </div>

      <div className="grid grid-cols-[repeat(auto-fill,minmax(180px,1fr))] gap-2">
        {ICON_NAMES.map((name) => (
          <div
            key={name}
            data-testid={`gallery-${name}`}
            className="flex items-center gap-3 rounded-lg border border-border-default bg-background-elevated p-3"
          >
            <Icon name={name} size={24} className="shrink-0 text-text-default" />
            <div className="flex min-w-0 flex-col">
              <Text variant="label-lg" className="truncate">
                {name}
              </Text>
              {LUCIDE_ALIAS[name] ? (
                <Text variant="label-md" className="truncate text-text-muted">
                  ({LUCIDE_ALIAS[name]})
                </Text>
              ) : null}
            </div>
          </div>
        ))}
      </div>
    </div>
  ),
  play: async ({ canvas }) => {
    // 36종이 전부 렌더되는지
    for (const name of ICON_NAMES) {
      await expect(canvas.getByTestId(`gallery-${name}`)).toBeVisible();
    }

    // 별칭 표가 실제 매핑과 어긋나지 않는지 — 표만 고치고 매핑을 안 고치는 실수를 막는다.
    const mismatched = Object.entries(LUCIDE_ALIAS).filter(([name, lucideName]) => {
      const pascal = lucideName!
        .split('-')
        .map((part) => part[0].toUpperCase() + part.slice(1))
        .join('');

      return ICON_MAP[name as (typeof ICON_NAMES)[number]].displayName !== pascal;
    });

    await expect(mismatched).toEqual([]);
  },
};

export const Sizes: Story = {
  render: () => (
    <div className="flex flex-col gap-6 bg-background-default p-12">
      <div className="flex flex-col gap-1.5">
        <Text variant="label-md" className="uppercase text-text-brand">
          Design Foundation / Iconography
        </Text>
        <Text variant="heading-lg" as="h1">
          Icon Sizes
        </Text>
        <Text variant="body-md" className="text-text-muted">
          디자인에 존재하는 4개 사이즈만 허용한다. 스트로크는 lucide 기본값을 써서 축소 시 비례
          축소된다 — 16px 에서 1.33px 로, Pencil 렌더 결과와 같다.
        </Text>
      </div>

      <div className="flex flex-col">
        <div className="flex items-center gap-6 border-b border-border-default py-2">
          <Text variant="label-md" className="w-40 shrink-0 text-text-muted">
            name
          </Text>
          {ICON_SIZES.map((size) => (
            <Text key={size} variant="label-md" className="w-16 shrink-0 text-text-muted">
              {size}px
            </Text>
          ))}
        </div>

        {(['bookmark', 'heart', 'search', 'error', 'more-vertical'] as const).map((name) => (
          <div
            key={name}
            className="flex items-center gap-6 border-b border-border-default py-3 last:border-b-0"
          >
            <Text variant="label-lg" className="w-40 shrink-0">
              {name}
            </Text>
            {ICON_SIZES.map((size) => (
              <div key={size} className="flex w-16 shrink-0 justify-start">
                <Icon
                  name={name}
                  size={size}
                  className="text-text-default"
                  data-testid={`size-${name}-${size}`}
                />
              </div>
            ))}
          </div>
        ))}
      </div>

      <div className="flex flex-col gap-3 rounded-xl border border-border-default bg-background-surface p-4">
        <Text variant="heading-sm">접근성</Text>
        <div className="flex items-center gap-3">
          <Icon name="heart" size={24} className="text-text-brand" />
          <Text variant="body-md" className="text-text-subtle">
            label 없음 → <code>aria-hidden</code>. 옆 텍스트가 의미를 전달하는 장식용 아이콘.
          </Text>
        </div>
        <div className="flex items-center gap-3">
          <Icon name="close" size={24} label="닫기" className="text-text-brand" />
          <Text variant="body-md" className="text-text-subtle">
            label 있음 → <code>role=&quot;img&quot;</code> + <code>aria-label</code>. 아이콘만으로
            의미를 전달하는 경우.
          </Text>
        </div>
      </div>
    </div>
  ),
  play: async ({ canvas, canvasElement }) => {
    // 사이즈가 실제 렌더 크기로 반영되는지
    for (const size of ICON_SIZES) {
      const node = canvasElement.querySelector(`[data-testid="size-bookmark-${size}"]`);

      await expect(node).not.toBeNull();
      await expect(node!.getBoundingClientRect().width).toBeCloseTo(size, 0);
    }

    // 장식용 아이콘은 접근성 트리에서 빠져야 한다
    const labelled = canvas.getByRole('img', { name: '닫기' });
    await expect(labelled).toBeVisible();
    await expect(labelled).not.toHaveAttribute('aria-hidden');

    // label 이 없으면 role=img 가 붙지 않아 위 조회가 유일해야 한다
    await expect(canvas.getAllByRole('img')).toHaveLength(1);
  },
};

/** Controls 패널에서 name / size / label 을 바꿔보는 용도. */
export const Playground: Story = {
  argTypes: {
    name: { control: 'select', options: ICON_NAMES },
    size: { control: 'inline-radio', options: ICON_SIZES },
    label: { control: 'text' },
  },
  decorators: [
    (StoryFn) => (
      <div className="bg-background-default p-12 text-text-default">
        <StoryFn />
      </div>
    ),
  ],
};
