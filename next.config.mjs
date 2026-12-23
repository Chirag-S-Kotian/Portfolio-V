const media = process.env.MEDIA_BASE_URL;
if (!media) throw new Error("MEDIA_BASE_URL is required");
const { protocol, hostname, port, pathname } = new URL(media);

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  images: {
    remotePatterns: [
      { protocol: protocol.replace(":", ""), hostname, port, pathname: `${pathname.replace(/\/$/, "")}/**` },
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
