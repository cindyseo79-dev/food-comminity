import { NextResponse } from 'next/server';

import { isSupabaseConfigured } from '@/lib/supabase/server';

/** 환경변수 상태까지 같이 보고해야 하므로 응답을 캐시하지 않는다. */
export const dynamic = 'force-dynamic';

/** dev 서버가 떠 있는지, Supabase 환경변수가 채워졌는지 한 번에 확인한다. */
export function GET() {
  return NextResponse.json({
    status: 'ok',
    supabaseConfigured: isSupabaseConfigured(),
  });
}
