import type { APIRoute } from 'astro';
import { cmsError, cmsJson, requireCmsUser } from '../../../lib/cms-auth';
import { resetHomepageConfig } from '../../../lib/homepage-store';

export const prerender = false;

export const POST: APIRoute = async (context) => {
  const error = requireCmsUser(context, true);
  if (error) return error;

  try {
    const config = await resetHomepageConfig();
    return cmsJson({ ok: true, config, updatedAt: config.updatedAt });
  } catch {
    return cmsError('Gagal mengembalikan pengaturan awal beranda.', 500);
  }
};
