import { describe, expect, test } from 'vitest';

import { ICON_MAP, ICON_NAMES, ICON_SIZES } from './icon-map';

/**
 * 아이콘 매핑 검증.
 *
 * 기대값은 추측이 아니라 Pencil 이 실제로 렌더한 결과에서 뽑았다:
 * mcp__pencil__export_html 로 아이콘 노드를 내보내면 `data-icon-name` 속성에
 * Pencil 이 해석한 Lucide 정식 이름이 들어있다.
 *
 * 추측했으면 틀렸을 것들:
 *   error  -> circle-alert 가 아니라 circle-x
 *   edit   -> square-pen 이 아니라 pencil
 *   filter -> funnel 이 아니라 list-filter
 *   home   -> home 이 아니라 house
 */

/** 디자인 시스템 이름 -> 기대하는 lucide-react 컴포넌트의 displayName. */
const EXPECTED: Record<string, string> = {
  // 이름이 그대로인 21개
  'arrow-left': 'ArrowLeft',
  'arrow-right': 'ArrowRight',
  'arrow-up': 'ArrowUp',
  'arrow-down': 'ArrowDown',
  'chevron-left': 'ChevronLeft',
  'chevron-right': 'ChevronRight',
  'chevron-up': 'ChevronUp',
  'chevron-down': 'ChevronDown',
  calendar: 'Calendar',
  copy: 'Copy',
  menu: 'Menu',
  search: 'Search',
  plus: 'Plus',
  bookmark: 'Bookmark',
  check: 'Check',
  info: 'Info',
  user: 'User',
  settings: 'Settings',
  heart: 'Heart',
  star: 'Star',
  image: 'Image',

  // 별칭이 필요한 15개
  close: 'X',
  delete: 'Trash2',
  logout: 'LogOut',
  refresh: 'RefreshCw',
  warning: 'TriangleAlert',
  error: 'CircleX',
  notification: 'Bell',
  comment: 'MessageCircle',
  sort: 'ArrowUpDown',
  edit: 'Pencil',
  filter: 'ListFilter',
  'more-horizontal': 'Ellipsis',
  'more-vertical': 'EllipsisVertical',
  home: 'House',
  share: 'Share2',
};

describe('아이콘 커버리지', () => {
  test('디자인 시스템 아이콘 36종을 모두 제공한다', () => {
    expect(ICON_NAMES).toHaveLength(36);
  });

  test('사이즈는 디자인에 있는 4개로 제한된다', () => {
    expect(ICON_SIZES).toEqual([16, 20, 24, 32]);
  });

  test('모든 이름이 렌더 가능한 React 컴포넌트로 매핑된다', () => {
    // 없는 export 를 참조하면 undefined 가 되므로 오타와 버전 불일치를 함께 잡는다.
    // lucide-react v1 아이콘은 forwardRef 객체이므로 함수가 아니다.
    const broken = ICON_NAMES.filter((name) => {
      const icon = ICON_MAP[name] as unknown as {
        $$typeof?: symbol;
        render?: unknown;
      } | undefined;

      return (
        icon?.$$typeof !== Symbol.for('react.forward_ref') ||
        typeof icon.render !== 'function'
      );
    });

    expect(broken).toEqual([]);
  });

  test('ICON_NAMES 와 ICON_MAP 의 키가 일치한다', () => {
    expect([...ICON_NAMES].sort()).toEqual(Object.keys(ICON_MAP).sort());
  });
});

describe('Lucide 이름 매핑', () => {
  test('Pencil 이 렌더한 아이콘과 같은 컴포넌트를 가리킨다', () => {
    const wrong = ICON_NAMES.filter(
      (name) => ICON_MAP[name].displayName !== EXPECTED[name]
    ).map((name) => `${name}: 기대=${EXPECTED[name]} 실제=${ICON_MAP[name].displayName}`);

    expect(wrong).toEqual([]);
  });

  test('기대값 표가 36종을 모두 덮는다', () => {
    // EXPECTED 에 빠진 이름이 있으면 위 테스트가 undefined 와 비교해 조용히 통과할 수 있다.
    const uncovered = ICON_NAMES.filter((name) => !(name in EXPECTED));

    expect(uncovered).toEqual([]);
  });
});
