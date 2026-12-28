/** @type {import('next').NextConfig} */
const nextConfig = {
  // Builds use webpack (`next build --webpack`) because Hostinger's build host can't load Next's native SWC binary.
  serverExternalPackages: ["mysql2"],
  poweredByHeader: false,
  agentRules: false,
  experimental: { agentUpgrade: false },
};
export default nextConfig;
