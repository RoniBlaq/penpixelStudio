"use client";
import { useState, useEffect, useCallback } from "react";
import PublicPromotions from "@/components/PublicPromotions";
import Image from "next/image";
const navigation = [
  { label: "Home", href: "#home" },
  { label: "Portfolio", href: "/portfolio" },
  { label: "Services", href: "/services" },
  { label: "About", href: "/about" },
];
const services = [
  {
    number: "01",
    title: "Weddings",
    description:
      "Beautifully documenting your once-in-a-lifetime moments, from quiet details to unforgettable celebrations.",
  },
  {
    number: "02",
    title: "Portraits",
    description:
      "Personal, expressive portraits that reflect your personality, confidence, and individuality.",
  },
  {
    number: "03",
    title: "Events",
    description:
      "Capturing the people, energy, atmosphere, and spontaneous moments behind every occasion.",
  },
  {
    number: "04",
    title: "Commercial",
    description:
      "Professional imagery that helps brands, products, and businesses tell their stories visually.",
  },
];
 // Add the actual photograph paths to each photos array when they arrive.
  // Example: photos: ["/images/events/belgian-march-01.jpg"]
   const engagements = [
  { id: "belgian-march", number: "01",
    title: "Nigerian-Belgian Chamber of Commerce", 
    subtitle: "Business Meeting",
    description: "March • Professional engagement",
  photos: [ "/images/events/belgian-march/IMG_2664.jpg", "/images/events/belgian-march/IMG_2646.jpg",
"/images/events/belgian-march/IMG_2750.jpg",
"/images/events/belgian-march/IMG_2757.jpg",
  "/images/events/belgian-march/IMG_2626.jpg",
  "/images/events/belgian-march/IMG_2747.jpg",
    "/images/events/belgian-march/IMG_2634.jpg",
  "/images/events/belgian-march/IMG_2711.jpg",
    "/images/events/belgian-march/IMG_2636.jpg",
    "/images/events/belgian-march/IMG_2639.jpg",
    "/images/events/belgian-march/IMG_2649.jpg", 
    "/images/events/belgian-march/IMG_2655.jpg",
    "/images/events/belgian-march/IMG_2657.jpg",
    "/images/events/belgian-march/IMG_2667.jpg", 
    "/images/events/belgian-march/IMG_2673.jpg", 
    "/images/events/belgian-march/IMG_2676.jpg", 
    "/images/events/belgian-march/IMG_2681.jpg", 
    "/images/events/belgian-march/IMG_2690.jpg", 
    "/images/events/belgian-march/IMG_2693.jpg",
    "/images/events/belgian-march/IMG_2702.jpg", 
    "/images/events/belgian-march/IMG_2703.jpg", 
    "/images/events/belgian-march/IMG_2746.jpg", 
    "/images/events/belgian-march/IMG_2767.jpg",
      "/images/events/belgian-march/IMG_2771.jpg",
      "/images/events/belgian-march/IMG_2773.jpg",
                  ],
                  },
                  { 
  id: "andersen-training", number: "02",
    title: "Andersen Training",
    subtitle: "Lagos State Ministry of Energy and Mineral Resources",
      description: "Professional training engagement",
photos: [
    "/images/events/anderseen-traning/IMG_0272.jpg",
    "/images/events/anderseen-traning/IMG_0275.jpg",
      "/images/events/anderseen-traning/IMG_0278.jpg", 
      "/images/events/anderseen-traning/IMG_0281.jpg",
      "/images/events/anderseen-traning/IMG_0302.jpg",
        "/images/events/anderseen-traning/IMG_0334.jpg",
        "/images/events/anderseen-traning/IMG_0349.jpg",
          "/images/events/anderseen-traning/IMG_0359.jpg", 
          "/images/events/anderseen-traning/IMG_0388.jpg", 
          "/images/events/anderseen-traning/IMG_0391.jpg", 
          "/images/events/anderseen-traning/IMG_0394.jpg", 
          "/images/events/anderseen-traning/IMG_0440.jpg",
          "/images/events/anderseen-traning/IMG_0451.jpg",
            "/images/events/anderseen-traning/IMG_0453.jpg",
            "/images/events/anderseen-traning/IMG_0469.jpg",
              "/images/events/anderseen-traning/IMG_1019.jpg",
              "/images/events/anderseen-traning/IMG_1033.jpg",
                "/images/events/anderseen-traning/IMG_1044.jpg", 
              ],
              }, 
              {
    id: "belgian-september", number: "03", 
    title: "Nigerian-Belgian Chamber of Commerce", 
    subtitle: "Business Meeting", 
    description: "September • Professional engagement",
photos: [
    "/images/events/belgian-september/IMG_9254.jpg",
    "/images/events/belgian-september/IMG_9255.jpg", 
    "/images/events/belgian-september/IMG_9259.jpg", 
    "/images/events/belgian-september/IMG_9260.jpg", 
    "/images/events/belgian-september/IMG_9275.jpg",
      "/images/events/belgian-september/IMG_9278.jpg", 
      "/images/events/belgian-september/IMG_9279.jpg",
      "/images/events/belgian-september/IMG_9284.jpg", 
      "/images/events/belgian-september/IMG_9297.jpg",
        "/images/events/belgian-september/IMG_9306.jpg", 
        "/images/events/belgian-september/IMG_9310.jpg", 
        "/images/events/belgian-september/IMG_9321.jpg", 
        "/images/events/belgian-september/IMG_9324.jpg",
        "/images/events/belgian-september/IMG_9328.jpg",
          "/images/events/belgian-september/IMG_9332.jpg",
          "/images/events/belgian-september/IMG_9337.jpg",
            "/images/events/belgian-september/IMG_9340.jpg", 
            "/images/events/belgian-september/IMG_9344.jpg", 
          ],
          },
          ];
  export default function Home() { 
    const [menuOpen, setMenuOpen] = useState(false);
      const [activeServiceIndex, setActiveServiceIndex] = useState(0);
      const [lightbox, setLightbox] = useState(null); 
      const activePhotos = lightbox ? engagements[lightbox.eventIndex].photos : []; 
      const closeLightbox = useCallback(() => { setLightbox(null);

        }, 
        []);
        const showPrevious = useCallback(() => { setLightbox((current) => { if (!current) return current; 
          const photos = engagements[current.eventIndex].photos;
            if (!photos.length) return current; return {
              ...current, photoIndex: (current.photoIndex - 1 + photos.length) % photos.length, };
              }); 
            },
          []); 
          const showNext = useCallback(() => { setLightbox((current) => { if (!current) return current; 
          const photos = engagements[current.eventIndex].photos; 
          if (!photos.length) return current; 
          return { ...current, photoIndex: (current.photoIndex + 1) % photos.length, };
     }); 
      },
     []);
  useEffect(() => {
      if (!lightbox) return;
      const handleKeyDown = (event) => { 
        if (event.key === "Escape") closeLightbox(); 
        if (event.key === "ArrowLeft") showPrevious();
          if (event.key === "ArrowRight") showNext();
          }; 
          document.addEventListener("keydown", handleKeyDown);
          document.body.style.overflow = "hidden"; 
          return () => {
              document.removeEventListener("keydown", handleKeyDown);
              document.body.style.overflow = "";
              };
              },
              [lightbox, closeLightbox, showPrevious, showNext]); 
  return (

  <main className="min-h-screen bg-[#f8f6f2] text-[#191919]"> 
  {/* NAVIGATION */} 
  <header className="relative z-30 border-b border-black/10 bg-[#f8f6f2]">
  <nav className="mx-auto flex max-w-7xl items-center justify-between px-5 py-5 sm:px-8 lg:px-12">
    <a href="#home" className="text-xl font-bold tracking-[0.16em] sm:text-2xl" > 
    PENPIXEL<span className="text-[#a87945]">.</span>
    <span className="mt-1 block text-[9px] font-medium tracking-[0.38em] text-neutral-500"> 
    STUDIO </span>
      </a>
<div className="hidden items-center gap-8 md:flex"> 
{navigation.map((item) => (
<a key={item.label} href={item.href}
className="text-sm text-neutral-600 transition hover:text-[#a87945]" >
  {item.label} 
  </a> 
  ))}
  <a href="/book" className="bg-[#191919] px-5 py-3 text-xs font-semibold uppercase tracking-widest text-white transition hover:bg-[#a87945]" >
    Book a shoot </a>
    </div>
      <button type="button" onClick={() => 
      setMenuOpen(!menuOpen)} aria-label={menuOpen ? 
      "Close navigation menu" : "Open navigation menu"}
        aria-expanded={menuOpen} 
        className="flex h-10 w-10 flex-col items-center justify-center gap-1.5 md:hidden" >
        <span className={`h-0.5 w-6 bg-black transition ${menuOpen ? "translate-y-2 rotate-45" : ""}`} />
          <span className={`h-0.5 w-6 bg-black transition ${menuOpen ? "opacity-0" : ""}`} />
          <span className={`h-0.5 w-6 bg-black transition ${menuOpen ? "-translate-y-2 -rotate-45" : ""}`} /> 
          </button>
          </nav> 
          {menuOpen && (
            <div className="absolute left-0 right-0 top-full border-b border-black/10 bg-[#f8f6f2] px-5 py-6 shadow-lg md:hidden">
            {navigation.map((item) => ( 
              <a key={item.label} href={item.href} onClick={() => setMenuOpen(false)} 
              className="block border-b border-black/5 py-4 text-sm" > {item.label} </a>
              ))} 
              <a href="/book" onClick={() => 
              setMenuOpen(false)} 
              className="mt-5 block bg-[#191919] px-5 py-4 text-center text-xs font-semibold uppercase tracking-widest text-white" > Book a shoot </a> 
              </div>
              )} 
              </header> 
{/* HERO */}
<section
  id="home"
  className="relative scroll-mt-20 overflow-hidden bg-[#211f1c] text-white"
>
  <div className="pointer-events-none absolute -left-40 top-20 h-96 w-96 rounded-full bg-[#a77c48]/10 blur-[120px]" />

  <div className="pointer-events-none absolute bottom-0 right-0 h-80 w-80 rounded-full bg-[#a77c48]/10 blur-[110px]" />

  <div className="relative mx-auto grid max-w-[1440px] items-center gap-12 px-5 pb-12 pt-16 sm:px-8 sm:pb-16 sm:pt-20 lg:min-h-[700px] lg:grid-cols-2 lg:gap-14 lg:px-14 lg:py-20">

    <div className="relative z-10 max-w-xl">

      <div className="mb-8 flex items-center gap-3">
        <span className="h-px w-10 bg-[#e3bc8d]" />

        <p className="text-[10px] font-semibold uppercase tracking-[0.3em] text-[#e3bc8d] sm:text-xs">
          Photography · Stories · Art
        </p>
      </div>

      <h1 className="text-[clamp(3.5rem,7vw,6.7rem)] font-light leading-[0.98] tracking-[-0.06em]">
        Every frame. <br />
        <span className="font-serif italic text-[#e3bc8d]">
          A lasting
        </span>
        <br />
        story.
      </h1>

      <h2 className="mt-6 max-w-lg font-serif text-xl leading-relaxed text-[#e3bc8d] sm:text-2xl">
        Professional Photography Services Across Nigeria
      </h2>

      <p className="mt-5 max-w-2xl text-sm leading-8 text-white/65 sm:text-base">
          PenPixel Studio provides professional photography and media
          production services, including photography and cinematography.
          From weddings and portraits to corporate engagements, events,
          and commercial projects, we capture meaningful stories with
          creativity and intention. Based in Abeokuta, Lagos and serving 
           other parts of Nigeria, we bring every story to life.
        </p>
      <div className="mt-9 flex flex-wrap items-center gap-4">

        <a
          href="/portfolio"
          className="group inline-flex items-center gap-5 bg-[#e3bc8d] px-6 py-4 text-[10px] font-bold uppercase tracking-[0.17em] text-[#211f1c] transition hover:bg-white sm:px-7 sm:text-xs"
        >
          Explore our work
          <span className="text-lg transition-transform group-hover:translate-x-1">
            ←
          </span>
        </a>

        <a
          href="/book"
          className="border-b border-white/35 pb-2 text-xs font-medium text-white/80 transition hover:border-[#e3bc8d] hover:text-[#e3bc8d]"
        >
          Plan your session
        </a>

      </div>

      <div className="mt-12 flex items-center gap-4 border-t border-white/10 pt-6 sm:mt-16">

        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#e3bc8d]/50 font-serif text-xl italic text-[#e3bc8d]">
          P.
        </div>

        <div>
          <p className="text-xs font-medium tracking-wide text-white/90">
            PenPixel Studio
          </p>

          <p className="mt-1 text-[10px] uppercase tracking-[0.2em] text-white/45">
            Abeokuta & Lagos, Nigeria · Serving Nationwide
          </p>
        </div>

      </div>
    </div>

    {/* Clickable hero photograph */}
    <a
      href="/portfolio"
      aria-label="Explore the PenPixel Studio photography portfolio"
      className="group relative mx-auto block w-full max-w-[510px] lg:justify-self-end"
    >

      <div className="absolute -inset-5 rounded-[48%_48%_12px_12px] border border-[#e3bc8d]/20 sm:-inset-7" />

      <div className="relative mx-auto h-[430px] w-full max-w-[330px] overflow-hidden rounded-t-[48%] rounded-b-[10px] bg-[#494037] shadow-[0_30px_100px_rgba(0,0,0,0.35)] sm:h-[540px] sm:max-w-[390px] lg:h-[600px] lg:max-w-[430px]">

        <div
          role="img"
          aria-label="Editorial wedding photography by PenPixel Studio"
          className="absolute inset-0 bg-cover bg-center transition-transform duration-1000 group-hover:scale-[1.05]"
          style={{
            backgroundImage: "url('/images/pixel34.JPG')",
          }}
        />

        <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-black/5" />

        <div className="absolute bottom-6 left-5 right-5 flex items-end justify-between sm:bottom-8 sm:left-7 sm:right-7">

          <div>
            <p className="text-[9px] uppercase tracking-[0.28em] text-[#e3bc8d]">
              The art of remembering
            </p>

            <p className="mt-2 font-serif text-xl italic text-white sm:text-2xl">
              Moments that matter.
            </p>
          </div>

          <span className="flex h-10 w-10 items-center justify-center rounded-full border border-white/50 text-lg text-white transition group-hover:border-[#e3bc8d] group-hover:bg-[#e3bc8d] group-hover:text-[#191919]">
            ←
          </span>

        </div>
      </div>

      <div className="absolute -left-2 top-[20%] flex items-center gap-3 border border-white/10 bg-[#292622]/95 px-3 py-3 shadow-xl sm:-left-10 sm:px-4">

        <span className="h-2 w-2 rounded-full bg-[#e3bc8d]" />

        <div>
          <p className="text-[9px] uppercase tracking-[0.17em] text-white/90">
            Crafted with intention
          </p>

          <p className="mt-1 text-[9px] text-white/45">
            Every detail matters
          </p>
        </div>

      </div>

    </a>
  </div>
</section>
                                  
   {/* PORTFOLIO */} 
      <section id="portfolio"
        className="mx-auto max-w-7xl scroll-mt-20 px-5 py-20 sm:px-8 lg:px-12 lg:py-28" > 
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end"> 
        <div> 
        <p className="text-xs font-semibold uppercase tracking-[0.3em] text-[#a87945]"> A selection of our work </p>
        <h2 className="mt-4 text-3xl font-light tracking-tight sm:text-5xl"> Stories worth keeping. </h2>
          </div> 
          <p className="max-w-sm text-sm leading-7 text-neutral-500"> Honest moments, beautiful details, and images that stay with you long after the moment has passed. </p> 
          </div> 
          <div className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
          {[
              { 
              image: "/images/wedding.png", 
              alt: "Wedding couple celebrating a special moment",
                category: "01 / Celebrations", title: "Love & weddings", }, 
                { image: "/images/black.png",
                  alt: "Portrait photography",
                  category: "02 / Portraits", 
                  title: "People & identity", 
                }, 
                { 
                  image: "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=900&q=80", 
                  alt: "Event and celebration photography",
                    category: "03 / Experiences", 
                    title: "Events & culture",
                    },
                    ].map((item) => ( 
                    <a href="/portfolio" key={item.title}
                      className="group block min-w-0" > 
                    <div className="relative aspect-[4/5] overflow-hidden bg-neutral-200">
                    <div role="img" aria-label={item.alt}
                      className="absolute inset-0 bg-cover bg-center transition-transform duration-700 ease-out group-hover:scale-105"
                      style={{ backgroundImage: `url('${item.image}')`
                      }}
                      /> 
                      <div className="absolute inset-0 bg-black/0 transition group-hover:bg-black/15" /> 
                      <span className="absolute bottom-4 right-4 text-xs tracking-widest text-white opacity-0 transition group-hover:opacity-100"> VIEW PORTFOLIO ←</span>
                        </div>
                        <p className="mt-5 text-xs font-medium uppercase tracking-[0.2em] text-[#a87945]"> 
                        {item.category} </p> 
                        <h3 className="mt-2 text-xl font-normal tracking-wide transition group-hover:text-[#a87945]"> 
                        {item.title} </h3> 
                        <span className="mt-3 inline-block text-xs font-semibold uppercase tracking-widest text-neutral-500 transition group-hover:text-[#a87945]"> Explore work ← </span> 
                        </a> 
                        ))}
                          </div> 
                          <div className="mt-10 text-center">
                          <a href="/portfolio" 
                          className="inline-flex items-center gap-3 border-b border-[#a87945] pb-2 text-xs font-bold uppercase tracking-widest transition hover:text-[#a87945]" > 
                          View full portfolio <span>←</span> 
                          </a>
                            </div> 
                            </section> 
    {/* PROFESSIONAL ENGAGEMENTS */}
    <section id="engagements" className="bg-[#eee9e0] px-5 py-20 sm:px-8 sm:py-24 lg:px-12 lg:py-24" >
      <div className="mx-auto max-w-7xl">
      <div className="max-w-2xl"> 
      <p className="text-xs font-semibold uppercase tracking-[0.3em] text-[#a87945]"> 
      Beyond the frame </p>
        <h2 className="mt-4 text-3xl font-light tracking-tight sm:text-5xl"> 
        Professional engagements.
        </h2> 
       <p className="mt-5 text-sm leading-7 text-neutral-600">
          PenPixel Studio has provided photography coverage for corporate
          engagements, professional meetings and training events involving
          organisations such as the Nigerian-Belgian Chamber of Commerce,
          Andersen Nigeria and the Nigerian Council of Registered Insurance
          Brokers (NCRIB). Our experience reflects our commitment to
          documenting professional gatherings with creativity and attention
          to detail.
        </p>
          </div>
          <div className="mt-12 space-y-14"> 
          {engagements.map((event) => (
              <article key={event.id}
            className="border-t border-black/15 pt-7"> 
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#a87945]"> 
              Engagement {event.number} 
              </p>
              <h3 className="mt-2 text-xl font-medium leading-snug tracking-tight sm:text-2xl"> 
              {event.title} 
              </h3>
                <p className="mt-1 text-sm text-neutral-600">
                {event.subtitle}
                  </p> 
                  <p className="mt-2 text-xs text-neutral-500">
                  {event.description} 
                  </p>
                    </div> 
                    <span className="text-xs text-neutral-500"> 
                    {event.photos.length ? `${event.photos.length} photographs` : "Photographs coming soon"}
                    </span>
                      </div>
                      {event.photos.length > 0 ? (
                          <div className="mt-6 grid grid-cols-3 gap-2 sm:grid-cols-4 sm:gap-3 lg:grid-cols-5">
                          {event.photos.map((photo, photoIndex) => ( 
                            <button type="button" key={`${photo}-${photoIndex}`} onClick={() =>
                                setLightbox({ eventIndex: engagements.findIndex( (entry) => entry.id === event.id ), photoIndex, })
                                } 
                                aria-label={`View photograph ${photoIndex + 1} from ${event.title}`} 
                                className="group relative aspect-square overflow-hidden bg-neutral-300" >
                                <Image src={photo}
                                  alt={`${event.title} photograph ${photoIndex + 1}`} 
                                  fill sizes="(max-width: 640px) 33vw, (max-width: 1024px) 25vw, 20vw" 
                                  className="object-cover transition duration-500 group-hover:scale-105" />
                                  <span className="absolute inset-0 flex items-center justify-center bg-black/0 text-white opacity-0 transition group-hover:bg-black/20 group-hover:opacity-100"> 
                                  <span className="rounded-full border border-white px-3 py-2 text-xs"> 
                                  View ← </span> 
                                  </span> 
                                                </button> 
                                            ))}
                                              </div> 
                                              ) : (
                                                <div className="mt-6 grid grid-cols-3 gap-2 sm:grid-cols-4 sm:gap-3 lg:grid-cols-5">
                                                {Array.from({ length: 20 }, (_, index) => ( 
                                                  <div key={index} className="flex aspect-square items-center justify-center bg-[#ded8ce]" aria-label="Photograph placeholder" >
                                                    <span className="text-xl text-[#a87945]/50">+</span>
                                                    </div> 
                                                    ))} 
                                                    </div>
                                                      )} 
                                                      </article>
                                                      ))}
                                                        </div> 
                                                        </div> 
                                                        </section>

        {/* ORGANISATIONS WE'VE WORKED WITH */}
<section className="bg-[#f8f6f2] px-5 py-16 sm:px-8 sm:py-20 lg:px-12">
  <div className="mx-auto max-w-7xl">
    <div className="text-center">
      <p className="text-xs font-semibold uppercase tracking-[0.3em] text-[#a87945]">
        Professional experience
      </p>

      <h2 className="mt-4 text-3xl font-light tracking-tight sm:text-4xl">
        Organisations we&apos;ve worked with.
      </h2>

      <p className="mx-auto mt-5 max-w-2xl text-sm leading-7 text-neutral-600">
        We value every opportunity to work with organisations
        and document professional engagements through thoughtful
        photography and media production.
      </p>
    </div>

    <div className="mt-10 grid gap-4 sm:grid-cols-3">
      {[
      "Nigerian Council of Registered Insurance Brokers (NCRIB)",
      "Nigerian-Belgian Chamber of Commerce",
      "Andersen Nigeria",
    ].map((organisation) => (
        <div
          key={organisation}
          className="flex min-h-28 items-center justify-center border border-[#e8e1d7] bg-white p-6 text-center"
        >
          <h3 className="text-base font-medium tracking-wide text-[#292622] sm:text-lg">
            {organisation}
          </h3>
        </div>
      ))}
    </div>
  </div>
</section>

     {/* SERVICES */}
  <section id="services" className="scroll-mt-20 bg-[#f8f6f2] px-5 py-20 sm:px-8 sm:py-24 lg:px-12 lg:py-32" >
    <div className="mx-auto max-w-7xl">
    <div className="grid gap-6 lg:grid-cols-[1fr_0.7fr] lg:items-end">
      <div>
      <p className="text-xs font-semibold uppercase tracking-[0.3em] text-[#a87945]"> What we do </p>
        <h2 className="mt-5 max-w-2xl text-3xl font-light leading-tight tracking-tight sm:text-5xl lg:text-6xl"> The right light. <br />
        The right moment. <br />
          <span className="text-[#a87945]">The right feeling.</span>
          </h2>
            </div> 
            <p className="max-w-md text-sm leading-7 text-neutral-600 lg:justify-self-end lg:pb-2"> Every occasion has a story worth telling. We create thoughtful, timeless photographs that preserve the moments, people, and details that matter most.
            </p> 
            </div>
    {/* Mobile service carousel */}
    <div className="mt-12 sm:hidden">
      <div className="min-h-[270px] border-t border-black/20 pt-6"> 
      <div className="flex items-center justify-between">
      <span className="text-xs tracking-[0.2em] text-[#a87945]">
        {services[activeServiceIndex].number} / 04 </span> 
        <span className="text-xs uppercase tracking-[0.2em] text-neutral-500"> Our services </span>
        </div>
          <h3 className="mt-10 text-3xl font-light tracking-tight"> 
          {services[activeServiceIndex].title} </h3>
          <p className="mt-4 max-w-sm text-sm leading-7 text-neutral-600"> 
          {services[activeServiceIndex].description} </p>
            <a href="/services" className="mt-5 inline-block text-xs font-bold uppercase tracking-widest text-[#a87945]" > 
            Explore service ← </a> 
              </div>
    <div className="flex items-center justify-between border-t border-black/10 pt-5">
      <div className="flex gap-2"> 
        {services.map((service, index) => ( 
        <span key={service.number} 
        className={`h-1 rounded-full transition-all ${ index === activeServiceIndex ? "w-8 bg-[#a87945]" : "w-3 bg-black/20" }`}
           /> 
          ))} 
           </div>
      <div className="flex gap-3">
        <button type="button" aria-label="Previous service"
        onClick={() => setActiveServiceIndex( (activeServiceIndex - 1 + services.length) % services.length ) } 
        className="flex h-11 w-11 items-center justify-center rounded-full border border-black/20 text-xl transition hover:border-[#a87945] hover:bg-[#a87945] hover:text-white" > ← </button>
        <button type="button" aria-label="Next service"
        onClick={() => setActiveServiceIndex( (activeServiceIndex + 1) % services.length ) }
          className="flex h-11 w-11 items-center justify-center rounded-full border border-black/20 text-xl transition hover:border-[#a87945] hover:bg-[#a87945] hover:text-white" > →
          </button> 
      </div>
        </div> 
        </div>
              {/* Desktop service cards */}
      <div className="mt-14 hidden gap-x-8 sm:grid sm:grid-cols-2 lg:mt-20 lg:grid-cols-4">
        {services.map((service) => (
          <a href="/services" key={service.number} 
          className="group border-t border-black/20 py-7 transition hover:border-[#a87945] lg:py-8" >
            <div className="flex items-center justify-between">
            <span className="text-xs tracking-[0.2em] text-[#a87945]"> {service.number}
              </span> 
          <span className="flex h-9 w-9 items-center justify-center rounded-full border border-black/15 text-lg transition group-hover:border-[#a87945] group-hover:bg-[#a87945] group-hover:text-white"> ← </span>
          </div> 
          <h3 className="mt-9 text-xl font-normal tracking-wide sm:text-2xl"> {service.title}
            </h3> 
            <p className="mt-4 text-sm leading-7 text-neutral-600"> {service.description} 
            </p>
            <span className="mt-5 inline-block text-xs font-semibold uppercase tracking-widest text-[#a87945]">
              View service ← </span> 
        <div className="mt-7 h-px w-0 bg-[#a87945] transition-all duration-500 group-hover:w-full" />
        </a>
          ))} 
          </div> 
          <div className="mt-10 hidden sm:block">
          <a href="/services" 
          className="inline-flex items-center gap-3 border-b border-[#a87945] pb-2 text-xs font-bold uppercase tracking-widest hover:text-[#a87945]" > 
          Explore all services ← </a> 
          </div>
            </div> 
            </section>
     {/* ABOUT */} 
     <section id="about"
      className="scroll-mt-20 mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-24 lg:px-12 lg:py-32" > 
      <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
       <a href="/about" aria-label="Discover more about PenPixel Studio" className="group relative mx-auto block w-full max-w-xl" >
        <div className="absolute -left-3 -top-3 h-24 w-24 border-l border-t border-[#a87945] sm:-left-5 sm:-top-5 sm:h-32 sm:w-32" />
         <div className="relative aspect-[5/4] overflow-hidden rounded-t-[42%] rounded-b-xl bg-neutral-200 sm:rounded-t-[48%] sm:rounded-b-2xl">
          <div role="img" aria-label="Photography equipment representing the PenPixel Studio creative process" className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-105" 
          style={{ backgroundImage: "url('https://images.unsplash.com/photo-1452587925148-ce544e77e70d?auto=format&fit=crop&w=1200&q=85')", }} />
           <div className="absolute inset-0 flex items-center justify-center bg-black/0 transition group-hover:bg-black/20">
            <span className="translate-y-3 rounded-full border border-white px-5 py-3 text-xs uppercase tracking-widest text-white opacity-0 transition group-hover:translate-y-0 group-hover:opacity-100"> Discover our story ← </span>
             </div>
              </div> 
              <div className="absolute -bottom-5 right-4 rounded-full border border-[#a87945]/40 bg-[#f8f6f2] px-5 py-3 sm:bottom-5 sm:-right-6">
               <p className="text-[10px] uppercase tracking-[0.25em] text-[#a87945]"> The art of seeing </p> 
               </div> 
               </a> 
               <div className="pt-4 lg:pt-0"> 
               <p className="text-xs font-semibold uppercase tracking-[0.3em] text-[#a87945]"> A little about us </p> 
               <h2 className="mt-5 text-3xl font-light leading-tight tracking-tight sm:text-5xl lg:text-6xl">
                More than a photograph.
                 <span className="mt-1 block text-[#a87945]"> A feeling you can return to. </span>
                  </h2> 
                  <p className="mt-7 text-sm leading-8 text-neutral-600 sm:text-base"> At PenPixel Studio, we believe the best photographs do more than show what happened. They help you feel it again. Every project begins with listening, attention to detail, and a commitment to telling your story honestly.
                   </p>
                    <a href="/about" className="group mt-8 inline-flex items-center gap-4 border-b border-[#a87945] pb-3 text-xs font-bold uppercase tracking-[0.16em] transition hover:text-[#a87945] sm:tracking-[0.2em]" > Discover our story
                     <span className="inline-block text-lg transition-transform group-hover:translate-x-1 group-hover:-translate-y-1"> ←</span>
                      </a> 
                      <div className="mt-12 flex items-center gap-4"> 
                      <div className="h-px w-12 bg-[#a87945]" />
                       <p className="text-[10px] uppercase tracking-[0.25em] text-neutral-500"> Thoughtfully captured. Honestly told. </p> 
                       </div>
                        </div> 
                        </div> 
                        </section>
   {/* CONTACT CTA */} 
   <section id="contact"
    className="scroll-mt-20 bg-[#201d19] px-5 py-20 text-white sm:px-8 lg:px-12 lg:py-24" > 
    <div className="mx-auto flex max-w-7xl flex-col justify-between gap-8 md:flex-row md:items-end"> 
    <div> 
    <p className="text-xs font-semibold uppercase tracking-[0.3em] text-[#e3bc8d]"> 
    Have a story in mind? </p>
     <h2 className="mt-4 max-w-2xl text-4xl font-light leading-tight sm:text-6xl"> Let&apos;s make something unforgettable. </h2>
      <p className="mt-5 max-w-lg text-sm leading-7 text-white/60"> Tell us what you&apos;re planning, and let&apos;s explore how we can bring your vision to life. </p>
       </div>
        <div className="flex flex-wrap gap-3"> 
        <a href="/contact" className="inline-flex items-center justify-center border border-white/30 px-7 py-4 text-xs font-bold uppercase tracking-widest text-white transition hover:border-[#e3bc8d] hover:text-[#e3bc8d]" > Contact us ←</a> 
        <a href="/book" className="inline-flex items-center justify-center bg-[#e3bc8d] px-7 py-4 text-xs font-bold uppercase tracking-widest text-[#191919] transition hover:bg-white" > Book a shoot ← </a>
         </div> 
         </div>
          </section>
          <PublicPromotions />
           {/* FOOTER */}
            <footer className="bg-[#201d19] px-5 pb-8 text-white sm:px-8 lg:px-12"> 
            <div className="mx-auto flex max-w-7xl flex-col gap-5 border-t border-white/10 pt-6 text-xs text-white/50 sm:flex-row sm:items-center sm:justify-between">
             <p> © {new Date().getFullYear()} PenPixel Studio. All rights reserved. </p>
              <div className="flex flex-wrap gap-5"> 
                <a href="/portfolio" className="transition hover:text-[#e3bc8d]"> Portfolio </a>
                 <a href="/services" className="transition hover:text-[#e3bc8d]"> Services </a> 
                 <a href="/about" className="transition hover:text-[#e3bc8d]"> About </a> 
                 <a href="/contact" className="transition hover:text-[#e3bc8d]"> Contact </a> 
                 </div>
                  <p>Created with care in Lagos, Nigeria.</p>
                   </div>
                    </footer> 
                    {/* PHOTO LIGHTBOX */} 
                    {lightbox && activePhotos.length > 0 && ( 
                      <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/95 p-4" role="dialog" aria-modal="true" aria-label="Photograph viewer" 
                      onClick={closeLightbox} > 
                      <button type="button" onClick={closeLightbox} aria-label="Close photograph viewer" className="absolute right-5 top-5 z-10 flex h-11 w-11 items-center justify-center rounded-full border border-white/30 text-2xl text-white transition hover:bg-white hover:text-black" > × </button>
                       <button type="button" onClick={(event) => {
                         event.stopPropagation(); showPrevious(); 
                         }} aria-label="Previous photograph"
                          className="absolute left-3 top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/30 text-2xl text-white transition hover:bg-white hover:text-black sm:left-6 sm:h-14 sm:w-14" > ‹ </button>
                           <div className="flex max-h-[85vh] w-full max-w-5xl flex-col items-center" onClick={(event) => event.stopPropagation()} >
                             <Image src={activePhotos[lightbox.photoIndex]} 
                             alt={`${engagements[lightbox.eventIndex].title} photograph`} width={1600} height={1200} sizes="(max-width: 768px) 100vw, 1600px"
                              className="h-auto max-h-[75vh] max-w-full w-auto object-contain" priority />
                               <p className="mt-5 text-center text-xs text-white/70">
                                {engagements[lightbox.eventIndex].title} ·{" "} {lightbox.photoIndex + 1} of {activePhotos.length} </p> 
                                </div> 
                                <button type="button" onClick={(event) => { event.stopPropagation(); showNext(); }} aria-label="Next photograph" 
                                className="absolute right-3 top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/30 text-2xl text-white transition hover:bg-white hover:text-black sm:right-6 sm:h-14 sm:w-14" > › </button>
  </div> )} 
 </main> );
  }
