export const metadata = {
  title: "Photography Portfolio | Weddings, Portraits & Events",

  description:
    "Explore the PenPixel Studio photography portfolio featuring weddings, portraits, birthdays, maternity, graduations, events and commercial photography in Abeokuta, Lagos and across Nigeria.",

  alternates: {
    canonical: "/portfolio",
  },

  openGraph: {
    title: "PenPixel Studio Photography Portfolio",
    description:
      "Discover wedding photography, portraits, celebrations, events and commercial photography by PenPixel Studio. Serving Abeokuta, Lagos and other parts of Nigeria.",
    url: "/portfolio",
    siteName: "PenPixel Studio",
    type: "website",
    images: [
      {
        url: "/images/pixel34.JPG",
        alt: "Photography portfolio by PenPixel Studio",
      },
    ],
  },

  twitter: {
    card: "summary_large_image",
    title: "PenPixel Studio Photography Portfolio",
    description:
      "Explore our collection of wedding, portrait, event and commercial photography across Nigeria.",
    images: ["/images/pixel34.JPG"],
  },
};

export default function PortfolioLayout({ children }) {
  return children;
}