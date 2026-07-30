import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ArrowUpDown,
  Bell,
  Bookmark,
  Calendar,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  CircleX,
  Copy,
  Ellipsis,
  EllipsisVertical,
  Heart,
  House,
  Image,
  Info,
  ListFilter,
  LogOut,
  Menu,
  MessageCircle,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Settings,
  Share2,
  Star,
  Trash2,
  TriangleAlert,
  User,
  X,
  type LucideIcon,
} from 'lucide-react';

/**
 * 디자인 시스템 아이콘 이름 -> lucide-react 컴포넌트.
 *
 * 공개 API 는 **디자인 시스템 이름**이다 (`close`, `delete`, `error` …).
 * Lucide 정식 이름을 그대로 노출하지 않는 이유: 디자이너가 .pen 에서 쓰는 이름으로
 * 개발자가 찾을 수 있어야 하고, Lucide 가 아이콘 이름을 정리해도 이 경계에서 흡수된다.
 *
 * 매핑 근거: mcp__pencil__export_html 로 내보낸 아이콘 노드의 `data-icon-name` 속성.
 * Pencil 이 실제로 어떤 아이콘을 렌더하는지 확인한 결과이며, icon-map.test.ts 가 이를 고정한다.
 */
export const ICON_MAP = {
  'arrow-left': ArrowLeft,
  'arrow-right': ArrowRight,
  'arrow-up': ArrowUp,
  'arrow-down': ArrowDown,
  'chevron-left': ChevronLeft,
  'chevron-right': ChevronRight,
  'chevron-up': ChevronUp,
  'chevron-down': ChevronDown,
  home: House,
  calendar: Calendar,
  copy: Copy,
  refresh: RefreshCw,
  logout: LogOut,
  close: X,
  menu: Menu,
  search: Search,
  filter: ListFilter,
  sort: ArrowUpDown,
  plus: Plus,
  edit: Pencil,
  delete: Trash2,
  bookmark: Bookmark,
  share: Share2,
  'more-horizontal': Ellipsis,
  'more-vertical': EllipsisVertical,
  check: Check,
  info: Info,
  warning: TriangleAlert,
  error: CircleX,
  user: User,
  settings: Settings,
  notification: Bell,
  heart: Heart,
  star: Star,
  comment: MessageCircle,
  image: Image,
} as const satisfies Record<string, LucideIcon>;

/** 디자인 시스템 아이콘 이름. */
export type IconName = keyof typeof ICON_MAP;

/** 원본 프레임의 렌더 순서 (20행 × 2열). 갤러리 스토리가 이 순서를 따른다. */
export const ICON_NAMES = Object.keys(ICON_MAP) as IconName[];

/**
 * 디자인에 존재하는 4개 사이즈. 리터럴 유니온으로 제한해
 * 디자인에 없는 크기를 타입 단계에서 막는다.
 */
export const ICON_SIZES = [16, 20, 24, 32] as const;

export type IconSize = (typeof ICON_SIZES)[number];
