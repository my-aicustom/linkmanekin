import type { APIRoute } from 'astro';
import { products } from '../../../data/products';
import { cmsError, cmsJson, requireCmsUser } from '../../../lib/cms-auth';
import { validateAndNormalizeHomepageConfig } from '../../../lib/homepage-schema';
import { getHomepageStoreMode, listCmsMediaOptions, readHomepageConfig, writeHomepageConfig } from '../../../lib/homepage-store';
import { hasImageAsset, imageAsset } from '../../../lib/images';

export const prerender = false;

const productOptions = products.map(({ id, name, category, image }) => ({ id, name, category, image }));

export const GET: APIRoute = async (context) => {
  const error = requireCmsUser(context);
  if (error) return error;

  const [config, mediaLibrary] = await Promise.all([readHomepageConfig(), listCmsMediaOptions()]);
  const mediaPreviews = Object.fromEntries(mediaLibrary.filter(hasImageAsset).map(path => [path, imageAsset(path).src]));
  return cmsJson({ ok: true, mode: getHomepageStoreMode(), config, products: productOptions, mediaLibrary, mediaPreviews });
};

export const PUT: APIRoute = async (context) => {
  const error = requireCmsUser(context, true);
  if (error) return error;

  let input: unknown;
  try {
    input = await context.request.json();
  } catch {
    return cmsError('Data beranda harus berupa JSON yang valid.', 400);
  }

  const parsed = validateAndNormalizeHomepageConfig(input);
  if (!parsed.ok) return cmsError(parsed.error, 400);

  try {
    const config = await writeHomepageConfig({ ...parsed.data, updatedAt: new Date().toISOString() });
    return cmsJson({ ok: true, config, updatedAt: config.updatedAt });
  } catch {
    return cmsError('Gagal menyimpan perubahan beranda.', 500);
  }
};
