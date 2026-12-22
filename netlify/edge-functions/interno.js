// Protege las herramientas internas (costos y márgenes) con usuario y contraseña.
// Usuario: dulzoso. Contraseña: variable de entorno INTERNAL_PASSWORD en Netlify.
// Si la variable no existe, las páginas quedan cerradas.
const PROTECTED = /^\/(cotizador|costos)(\.html)?\/*$/i;
const USER = 'dulzoso';

const digest = async text =>
  new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text)));

// Compara sin revelar por tiempo cuántos caracteres coinciden.
async function safeEqual(a, b) {
  const [x, y] = await Promise.all([digest(a), digest(b)]);
  return x.reduce((diff, byte, i) => diff | (byte ^ y[i]), 0) === 0;
}

const deny = (status, message, headers = {}) =>
  new Response(message, {
    status,
    headers: { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'no-store', ...headers }
  });

export default async (request, context) => {
  let path;
  try { path = decodeURIComponent(new URL(request.url).pathname); }
  catch { return deny(400, 'Solicitud no válida.'); }
  if (!PROTECTED.test(path.replace(/\/{2,}/g, '/'))) return;

  const password = Netlify.env.get('INTERNAL_PASSWORD');
  if (!password) return deny(503, 'Herramienta interna sin configurar: define INTERNAL_PASSWORD en Netlify.');

  const [scheme, encoded] = (request.headers.get('authorization') || '').split(' ');
  if (scheme === 'Basic' && encoded) {
    let given = '';
    try { given = new TextDecoder().decode(Uint8Array.from(atob(encoded), c => c.charCodeAt(0))); }
    catch { /* cabecera mal formada */ }
    if (await safeEqual(given, `${USER}:${password}`)) {
      const response = await context.next();
      response.headers.set('cache-control', 'private, no-store');
      return response;
    }
  }
  return deny(401, 'Acceso restringido.', { 'www-authenticate': 'Basic realm="Dulzoso interno", charset="UTF-8"' });
};

export const config = { path: '/*', onError: 'fail' };
