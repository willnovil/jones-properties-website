/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "**.rentcafe.com",
      },
      {
        protocol: "https",
        hostname: "cdn.rentcafe.com",
      },
      {
        protocol: "https",
        hostname: "media.rentcafe.com",
      },
      {
        protocol: "https",
        hostname: "jonesproperties.biz",
      },
      {
        protocol: "https",
        hostname: "cdn.shopify.com",
      },
      {
        protocol: "https",
        hostname: "*.public.blob.vercel-storage.com",
      },
    ],
  },
  async headers() {
    return [
      {
        // Only the real domain may appear in Google. Test and preview addresses
        // (anything on vercel.app) are told to stay out, so they never compete
        // with the live site. Keep these two hosts in step with src/lib/site.ts.
        source: "/:path*",
        missing: [
          { type: "host", value: "jonesproperties.biz" },
          { type: "host", value: "www.jonesproperties.biz" },
        ],
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
      },
    ];
  },
};

export default nextConfig;
