// Cloudflare Worker (gratis): entrega foto, nombre y los 6 posts con más likes de una cuenta de Instagram.
// Usa la API oficial (Business Discovery). Variables del Worker: IG_ID (id de TU cuenta IG profesional) y TOKEN (secreto).
// Uso:  https://TU-WORKER.workers.dev/?u=usuario      Imagen: /?img=URL (proxy con CORS para WebGL)
const V = 'v23.0', CORS = { 'access-control-allow-origin': '*' };

export default {
  async fetch(req, env, ctx) {
    const url = new URL(req.url), cache = caches.default;
    const hit = await cache.match(req); if (hit) return hit;
    let res;
    const img = url.searchParams.get('img');
    if (img) {
      const h = new URL(img).hostname;
      if (!/(\.cdninstagram\.com|\.fbcdn\.net)$/.test(h)) return new Response('no', { status: 400, headers: CORS });
      const r = await fetch(img);
      res = new Response(r.body, { status: r.status, headers: { ...CORS, 'content-type': r.headers.get('content-type') || 'image/jpeg', 'cache-control': 'public,max-age=86400' } });
    } else {
      const u = (url.searchParams.get('u') || '').replace(/[^\w.]/g, '');
      if (!u) return new Response('{"error":"falta ?u="}', { status: 400, headers: CORS });
      const f = `business_discovery.username(${u}){username,name,profile_picture_url,media.limit(50){media_type,media_url,thumbnail_url,like_count,permalink}}`;
      const j = await (await fetch(`https://graph.facebook.com/${V}/${env.IG_ID}?fields=${encodeURIComponent(f)}&access_token=${env.TOKEN}`)).json();
      const b = j.business_discovery;
      if (!b) return new Response(JSON.stringify({ error: j.error?.message || 'cuenta no encontrada (debe ser Business o Creador)' }), { status: 404, headers: { ...CORS, 'content-type': 'application/json' } });
      const p = i => i ? `${url.origin}/?img=${encodeURIComponent(i)}` : '';
      const posts = (b.media?.data || []).sort((a, c) => (c.like_count || 0) - (a.like_count || 0)).slice(0, 6)
        .map(m => ({ img: p(m.media_type === 'VIDEO' ? m.thumbnail_url : m.media_url), likes: m.like_count ?? 0, link: m.permalink }));
      res = new Response(JSON.stringify({ user: b.username, name: b.name, pic: p(b.profile_picture_url), posts }),
        { headers: { ...CORS, 'content-type': 'application/json', 'cache-control': 'public,max-age=900' } });
    }
    if (res.ok) ctx.waitUntil(cache.put(req, res.clone()));
    return res;
  }
};
