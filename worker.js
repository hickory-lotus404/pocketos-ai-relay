/**
 * PocketOS AI Relay — Cloudflare Workers 版
 * 用法：POST /v1/chat/completions
 *   Header: Authorization: Bearer <MY_TOKEN>
 *   Body:   标准 OpenAI chat.completions 格式（stream 也支持，自动透传）
 */
export default {
  async fetch(request, env) {
    const cors = {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
      'Access-Control-Allow-Methods': 'POST, GET, OPTIONS',
    };
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });

    const url = new URL(request.url);
    if (url.pathname === '/')
      return new Response('PocketOS AI Relay 🚀  →  POST /v1/chat/completions');

    if (url.pathname === '/v1/chat/completions' && request.method === 'POST') {
      // 🔒 校验你自己的通行口令（手机模拟器里填的"API密钥"就是它）
      if ((request.headers.get('Authorization') || '') !== `Bearer ${env.MY_TOKEN}`) {
        return Response.json(
          { error: { message: 'invalid token，请在手机模拟器设置里填正确的 API 密钥（口令）' } },
          { status: 401, headers: cors });
      }
      const UPSTREAM = env.UPSTREAM || 'https://api.deepseek.com/chat/completions';
      const res = await fetch(UPSTREAM, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${env.API_KEY}`,   // 真实密钥只在服务端，永不下发浏览器
        },
        body: request.body,                          // 流式/非流式都直接透传
      });
      return new Response(res.body, {
        status: res.status,
        headers: {
          ...cors,
          'Content-Type': res.headers.get('Content-Type') || 'application/json',
        },
      });
    }
    return Response.json({ error: 'not found' }, { status: 404, headers: cors });
  },
};
