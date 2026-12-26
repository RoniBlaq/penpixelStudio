export default function robots() {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
    },
    sitemap: "https://penpixel-media-studio.vercel.app/sitemap.xml",
  };
}