// Вхід за кодом для сторінки тестерів /patente/temy/.
// Тут лише відбиток (хеш) випадкового коду: сам код з нього не відновити.
export const config = { matcher: ['/patente/:path*'] };

const COOKIE = 'patente_tester';
const DAYS = 180;
const CHECK = '879a505d0f73cf9d748021b0af2ff62573a628672c7f9ff44b97bc9caf97deff';

async function sha(text) {
  const h = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(h)].map(b => b.toString(16).padStart(2, '0')).join('');
}
const clean = v => String(v || '').normalize('NFKC').replace(/[\s-]/g, '').toUpperCase();

function page(msg, status) {
  return new Response(`<!doctype html><html lang="uk"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Patente Italia · вхід для тестерів</title><link href="/assets/fonts/patente.css" rel="stylesheet"><style>
*{box-sizing:border-box}body{margin:0;min-height:100vh;display:grid;place-items:center;padding:20px;background:#F3EEE6;color:#183F3F;font-family:'Inter',system-ui,sans-serif;line-height:1.5}
main{width:100%;max-width:420px;background:#fff;border-radius:22px;padding:28px 24px}h1{font-size:1.5rem;line-height:1.25;margin:0 0 8px}p{margin:0 0 16px}
label{display:block;font-weight:700;margin-bottom:6px}input{width:100%;font:inherit;font-size:1.15rem;padding:13px 14px;border:1.5px solid #438078;border-radius:12px;text-transform:uppercase}
button{width:100%;margin-top:12px;font:inherit;font-weight:700;padding:14px;border:0;border-radius:12px;background:#B3262E;color:#fff}input:focus-visible,button:focus-visible{outline:3px solid #183F3F;outline-offset:2px}
.err{color:#B3262E;font-weight:700;margin:10px 0 0}.links{margin:20px 0 0;font-size:.9rem}a{color:#1F5F57}</style></head><body><main>
<h1>Patente Italia: сторінка для тестерів</h1><p>Введи код, який тобі надіслала Ольга. Сайт запам’ятає його на цьому пристрої.</p>
<form method="post" action="/patente/temy/"><label for="c">Код тестера</label><input id="c" name="code" required maxlength="60" autocomplete="off" autocapitalize="characters" spellcheck="false"${msg ? ' aria-describedby="e"' : ''}><button>Увійти</button>${msg ? `<p class="err" id="e" role="alert">${msg}</p>` : ''}</form>
<p class="links"><a href="/patente/">Відкрити безкоштовний модуль 1</a> · <a href="/privacy.html">Privacy</a></p></main></body></html>`,
    { status, headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store', 'x-robots-tag': 'noindex' } });
}

export default async function middleware(request) {
  const url = new URL(request.url);
  let path = url.pathname;
  try { path = decodeURIComponent(path); } catch { return page('', 400); }
  if (!/temy/i.test(path)) return; // модуль 1 відкритий для всіх

  // pass = хеш коду (лежить у cookie); на сайті видно тільки хеш від pass
  const ok = async pass => (await sha('patente-check:' + pass)) === CHECK;

  if (request.method === 'POST') {
    let given = '';
    try { given = clean((await request.formData()).get('code')); } catch {}
    const pass = await sha('patente-tester:' + given);
    if (given && (await ok(pass))) {
      return new Response(null, { status: 303, headers: { location: '/patente/temy/', 'cache-control': 'no-store',
        'set-cookie': `${COOKIE}=${pass}; Path=/patente; Max-Age=${DAYS * 86400}; HttpOnly; Secure; SameSite=Lax` } });
    }
    await new Promise(r => setTimeout(r, 800));
    return page('Код не підійшов. Перевір літери й цифри.', 401);
  }
  const m = (request.headers.get('cookie') || '').match(new RegExp('(?:^|;\\s*)' + COOKIE + '=([a-f0-9]{64})'));
  if (m && (await ok(m[1]))) return;
  return page('', 401);
}
