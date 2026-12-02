/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'staticbp.com',
      },
    ],
  },
};

export default nextConfig;
