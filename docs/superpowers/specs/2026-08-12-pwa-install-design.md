# PWA 설치 업그레이드 — 설계

작성 2026-08-12 · 범위: 설치 유도 띠배너, 스플래시 화면, 로고 기반 아이콘·파비콘 생성

## 목표

배포된 웹앱을 홈 화면에 설치할 수 있게 만든다. 세 가지만 한다.

1. 하단 설치 유도 띠배너 — Android는 클릭 즉시 설치, iOS는 바텀시트로 수동 설치 안내
2. 스플래시 화면 — Android·iOS 양쪽에서 동작하는 표준 방식
3. `logo.svg` 하나에서 파비콘·앱 아이콘·스플래시를 스크립트로 생성

오프라인 캐싱, 푸시 알림, 백그라운드 동기화, 앱 단축키는 범위 밖이다.

## 설계를 결정한 사실

### 서비스워커는 뺄 수 없다

Chrome은 108(모바일)/112(데스크톱)부터 *메뉴를 통한 수동 설치*에서 서비스워커 요구를 없앴다.
그러나 `beforeinstallprompt` 이벤트는 여전히 **fetch 핸들러를 가진 서비스워커가 등록되어 있을 때만** 발생한다.
요구사항 1번("띠배너 클릭시 바로 설치")은 이 이벤트 없이는 구현할 수 없으므로 서비스워커가 필수다.

따라서 `public/sw.js`는 **fetch 이벤트 리스너를 등록만 하고 아무것도 가로채지 않는다.** 캐시 스토리지를
쓰지 않으므로 오프라인 동작은 생기지 않는다. 오프라인 페이지는 Chrome이 기본 제공한다.

출처: <https://developer.chrome.com/blog/update-install-criteria>

### 로고는 maskable 안전영역을 벗어난다

`logo.svg`는 1254×1254 캔버스에 단색 `#F54F00` 패스 7개, 배경 사각형 없음(투명).
잉크 영역은 캔버스의 55.9% × 70.1%이고 세로로 긴 맵핀 형태다(종횡비 0.797).

캔버스 중심에서 잉크까지의 최대 반경이 **지름 93%**에 해당해, Android maskable 규격의
안전영역(지름 80%)을 넘는다. 원형 마스크를 적용하는 런처에서 핀 끝과 하트가 잘린다.

→ maskable 아이콘은 **실제 잉크 반경을 재서 안전영역 안에 들어가도록 축소**한다.
바운딩 박스 대각선이 아니라 잉크 픽셀의 최대 반경을 기준으로 계산한다. 맵핀은 모서리가 비어 있어
대각선 기준으로 맞추면 불필요하게 작아진다.

### 투명 배경은 파비콘에만 적용한다

요구사항은 "파비콘 뒤에 흰 배경이 없도록"이다. 그런데 iOS는 `apple-touch-icon`이 투명하면
알파 채널을 **검은색으로 합성한다.** maskable 아이콘도 투명하면 런처가 배경을 보장하지 않는다.

→ 계열을 나눈다.

| 용도 | 배경 |
| --- | --- |
| `icon.svg`, `favicon.ico` (파비콘) | 투명 |
| `icon-{192,512}.png` (manifest `purpose: any`) | 투명 |
| `icon-maskable-*.png`, `apple-icon.png`, 스플래시 | 크림 `#F7F6F2` |

크림은 `--color-background-default`(= `--color-neutral-50`)로 앱 배경과 같은 값이다.
흰색을 쓰면 앱을 열었을 때 스플래시 → 첫 화면에서 배경색이 튄다.

### 작은 크기에서는 여백을 잘라낸다

로고는 자체 여백이 크다(좌우 각 ~22%, 상하 ~13/17%). 16px 파비콘에서 이 여백을 그대로 두면
마크가 실제로는 11px밖에 안 된다. 잉크 바운딩 박스를 재서 `viewBox`를 다시 계산한
`logo-mark.svg`를 만들고, 파비콘과 아이콘은 이 trim 버전을 쓴다.

## 구조

```
logo.svg                              원본 (변경하지 않는다)
scripts/
  generate-pwa-assets.mjs             로고 → 전체 에셋. npm run pwa:assets
  lib/ico.mjs                         ICO 컨테이너 조립 (sharp가 .ico를 못 씀)
  lib/svg.mjs                         SVG 메타데이터 제거 · viewBox 재계산
  pwa-targets.mjs                     아이콘·스플래시 대상 목록 (단일 출처)
public/
  brand/logo.svg                      c2pa 메타데이터 제거본
  brand/logo-mark.svg                 여백 trim 본 (UI에서 사용)
  icons/icon-{192,512}.png            purpose any · 투명
  icons/icon-maskable-{192,512}.png   purpose maskable · 크림 · 안전영역 준수
  splash/apple-splash-{w}x{h}.png     iOS 스플래시
  sw.js                               fetch 핸들러만 등록
src/app/
  icon.svg                            파비콘 (투명 · trim)
  favicon.ico                         16/32/48 투명 PNG 임베드
  apple-icon.png                      180×180 · 크림 배경
  manifest.ts                         MetadataRoute.Manifest
  layout.tsx                          appleWebApp · viewport · themeColor (수정)
  (app)/layout.tsx                    InstallBanner 마운트 (수정)
src/lib/pwa/
  install-state.ts                    플랫폼·설치여부·dismiss 판정 (순수 함수)
  install-state.test.ts
  splash-targets.ts                   생성 파일 — startupImage 목록
  useInstallPrompt.ts                 beforeinstallprompt 훅 + SW 등록
src/components/pwa/
  InstallBanner.tsx                   신규 · design-system 컴포넌트 미사용
  IosInstallSheet.tsx                 기존 BottomSheet 재사용
```

## 띠배너

### 노출 조건

아래를 모두 만족할 때만 뜬다.

- 이미 설치되지 않았다 — `display-mode: standalone`도 `navigator.standalone`도 아니다
- 최근 7일 안에 닫은 적이 없다 — `localStorage`의 `pwa:install-dismissed-at`
- 설치할 수단이 있다
  - Android/Chrome: `beforeinstallprompt`가 실제로 발생했다
  - iOS Safari: UA로 감지 (이벤트가 없는 플랫폼이라 감지로 대신한다)

Android에서 이벤트가 오지 않으면 배너를 띄우지 않는다. 눌러도 설치되지 않는 배너를 보여주는 것보다
아무것도 안 보여주는 쪽이 낫다.

### 동작

- Android — 저장해 둔 이벤트의 `prompt()`를 즉시 호출한다. `outcome === 'accepted'`면 배너를 없앤다.
  거절하면 배너는 남기고 닫음 기록도 남기지 않는다. 사용자가 프롬프트를 거절한 것이지 배너를 거절한 게 아니다.
- iOS — `BottomSheet`를 연다. 3단계 안내: 공유 버튼 → "홈 화면에 추가" → "추가".
  iOS 공유 글리프(□↑)는 인라인 SVG로 그린다. 디자인 시스템의 `share`는 lucide `Share2`(공유 노드)라
  iOS 실제 버튼과 모양이 다르고, 그 차이가 안내를 망친다.
- `appinstalled` 이벤트를 받으면 배너를 영구히 없앤다.

### 배치

`(app)` 그룹 레이아웃에만 마운트한다. 로그인 화면은 이 그룹 밖이라 배너가 붙지 않는다.

모바일에서는 `BottomNav`(하단 고정 `h-14` + `pb-3`) 위에 쌓고, `md` 이상에서는 `BottomNav`가
사라지므로 화면 하단에 붙인다. `env(safe-area-inset-bottom)`을 더해 iOS 홈 인디케이터를 피한다.

가로 컨테이너 값은 `PageShell`과 같은 `max-w-[1280px] px-4 md:px-6 lg:px-8`을 쓰되,
"띠배너는 컴포넌트 재사용 X" 지시에 따라 컴포넌트를 import 하지 않고 클래스를 직접 적는다.

## 스플래시

- **Android** — manifest의 `name` + `background_color` + 512px 아이콘으로 OS가 자동 생성한다.
  생성할 이미지가 없다. 이것이 표준 방식이다.
- **iOS** — `apple-touch-startup-image` 링크가 있어야 하고, 기기 해상도마다 media query가 맞아야 한다.
  iPhone 12종 + iPad 6종 × 세로/가로 = 36장. `metadata.appleWebApp.startupImage`로 선언한다.
  크림 배경 중앙에 로고를 놓는다.

기기 목록은 `scripts/pwa-targets.mjs` 한 곳에만 둔다. 스크립트가 이미지와
`src/lib/pwa/splash-targets.ts`를 함께 만들어 목록이 어긋나지 않게 한다.

## manifest

| 필드 | 값 |
| --- | --- |
| `name` | 구로 맛집 지도 |
| `short_name` | 맛집지도 |
| `start_url` | `/` |
| `display` | `standalone` |
| `background_color` | `#F7F6F2` |
| `theme_color` | `#F7F6F2` |

`layout.tsx`의 metadata는 "Food Community", `SiteNav`는 "구로 맛집 지도", 로고 글자는 "shop better"로
서로 다르다. 홈 화면에 뜨는 이름은 사용자가 화면에서 실제로 보는 `SiteNav` 쪽을 따른다.

## 검증

- `install-state.ts`는 DOM에 의존하지 않는 순수 함수로 분리해 vitest로 검증한다.
  플랫폼 판정, standalone 감지, 7일 만료 경계값.
- 생성 스크립트는 출력물을 다시 읽어 자가 검사한다. 파비콘 계열의 알파 채널 존재,
  maskable의 잉크 반경이 안전영역 안인지, 파일 개수.
- 화면은 390 / 834 / 1440에서 가로 오버플로 0.

## 남은 확인 사항

`beforeinstallprompt`는 HTTPS(또는 localhost)에서만 발생한다. Android 실제 설치 동작은
배포 도메인에서 확인해야 한다.
