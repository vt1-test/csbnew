import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  reactStrictMode: true,
  images: {
    remotePatterns: [{ protocol: 'https', hostname: '*.supabase.co' }],
  },
  experimental: {
    // Keep build memory bounded on small CI runners and laptops.
    cpus: 2,
  },
};

export default nextConfig;
