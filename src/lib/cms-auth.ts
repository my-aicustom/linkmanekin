import { createHash, createHmac, timingSafeEqual } from 'node:crypto';
import type { APIContext, AstroCookies } from 'astro';

const sessionCookie = 'lm_cms_session';
const sessionLifetime = 12 * 60 * 60;
const attemptWindow = 15 * 60 * 1000;
const attempts = new Map<string, { count: number; until: number }>();

function environment() {
  const allowDevelopmentDefaults = !process.env.VERCEL && process.env.NODE_ENV !== 'production';
  return {
    username: process.env.CMS_ADMIN_USER || 'admin',
    password: process.env.CMS_ADMIN_PASSWORD || (allowDevelopmentDefaults ? 'manekin-admin-dev' : ''),
    secret: process.env.CMS_SESSION_SECRET || (allowDevelopmentDefaults ? 'linkmanekin-local-development-session' : ''),
  };
}

export function cmsConfigurationError(): string | null {
  const { password, secret } = environment();
  if (!password) return 'CMS_ADMIN_PASSWORD belum dikonfigurasi. Hubungi pengelola situs.';
  if (!secret) return 'CMS_SESSION_SECRET belum dikonfigurasi. Hubungi pengelola situs.';
  return null;
}

export function isCmsConfigured(): boolean {
  return cmsConfigurationError() === null;
}

function equalStrings(value: string, expected: string): boolean {
  const hash = (input: string) => createHash('sha256').update(input).digest();
  return timingSafeEqual(hash(value), hash(expected));
}

export function verifyCmsCredentials(username: unknown, password: unknown): boolean {
  if (!isCmsConfigured() || typeof username !== 'string' || typeof password !== 'string') return false;
  const expected = environment();
  const userMatches = equalStrings(username, expected.username);
  const passwordMatches = equalStrings(password, expected.password);
  return userMatches && passwordMatches;
}

function sign(payload: string, secret: string): string {
  return createHmac('sha256', secret).update(payload).digest('base64url');
}

export function createCmsSession(username: string): string {
  const { secret } = environment();
  if (!isCmsConfigured()) throw new Error('CMS belum dikonfigurasi.');
  const payload = Buffer.from(JSON.stringify({ u: username, exp: Math.floor(Date.now() / 1000) + sessionLifetime })).toString('base64url');
  return payload + '.' + sign(payload, secret);
}

export function verifyCmsSession(token: string | undefined): string | null {
  if (!token || token.length > 2048 || !isCmsConfigured()) return null;
  const { username, secret } = environment();
  const [payload, signature, extra] = token.split('.');
  if (!payload || !signature || extra !== undefined || !equalStrings(signature, sign(payload, secret))) return null;

  try {
    const session = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    if (session.u === username && Number.isInteger(session.exp) && session.exp > Math.floor(Date.now() / 1000)) {
      return session.u;
    }
  } catch {
    return null;
  }
  return null;
}

export function getCmsUser(cookies: AstroCookies): string | null {
  return verifyCmsSession(cookies.get(sessionCookie)?.value);
}

function firstHeader(request: Request, name: string): string | undefined {
  return request.headers.get(name)?.split(',')[0]?.trim();
}

export function verifySameOrigin(request: Request): boolean {
  const origin = request.headers.get('origin') ?? request.headers.get('referer');
  if (!origin) return false;
  const host = firstHeader(request, 'x-forwarded-host');
  const proto = firstHeader(request, 'x-forwarded-proto');

  try {
    const source = new URL(origin).origin;
    if (source === new URL(request.url).origin) return true;
    return Boolean(host && (proto === 'https' || proto === 'http') && source === new URL(proto + '://' + host).origin);
  } catch {
    return false;
  }
}

function cookieOptions(request: Request) {
  return {
    httpOnly: true,
    path: '/',
    sameSite: 'lax' as const,
    secure: new URL(request.url).protocol === 'https:' || firstHeader(request, 'x-forwarded-proto') === 'https',
  };
}

export function setCmsSession(cookies: AstroCookies, request: Request, username: string) {
  cookies.set(sessionCookie, createCmsSession(username), { ...cookieOptions(request), maxAge: sessionLifetime });
}

export function clearCmsSession(cookies: AstroCookies, request: Request) {
  cookies.delete(sessionCookie, cookieOptions(request));
}

export function cmsJson(data: object, status = 200, headers?: HeadersInit): Response {
  const responseHeaders = new Headers(headers);
  responseHeaders.set('Cache-Control', 'no-store');
  return Response.json(data, { status, headers: responseHeaders });
}

export function cmsError(error: string, status: number, headers?: HeadersInit): Response {
  return cmsJson({ ok: false, error }, status, headers);
}

export function requireCmsUser({ cookies, request }: Pick<APIContext, 'cookies' | 'request'>, mutation = false): Response | null {
  if (!getCmsUser(cookies)) return cmsError('Silakan masuk kembali.', 401);
  if (mutation && !verifySameOrigin(request)) return cmsError('Asal permintaan tidak valid.', 403);
  return null;
}

export function getCmsClientIp(context: APIContext): string {
  if (process.env.VERCEL === '1') {
    const vercelIp = firstHeader(context.request, 'x-vercel-forwarded-for');
    if (vercelIp) return vercelIp;
  }

  try {
    return context.clientAddress || 'unknown';
  } catch {
    return 'unknown';
  }
}

export function loginRetryAfter(ip: string): number {
  const now = Date.now();
  for (const [key, entry] of attempts) {
    if (entry.until <= now) attempts.delete(key);
  }
  const entry = attempts.get(ip);
  return entry && entry.count >= 10 ? Math.ceil((entry.until - now) / 1000) : 0;
}

export function recordCmsLogin(ip: string, success: boolean) {
  if (success) {
    attempts.delete(ip);
    return;
  }
  const entry = attempts.get(ip);
  if (entry) {
    entry.count += 1;
  } else {
    attempts.set(ip, { count: 1, until: Date.now() + attemptWindow });
  }
}
