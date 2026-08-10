/**
 * 장소 등록 흐름(시안 06→07→08/09)에서 화면 사이를 오가는 값.
 *
 * 세 화면이 모두 이 모양을 주고받으므로 어느 한 화면 파일에 두지 않는다 —
 * 거기 두면 "검색 화면이 등록 화면의 타입을 정의하는" 모양이 된다.
 */
export type SelectedPlace = {
  name: string;
  address: string;
  /** 네이버 지역검색이 준 좌표. 직접 입력한 장소에는 없다. */
  longitude?: number | null;
  latitude?: number | null;
};
