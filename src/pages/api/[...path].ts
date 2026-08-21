import type { APIRoute } from 'astro';

const BACKEND_URL = process.env.BACKEND_API_URL || 'http://localhost:4000';

export const ALL: APIRoute = async ({ request, params, url }) => {
  const path = params.path || '';
  const targetUrl = `${BACKEND_URL}/api/${path}${url.search}`;

  // Forward incoming headers
  const forwardHeaders = new Headers(request.headers);
  forwardHeaders.set('host', new URL(BACKEND_URL).host);

  // Client IP forwarding
  const clientIp = request.headers.get('x-forwarded-for') || '127.0.0.1';
  forwardHeaders.set('x-forwarded-for', clientIp);

  const init: RequestInit = {
    method: request.method,
    headers: forwardHeaders,
    redirect: 'manual',
  };

  if (request.method !== 'GET' && request.method !== 'HEAD') {
    init.body = await request.arrayBuffer();
  }

  try {
    const backendResponse = await fetch(targetUrl, init);

    // Replicate response headers including Set-Cookie
    const responseHeaders = new Headers(backendResponse.headers);

    return new Response(backendResponse.body, {
      status: backendResponse.status,
      statusText: backendResponse.statusText,
      headers: responseHeaders,
    });
  } catch (err) {
    console.error(`[API Proxy Error to ${targetUrl}]:`, err);
    return new Response(
      JSON.stringify({
        error: 'No se pudo conectar con el servicio backend en Docker.',
        code: 'BACKEND_UNAVAILABLE',
      }),
      {
        status: 502,
        headers: { 'Content-Type': 'application/json' },
      }
    );
  }
};
