
"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";

const services = [
  {
    number: "01",
    title: "Wedding Photography",
    category: "LOVE & CELEBRATION",
    description:
      "Your wedding day deserves to be remembered in every beautiful detail. We capture genuine emotions, quiet moments, and the celebrations you'll want to relive.",
    includes: [
      "Wedding day coverage",
      "Couple portraits",
      "Candid moments and details",
      "Professionally edited photographs",
    ],
    image:
      "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1200&q=85",
  },
  {
    number: "02",
    title: "Portrait Photography",
    category: "YOU, BEAUTIFULLY CAPTURED",
    description:
      "Whether you're celebrating yourself, updating your professional profile, or creating memories with loved ones, we'll help you feel comfortable in front of the camera.",
    includes: [
      "Individual portraits",
      "Professional headshots",
      "Couple and family portraits",
      "Guided posing and direction",
    ],
    image:
      "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=1200&q=85",
  },
  {
    number: "03",
    title: "Birthdays & Events",
    category: "MOMENTS WORTH KEEPING",
    description:
      "From birthday celebrations to special gatherings, we document the people, atmosphere, and little moments that make your occasion unique.",
    includes: [
      "Birthday celebrations",
      "Private parties and gatherings",
      "Event highlights",
      "Candid guest photographs",
    ],
    image:
      "https://images.unsplash.com/photo-1530103862676-de8c9debad1d?auto=format&fit=crop&w=1200&q=85",
  },
  {
    number: "04",
    title: "Maternity Photography",
    category: "A BEAUTIFUL NEW CHAPTER",
    description:
      "Celebrate the anticipation, connection, and beauty of this special season with thoughtful photographs you'll treasure for years.",
    includes: [
      "Maternity portraits",
      "Partner and family photographs",
      "Outdoor or agreed-location sessions",
      "Carefully edited final images",
    ],
    image:
      "https://images.unsplash.com/photo-1511895426328-dc8714191300?auto=format&fit=crop&w=1200&q=85",
  },
  {
    number: "05",
    title: "Graduation Photography",
    category: "YOUR ACHIEVEMENT, YOUR STORY",
    description:
      "Mark the end of one chapter and the beginning of another with photographs that celebrate your hard work and achievement.",
    includes: [
      "Graduation portraits",
      "Cap and gown photographs",
      "Individual or group sessions",
      "Personal and creative poses",
    ],
    image:
      "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?auto=format&fit=crop&w=1200&q=85",
  },
  {
    number: "06",
    title: "Commercial Photography",
    category: "IMAGES THAT TELL YOUR BRAND STORY",
    description:
      "Give your business a stronger visual identity with considered photographs created to showcase your products, services, and brand personality.",
    includes: [
      "Product photography",
      "Brand and business portraits",
      "Marketing content",
      "Creative direction for your session",
    ],
    image:
      "https://images.unsplash.com/photo-1542038784456-1ea8e935640e?auto=format&fit=crop&w=1200&q=85",
  },
];

export default function ServicesPage() {
  const [databaseServices, setDatabaseServices] = useState([]);

  useEffect(() => {
    let cancelled = false;

    async function loadServices() {
      try {
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/services`
        );

        if (!response.ok) {
          throw new Error("Could not load services");
        }

        const result = await response.json();

        if (!cancelled && Array.isArray(result.data)) {
          setDatabaseServices(result.data);
        }
      } catch (error) {
        console.error("Unable to load services:", error);
      }
    }

    loadServices();

    return () => {
      cancelled = true;
    };
  }, []);

  const fallbackServices = services;

  const combinedServices = [
    ...fallbackServices,
    ...databaseServices
      .filter(
        (databaseService) =>
          !fallbackServices.some(
            (fallbackService) =>
              fallbackService.title.toLowerCase() ===
              databaseService.name.toLowerCase()
          )
      )
      .map((service) => ({
        number: String(service.sort_order || 0).padStart(2, "0"),
        title: service.name,
        category: service.category || "OUR PHOTOGRAPHY SERVICES",
        description: service.description || "",
        includes: Array.isArray(service.includes) ? service.includes : [],
        image: service.image_path || "",
      })),
  ];

  return (
    <main className="min-h-screen bg-[#f8f6f2] text-[#191919]">
      {/* Hero */}
      <section className="relative overflow-hidden bg-[#211f1c] px-5 py-24 text-[#f8f6f2] sm:px-8 sm:py-32 lg:px-16">
        <div className="mx-auto max-w-7xl">
          <Link
            href="/"
            className="mb-12 inline-flex text-sm text-[#e3bc8d] transition hover:text-white"
          >
            ← Back to home
          </Link>

          <p className="mb-5 text-xs font-semibold tracking-[0.3em] text-[#e3bc8d] sm:text-sm">
            WHAT WE DO
          </p>

          <h1 className="max-w-4xl text-4xl font-light leading-tight sm:text-6xl lg:text-7xl">
            Every moment has a story.
            <span className="mt-2 block font-semibold text-[#e3bc8d]">
              Let&apos;s capture yours.
            </span>
          </h1>

         <p className="mt-7 max-w-2xl text-base leading-8 text-white/70 sm:text-lg">
            From wedding and portrait photography to birthdays, maternity,
            graduations, special events and commercial photography, PenPixel
            Studio captures meaningful moments with care. Based in Abeokuta,
            we serve clients in Lagos and other parts of Nigeria.
          </p>

          <Link
            href="/book"
            className="mt-9 inline-flex min-h-12 items-center justify-center bg-[#a87945] px-7 py-4 text-sm font-medium text-white transition hover:bg-[#906638]"
          >
            Book a session <span className="ml-3">↗</span>
          </Link>
        </div>
      </section>

      {/* Introduction */}
      <section className="px-5 py-16 sm:px-8 sm:py-20 lg:px-16">
        <div className="mx-auto grid max-w-7xl gap-5 md:grid-cols-2 md:items-end">
          <div>
            <p className="mb-4 text-xs font-semibold tracking-[0.25em] text-[#a87945]">
              OUR SERVICES
            </p>
            <h2 className="max-w-xl text-3xl font-light leading-tight sm:text-4xl lg:text-5xl">
              Photography for the moments that matter.
            </h2>
          </div>
            <p className="max-w-xl text-sm leading-7 text-[#68635d] sm:text-base md:justify-self-end">
              Every session is an opportunity to tell a story. Explore our
              professional photography services in Abeokuta, Lagos and across
              Nigeria, and find the right fit for your occasion, personality,
              family or business.
            </p>
        </div>
      </section>

      {/* Service cards */}
      <section className="px-5 pb-20 sm:px-8 lg:px-16">
        <div className="mx-auto grid max-w-7xl gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {combinedServices.map((service) => (
            <article
              key={service.number}
              className="group flex h-full flex-col overflow-hidden border border-[#e8e1d7] bg-white"
            >
              <div className="relative aspect-[4/3] overflow-hidden bg-[#e8e1d7]">
                {service.image && (
                  <Image
                    src={service.image}
                    alt={service.title}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    className="object-cover transition duration-700 group-hover:scale-105"
                  />
                )}

                <span className="absolute left-4 top-4 bg-[#f8f6f2] px-3 py-2 text-xs font-semibold tracking-widest">
                  {service.number}
                </span>
              </div>

              <div className="flex flex-1 flex-col p-6 sm:p-7">
                <p className="mb-3 text-[10px] font-semibold tracking-[0.2em] text-[#a87945]">
                  {service.category}
                </p>

                <h3 className="text-2xl font-medium leading-snug">
                  {service.title}
                </h3>

                <p className="mt-4 text-sm leading-7 text-[#68635d]">
                  {service.description}
                </p>

                <div className="my-6 border-t border-[#e8e1d7]" />

                <h4 className="mb-4 text-xs font-semibold uppercase tracking-widest">
                  What we can cover
                </h4>

                <ul className="space-y-3">
                  {service.includes.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-3 text-sm leading-6 text-[#68635d]"
                    >
                      <span className="mt-0.5 text-[#a87945]">✳</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>

                <Link
                  href={`/book?service=${encodeURIComponent(service.title)}`}
                  className="mt-auto mt-7 flex items-center justify-between border-t border-[#e8e1d7] pt-6 text-sm font-medium transition-colors hover:text-[#a87945]"
                >
                  <span>Book this service</span>
                  <span aria-hidden="true">↗</span>
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Closing CTA */}
      <section className="bg-[#eae2d6] px-5 py-20 text-center sm:px-8 sm:py-24">
        <p className="mb-4 text-xs font-semibold tracking-[0.25em] text-[#a87945]">
          YOUR STORY STARTS HERE
        </p>

        <h2 className="mx-auto max-w-3xl text-3xl font-light leading-tight sm:text-5xl">
          Have a moment in mind?
          <span className="mt-2 block font-semibold">
            Let&apos;s make it memorable.
          </span>
        </h2>

        <p className="mx-auto mt-5 max-w-xl text-sm leading-7 text-[#68635d] sm:text-base">
          Tell us what you have in mind, and we can discuss the details of
          your photography session.
        </p>

        <Link
          href="/book"
          className="mt-8 inline-flex min-h-12 items-center justify-center bg-[#211f1c] px-8 py-4 text-sm font-medium text-white transition hover:bg-[#a87945]"
        >
          Request a booking <span className="ml-3">↗</span>
        </Link>
      </section>

      {/* Footer */}
      <footer className="bg-[#211f1c] px-5 py-8 text-center text-sm text-white/60 sm:px-8">
        <p>
          © {new Date().getFullYear()} PenPixel Studio. All rights reserved.
        </p>
        <Link
          href="/"
          className="mt-3 inline-block transition hover:text-[#e3bc8d]"
        >
          Back to home
        </Link>
      </footer>
    </main>
  );
}
