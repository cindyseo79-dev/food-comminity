import type { NextConfig } from "next";

/**
 * 스토리지 호스트는 SUPABASE_URL 에서 뽑는다.
 *
 * 프로젝트 ref 를 설정 파일에 박아두면 프로젝트를 갈아끼울 때 여기를 같이 고쳐야 하고,
 * 잊으면 이미지가 조용히 안 뜬다. 환경변수 하나만 보게 한다.
 */
function supabaseHostname(): string | null {
  const url = process.env.SUPABASE_URL;
  if (!url) return null;

  try {
    return new URL(url).hostname;
  } catch {
    return null;
  }
}

const storageHost = supabaseHostname();

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      // 시안의 사진은 전부 Unsplash CDN 을 참조한다 (.pen 의 image fill url).
      // 핸드오프에서 같은 이미지를 그대로 쓰기 위해 호스트를 허용한다.
      { protocol: "https", hostname: "images.unsplash.com" },
      // 구글 계정의 기본 프로필 사진. 사용자가 사진을 올리기 전까지 이 값이 쓰인다.
      { protocol: "https", hostname: "lh3.googleusercontent.com" },
      // 업로드한 프로필 사진. public 버킷이라 이 경로로 바로 열린다.
      ...(storageHost
        ? ([
            {
              protocol: "https",
              hostname: storageHost,
              pathname: "/storage/v1/object/public/**",
            },
          ] as const)
        : []),
    ],
  },
};

export default nextConfig;
