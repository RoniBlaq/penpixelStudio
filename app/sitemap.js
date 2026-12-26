export default function sitemap() {
  const baseUrl = "https://penpixel-media-studio.vercel.app";

  const routes = [
    "",
    "/about",
    "/portfolio",
    "/services",
    "/book",
    "/contact",
  ];

  return routes.map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: route === "" ? "weekly" : "monthly",
    priority: route === "" ? 1 : 0.8,
  }));
}