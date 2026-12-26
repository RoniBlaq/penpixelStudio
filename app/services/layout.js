export const metadata = {
  title: "Photography Services | Weddings, Portraits & Events",
  description:
    "Explore PenPixel Studio's photography services, including wedding, portrait, birthday, maternity, graduation, event and commercial photography in Abeokuta, Lagos and across Nigeria.",
  alternates: {
    canonical: "/services",
  },
  openGraph: {
    title: "Photography Services | PenPixel Studio",
    description:
      "Discover professional wedding, portrait, maternity, birthday, graduation and commercial photography services by PenPixel Studio. Based in Abeokuta and serving Lagos and other parts of Nigeria.",
    url: "/services",
    siteName: "PenPixel Studio",
    type: "website",
    images: [
      {
        url: "/images/pixel34.JPG",
        alt: "Photography services by PenPixel Studio",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Photography Services | PenPixel Studio",
    description:
      "Explore professional photography services in Abeokuta, Lagos and across Nigeria.",
    images: ["/images/pixel34.JPG"],
  },
};

export default function ServicesLayout({ children }) {
  return children;
}