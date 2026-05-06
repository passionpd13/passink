/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  experimental: {
    serverActions: {
      // raise default 1MB cap so video uploads + base64 audio data URLs work
      bodySizeLimit: "10mb"
    }
  },
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "**" }
    ]
  }
};
module.exports = nextConfig;
