/** @type {import('next').NextConfig} */
const nextConfig = {
  reactCompiler: true,

  // Sent with every page: no embedding in other sites (clickjacking), no guessing
  // of file types, and no page addresses leaked to other sites.
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Frame-Options", value: "DENY" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "same-origin" },
        ],
      },
    ];
  },
};

export default nextConfig;
