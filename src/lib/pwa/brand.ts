import { PRIMITIVE_COLORS, SEMANTIC_COLORS } from '@/design-system/tokens/tokens';

/**
 * manifest 와 theme-color 가 쓰는 색.
 *
 * manifest.json 과 <meta name="theme-color"> 는 CSS 변수를 읽지 못해 리터럴이 필요하다.
 * 값을 새로 적는 대신 토큰 미러에서 끌어와, 디자인 토큰이 바뀌면 여기도 따라 바뀌게 한다.
 *
 * 앱 배경과 같은 색을 쓴다. 스플래시(background_color) → 첫 화면으로 넘어갈 때
 * 배경이 튀지 않고, Android 상태바(theme_color)도 헤더와 이어진다.
 */
export const SURFACE_COLOR = PRIMITIVE_COLORS[SEMANTIC_COLORS['background-default']];

/** 홈 화면과 앱 전환기에 뜨는 이름. 사용자가 화면에서 보는 이름(SiteNav)과 맞춘다. */
export const APP_NAME = '구로 맛집 지도';
export const APP_SHORT_NAME = '맛집지도';
export const APP_DESCRIPTION = '음식으로 이어지는 사람들의 커뮤니티';
