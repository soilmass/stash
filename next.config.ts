import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Run server-only DB/auth libs as native node modules instead of webpack-bundling
  // them. Better Auth pulls optional adapter deps (kysely dialects) that must not be
  // bundled; pg is a native driver. (Surfaced wiring Better Auth — see debt-log/flow-back.)
  serverExternalPackages: ['better-auth', 'pg'],
};

export default nextConfig;
