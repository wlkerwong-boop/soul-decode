/**
 * 健康检查端点 /api/health
 *
 * 用途：探活。返回进程存活与版本信息，不暴露任何密钥/业务数据。
 * 背景：此前 aisoulcode.cn/health、/api/health、/healthz 均 404——SoulCode 没有健康端点，
 *       进程假死时首页可能仍 200，无法区分。此端点用于外部探活与监控。
 * 口令：无。GET 直出。
 */
import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

export async function GET() {
  return NextResponse.json(
    {
      status: 'ok',
      service: 'soulcode',
      time: new Date().toISOString(),
      uptime_s: Math.floor(process.uptime()),
      pid: process.pid,
    },
    {
      status: 200,
      headers: { 'cache-control': 'no-store' },
    },
  );
}
