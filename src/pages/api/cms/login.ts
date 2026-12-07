import type { APIRoute } from 'astro';
import {
  cmsError,
  cmsJson,
  cmsConfigurationError,
  getCmsClientIp,
  loginRetryAfter,
  recordCmsLogin,
  setCmsSession,
  verifyCmsCredentials,
  verifySameOrigin,
} from '../../../lib/cms-auth';

export const prerender = false;

export const POST: APIRoute = async (context) => {
  const { request, cookies } = context;
  const configurationError = cmsConfigurationError();
  if (configurationError) return cmsError(configurationError, 503);
  if (!verifySameOrigin(request)) return cmsError('Asal permintaan tidak valid.', 403);

  const ip = getCmsClientIp(context);
  const retryAfter = loginRetryAfter(ip);
  if (retryAfter) return cmsError('Terlalu banyak percobaan masuk. Coba lagi nanti.', 429, { 'Retry-After': String(retryAfter) });

  let credentials;
  try {
    credentials = await request.json();
  } catch {
    return cmsError('Data masuk tidak valid.', 400);
  }

  const success = verifyCmsCredentials(credentials?.username, credentials?.password);
  recordCmsLogin(ip, success);
  if (!success) return cmsError('Nama pengguna atau kata sandi salah.', 401);

  setCmsSession(cookies, request, credentials.username);
  return cmsJson({ ok: true, user: credentials.username });
};
