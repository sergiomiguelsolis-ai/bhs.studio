/** @type {import('next').NextConfig} */
const isPreview = process.env.PREVIEW_EXPORT === '1';

const nextConfig = {
  output: 'export',
  images: { unoptimized: true },
  trailingSlash: false,
  env: { NEXT_PUBLIC_PREVIEW: isPreview ? '1' : '' },
  // Solo para la vista previa estática (rutas relativas). En Vercel/producción no se usa.
  ...(isPreview ? { assetPrefix: '.' } : {}),
};

export default nextConfig;
