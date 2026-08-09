/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  eslint: {
    // Khong chan build vi loi lint - day la du an demo
    ignoreDuringBuilds: true,
  },
};

module.exports = nextConfig;
