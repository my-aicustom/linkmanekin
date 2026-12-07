import type { APIRoute } from 'astro';
import { randomBytes } from 'node:crypto';
import { cmsError, cmsJson, requireCmsUser } from '../../../lib/cms-auth';
import { homepageUploadLimit, imageExtension, uploadHomepageImage } from '../../../lib/homepage-store';

export const prerender = false;

export const POST: APIRoute = async (context) => {
  const error = requireCmsUser(context, true);
  if (error) return error;
  const { request } = context;

  if (!request.headers.get('content-type')?.toLowerCase().startsWith('multipart/form-data;')) {
    return cmsError('Unggah gambar menggunakan form multipart.', 400);
  }

  // Bound multipart overhead before parsing, including requests with no Content-Length.
  const requestLimit = homepageUploadLimit + 16 * 1024;
  if (Number(request.headers.get('content-length')) > requestLimit) {
    return cmsError('Ukuran gambar maksimal 2 MiB.', 413);
  }

  let file;
  try {
    const reader = request.body?.getReader();
    if (!reader) return cmsError('Pilih berkas gambar.', 400);
    const chunks: Uint8Array<ArrayBuffer>[] = [];
    let length = 0;
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      length += value.byteLength;
      if (length > requestLimit) {
        void reader.cancel().catch(() => {});
        return cmsError('Ukuran gambar maksimal 2 MiB.', 413);
      }
      chunks.push(value);
    }
    const multipart = new Response(Buffer.concat(chunks), { headers: request.headers });
    file = (await multipart.formData()).get('file');
  } catch {
    return cmsError('Form unggahan tidak valid.', 400);
  }
  if (!(file instanceof File) || !file.size) return cmsError('Pilih berkas gambar.', 400);
  if (file.size > homepageUploadLimit) return cmsError('Ukuran gambar maksimal 2 MiB.', 413);

  const bytes = Buffer.from(await file.arrayBuffer());
  const extension = imageExtension(bytes);
  if (!extension) return cmsError('Format gambar harus JPEG, PNG, WebP, atau AVIF.', 415);

  const stem = file.name.replace(/\.[^.]*$/, '').toLowerCase().normalize('NFKD')
    .replace(/\p{M}/gu, '').replace(/[^a-z0-9]+/g, '-').slice(0, 72).replace(/^-+|-+$/g, '') || 'gambar';
  const filename = stem + '-' + Date.now() + '-' + randomBytes(6).toString('hex') + '.' + extension;

  try {
    const url = await uploadHomepageImage(filename, bytes);
    return cmsJson({ ok: true, url, filename });
  } catch {
    return cmsError('Gagal menyimpan gambar.', 500);
  }
};
