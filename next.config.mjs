// next.config.mjs
/** @type {import('next').NextConfig} */
const nextConfig = {
  poweredByHeader: false,
  // the API's emails and Stripe link to these; the pages live in the office's web app
  async redirects() {
    return [
      { source: "/quotes/:id", destination: "/app/quotes/:id", permanent: false },
      { source: "/invoices/:id", destination: "/app/invoices/:id", permanent: false },
      { source: "/settings", destination: "/app/settings", permanent: false },
      { source: "/settings/:path*", destination: "/app/settings/:path*", permanent: false },
    ];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
      // the token in quote, pay and invite links must not leak to other sites
      { source: "/(quote|pay|invite)/:path*", headers: [{ key: "Referrer-Policy", value: "no-referrer" }] },
    ];
  },
};

export default nextConfig;
