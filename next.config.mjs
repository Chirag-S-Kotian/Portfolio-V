const media = process.env.MEDIA_BASE_URL;
if (!media) throw new Error("MEDIA_BASE_URL is required");
const { protocol, hostname, port, pathname, origin } = new URL(media);

// Inline scripts stay allowed: a per-request nonce would end static pages. What stops injected
// script is that admin text is rendered without raw HTML and links are checked against a list.
const policy = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline'",
  "style-src 'self' 'unsafe-inline'",
  // Skill pictures may be linked from any https host.
  `img-src 'self' data: https: ${origin}`,
  `media-src ${origin}`,
  `frame-src ${origin}`,
  "font-src 'self'",
  "connect-src 'self'",
  "object-src 'none'",
  "base-uri 'none'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join("; ");

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  devIndicators: false,
  // Stops `next dev` writing instruction files into the repository.
  agentRules: false,
  experimental: { agentUpgrade: false },
  images: {
    // Only `npm run dev:local` sets this: its stand-in media server is on this machine.
    dangerouslyAllowLocalIP: process.env.LOCAL_MEDIA === "true" && process.env.NODE_ENV === "development",
    remotePatterns: [
      { protocol: protocol.replace(":", ""), hostname, port, pathname: `${pathname.replace(/\/$/, "")}/**`, search: "" },
    ],
  },
  async redirects() {
    // Shared links to the old résumé file lead to the current one.
    return [{ source: "/c.pdf", destination: "/resume", permanent: false }];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          // Development needs eval and a socket; the policy is for what visitors get.
          ...(process.env.NODE_ENV === "production" ? [{ key: "Content-Security-Policy", value: policy }] : []),
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
          { key: "Strict-Transport-Security", value: "max-age=31536000" },
        ],
      },
    ];
  },
};

export default nextConfig;
