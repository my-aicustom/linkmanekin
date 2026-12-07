import type { APIRoute } from 'astro';
import { clearCmsSession, cmsError, cmsJson, verifySameOrigin } from '../../../lib/cms-auth';

export const prerender = false;

export const POST: APIRoute = ({ cookies, request }) => {
  if (!verifySameOrigin(request)) return cmsError('Asal permintaan tidak valid.', 403);
  clearCmsSession(cookies, request);
  return cmsJson({ ok: true });
};
