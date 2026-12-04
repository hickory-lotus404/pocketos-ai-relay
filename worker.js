export default {
  async fetch(request, env) {
    const cors = {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
      'Access-Control-Allow-Methods': 'POST, GET, OPTIONS',
    };
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
    const url = new URL(request.url);
    const path = url.pathname.replace(/\/$/, '') || '/';

    if (path === '/') return new Response('PocketOS AI Relay 🚀 → POST /v1/chat/completions');

    // 模型列表（给聊天软件的“拉取模型”按钮用）
    if ((path === '/v1/models' || path === '/models') && request.method === 'GET') {
      return Response.json({
        object: 'list',
        data: [
          { id: 'deepseek-chat', object: 'model', created: 0, owned_by: 'deepseek' },
          { id: 'deepseek-reasoner', object: 'model', created: 0, owned_by: 'deepseek' },
        ],
      }, { headers: { ...cors, 'Content-Type': 'application/json' } });
    }

    if (path === '/v1/chat/completions' && request.method === 'POST') {
      if ((request.headers.get('Authorization') || '') !== `Bearer ${env.MY_TOKEN}`)
        return Response.json({ error: { message: 'invalid token' } }, { status: 401, headers: cors });
      const UPSTREAM = env.UPSTREAM || 'https://api.deepseek.com/chat/completions';
      const res = await fetch(UPSTREAM, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${env.API_KEY}` },
        body: request.body,
      });
      return new Response(res.body, {
        status: res.status,
        headers: { ...cors, 'Content-Type': res.headers.get('Content-Type') || 'application/json' },
      });
    }

    return Response.json({ error: 'not found' }, { status: 404, headers: cors });
  },
};
