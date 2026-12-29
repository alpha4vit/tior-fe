import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  devIndicators: false,
  async redirects() {
    return [
      // METAlita has a dedicated showcase page — catalog-tree links keep
      // their /catalog/zabory/metalita URLs, we bounce them to /metalita.
      {
        source: "/catalog/zabory/metalita",
        destination: "/metalita",
        permanent: false,
      },
      {
        source: "/catalog/zabory/metalita/:path*",
        destination: "/metalita",
        permanent: false,
      },
      // 3D/2D-еврозабор lives in the proflist-i-setka catalog — the old
      // zabory subcategory URL now bounces to the real product listing.
      {
        source: "/catalog/zabory/3d-setka",
        destination: "/catalog/proflist-i-setka/setka",
        permanent: true,
      },
      {
        source: "/catalog/zabory/3d-setka/:path+",
        destination: "/catalog/proflist-i-setka/setka",
        permanent: true,
      },
      // KETER collection sub-links (klassika/kovka) have no dedicated
      // route — bounce them to the single KETER product page.
      {
        source: "/catalog/zabory/keter/:path+",
        destination: "/catalog/zabory/keter",
        permanent: true,
      },
      // Legacy «евро-штакетник» section was a duplicate of «ШТАКЕТНИК» —
      // old links bounce to the canonical section.
      {
        source: "/catalog/zabory/evro-shtaketnik",
        destination: "/catalog/zabory/shtaketnik",
        permanent: true,
      },
      {
        source: "/catalog/zabory/evro-shtaketnik/:path+",
        destination: "/catalog/zabory/shtaketnik",
        permanent: true,
      },
    ];
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "rubeleco.by",
      },
      {
        protocol: "http",
        hostname: "localhost",
        port: "8080",
      },
      {
        protocol: "http",
        hostname: "127.0.0.1",
        port: "8080",
      },
      {
        protocol: "https",
        hostname: "tior.duckdns.org",
      },
    ],
  },
};

export default nextConfig;
