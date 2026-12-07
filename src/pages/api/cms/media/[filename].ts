import type { APIRoute } from 'astro';
import { cmsError } from '../../../../lib/cms-auth';
import { homepageMediaFilename, readHomepageMedia } from '../../../../lib/homepage-store';

export const prerender = false;

const mimeTypes: Record<string, string> = {
  avif: 'image/avif',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
};

export const GET: APIRoute = async ({ params }) => {
  const { filename } = params;
  if (!filename || !homepageMediaFilename.test(filename)) return cmsError('Nama gambar tidak valid.', 400);
  const image = await readHomepageMedia(filename);
  if (!image) return cmsError('Gambar tidak ditemukan.', 404);

  const extension = filename.slice(filename.lastIndexOf('.') + 1);
  return new Response(image, {
    headers: {
      'Content-Type': mimeTypes[extension],
      'X-Content-Type-Options': 'nosniff',
      'Cache-Control': 'public, max-age=31536000, immutable',
    },
  });
};
