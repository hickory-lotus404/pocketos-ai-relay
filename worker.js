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

    // 各家模型供应商：按模型名前缀路由，加了哪家的密钥就开通哪家
    function providers() {
      const list = [];
      if (env.API_KEY) list.push({
        prefix: 'deepseek',
        url: 'https://api.deepseek.com/chat/completions',
        key: env.API_KEY,
        models: ['deepseek-chat', 'deepseek-reasoner'],
      });
      if (env.GEMINI_API_KEY) list.push({
        prefix: 'gemini',
        url: 'https://generativelanguage.googleapis.com/v1beta/openai/chat/completions',
        key: env.GEMINI_API_KEY,
        models: ['gemini-2.5-pro', 'gemini-2.5-flash'],
      });
      if (env.GLM_API_KEY) list.push({
        prefix: 'glm',
        url: 'https://open.bigmodel.cn/api/paas/v4/chat/completions',
        key: env.GLM_API_KEY,
        models: ['glm-4-flash', 'glm-4-air'],
      });
      return list;
    }

    // 模型清单（给聊天软件的“拉取模型”按钮用）
    if ((path === '/v1/models' || path === '/models') && request.method === 'GET') {
      const data = providers().flatMap(p =>
        p.models.map(m => ({ id: m, object: 'model', created: 0, owned_by: p.prefix }))
      );
      return Response.json({ object: 'list', data }, { headers: { ...cors, 'Content-Type': 'application/json' } });
    }

    if (path === '/v1/chat/completions' && request.method === 'POST') {
      if ((request.headers.get('Authorization') || '') !== `Bearer ${env.MY_TOKEN}`)
        return Response.json({ error: { message: 'invalid token' } }, { status: 401, headers: cors });
      let body;
      try { body = await request.json(); } catch {
        return Response.json({ error: { message: 'bad request body' } }, { status: 400, headers: cors });
      }
      const model = String(body.model || '').toLowerCase();
      const p = providers().find(p => model.startsWith(p.prefix));
      if (!p) return Response.json({
        error: { message: `没有为模型「${body.model}」配置密钥。当前已开通的前缀：${providers().map(x => x.prefix).join(', ') || '（无）'}` },
      }, { status: 400, headers: cors });
      const res = await fetch(p.url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${p.key}` },
        body: JSON.stringify(body),
      });
      return new Response(res.body, {
        status: res.status,
        headers: { ...cors, 'Content-Type': res.headers.get('Content-Type') || 'application/json' },
      });
    }

    return Response.json({ error: 'not found' }, { status: 404, headers: cors });
  },
};
