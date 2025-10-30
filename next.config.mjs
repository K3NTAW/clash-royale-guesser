/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: 'api-assets.clashroyale.com' },
      { protocol: 'https', hostname: 'royaleapi.github.io' }
    ]
  }
};

export default nextConfig;

