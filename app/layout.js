import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import FloatingMessageButton from "../components/FloatingMessageButton";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const siteUrl = "https://penpixel-media-studio.vercel.app";

const socialProfiles = [
  "https://www.instagram.com/pen_pixel_/",
  "https://www.tiktok.com/@pen_pixel",
  "https://x.com/pencilgraffix",
];

const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": `${siteUrl}/#organization`,
      name: "PenPixel Multimedia",
      url: siteUrl,
      description:
        "PenPixel Multimedia — Home of PenPixel Studio. A creative business offering photography and multimedia services.",
      sameAs: socialProfiles,
      brand: {
        "@type": "Brand",
        "@id": `${siteUrl}/#penpixel-studio`,
        name: "PenPixel Studio",
        url: siteUrl,
        description:
          "PenPixel Studio offers professional wedding, portrait, event and commercial photography in Abeokuta, Lagos and across Nigeria.",
      },
    },
    {
      "@type": "WebSite",
      "@id": `${siteUrl}/#website`,
      url: siteUrl,
      name: "PenPixel Studio",
      description:
        "Professional photography services across Nigeria by PenPixel Studio.",
      publisher: {
        "@id": `${siteUrl}/#organization`,
      },
      inLanguage: "en-NG",
    },
  ],
};

export const metadata = {
  metadataBase: new URL(siteUrl),

  title: {
    default: "PenPixel Studio | Professional Photography Across Nigeria",
    template: "%s | PenPixel Studio",
  },

  description:
    "PenPixel Studio offers professional wedding, portrait, event and commercial photography in Abeokuta, Lagos and across Nigeria. PenPixel Multimedia — Home of PenPixel Studio.",
       
     verification: {
    google:"W_xPWShKgQvYJSIJ0eMfXridRvodYkMX3qKvVsjOkAY",
  },

    // <meta name="google-site-verification" content="W_xPWShKgQvYJSIJ0eMfXridRvodYkMX3qKvVsjOkAY" />
  applicationName: "PenPixel Studio",

  creator: "PenPixel Multimedia",

  publisher: "PenPixel Multimedia",

  keywords: [
    "PenPixel Studio",
    "PenPixel Multimedia",
    "professional photography Nigeria",
    "wedding photography Nigeria",
    "portrait photography Abeokuta",
    "event photography Lagos",
    "commercial photography Nigeria",
    "photographer in Abeokuta",
    "photographer in Lagos",
    "photography services Nigeria",
  ],

  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },

  openGraph: {
    title: "PenPixel Studio | Professional Photography Across Nigeria",
    description:
      "Discover professional wedding, portrait, event and commercial photography by PenPixel Studio. PenPixel Multimedia — Home of PenPixel Studio.",
    url: siteUrl,
    siteName: "PenPixel Studio",
    images: [
      {
        url: "/images/pixel34.JPG",
        alt: "Professional photography by PenPixel Studio",
      },
    ],
    locale: "en_NG",
    type: "website",
  },

  twitter: {
    card: "summary_large_image",
    title: "PenPixel Studio | Professional Photography Across Nigeria",
    description:
      "Professional wedding, portrait, event and commercial photography in Abeokuta, Lagos and across Nigeria.",
    images: ["/images/pixel34.JPG"],
  },
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en-NG"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(structuredData).replace(/</g, "\\u003c"),
          }}
        />

        {children}

        <FloatingMessageButton />
      </body>
    </html>
  );
}