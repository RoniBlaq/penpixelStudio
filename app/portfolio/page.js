
"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";

const categories = [
  "All",
  "Weddings",
  "Portraits",
  "Birthdays",
  "Maternity",
  "Graduations",
  "Events",
  "Commercial",
  "Lifestyle",
  "Other",
];

export default function PortfolioPage() {
  const router = useRouter();

  const [activeCategory, setActiveCategory] = useState("All");
  const [selectedPhoto, setSelectedPhoto] = useState(null);
  const [selectedInspiration, setSelectedInspiration] = useState(null);
  const [photos, setPhotos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [galleryError, setGalleryError] = useState("");

  useEffect(() => {
    async function fetchPhotos() {
      try {
        const apiUrl = process.env.NEXT_PUBLIC_API_URL;

        const response = await fetch(`${apiUrl}/gallery`);

        if (!response.ok) {
          throw new Error("Unable to load photographs. Please try again.");
        }

        const result = await response.json();

        const photoList = Array.isArray(result.data)
          ? result.data
          : Array.isArray(result.data?.data)
            ? result.data.data
            : [];

        setPhotos(
          photoList.map((photo) => ({
            ...photo,
            image: photo.image_url,
          }))
        );
      } catch (error) {
        setGalleryError(
          error.message || "Unable to load photographs."
        );
      } finally {
        setLoading(false);
      }
    }

    fetchPhotos();
  }, []);

  const filteredPhotos =
    activeCategory === "All"
      ? photos
      : photos.filter(
          (photo) => photo.category === activeCategory
        );

  return (
    <main className="min-h-screen bg-[#f8f6f2] text-[#191919]">
      {/* Page introduction */}
      <section className="bg-[#211f1c] px-5 py-20 text-white sm:px-8 sm:py-28 lg:px-12 lg:py-32">
        <div className="mx-auto max-w-7xl">
          <Link
            href="/"
            className="text-xs uppercase tracking-[0.2em] text-white/60 transition hover:text-[#e3bc8d]"
          >
            ← Back to home
          </Link>

          <p className="mt-12 text-xs font-semibold uppercase tracking-[0.3em] text-[#e3bc8d]">
            The PenPixel collection
          </p>

          <h1 className="mt-5 max-w-4xl text-5xl font-light leading-tight tracking-tight sm:text-7xl lg:text-8xl">
            Every story has
            <span className="block font-serif italic text-[#e3bc8d]">
              its own frame.
            </span>
          </h1>

        <p className="mt-7 max-w-xl text-sm leading-8 text-white/65 sm:text-base">
          Explore wedding photography, portraits, birthdays, maternity,
          graduations, special events and commercial photography by
          PenPixel Studio. Discover meaningful images captured in
          Abeokuta, Lagos and across Nigeria, and find inspiration
          for your own special moments.
           </p>
        </div>
      </section>

      {/* Gallery */}
      <section className="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-20 lg:px-12 lg:py-24">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs uppercase tracking-[0.25em] text-[#a87945]">
              Explore the gallery
            </p>

            <h2 className="mt-3 text-3xl font-light sm:text-4xl">
              Find your inspiration.
            </h2>
          </div>

          <p className="text-sm text-neutral-500">
            {loading ? "Loading photographs..." : `${filteredPhotos.length} photographs`}
          </p>
        </div>

        {/* Category filters */}
        <div className="mt-9 flex gap-3 overflow-x-auto pb-3 sm:flex-wrap">
          {categories.map((category) => (
            <button
              key={category}
              type="button"
              onClick={() => setActiveCategory(category)}
              aria-pressed={activeCategory === category}
              className={`shrink-0 rounded-full border px-5 py-3 text-xs transition duration-300 ${
                activeCategory === category
                  ? "border-[#191919] bg-[#191919] text-white"
                  : "border-black/15 text-neutral-600 hover:border-[#a87945] hover:text-[#a87945]"
              }`}
            >
              {category}
            </button>
          ))}
        </div>

        {/* Selected inspiration */}
        {selectedInspiration && (
          <div className="mt-7 flex flex-col gap-4 border border-[#a87945]/30 bg-[#eee9e0] p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-[#a87945]">
                Inspiration selected
              </p>

              <p className="mt-2 text-sm font-medium">
                {selectedInspiration.title}
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() =>
                  router.push(
                    `/book?inspiration=${selectedInspiration.id}`
                  )
                }
                className="bg-[#191919] px-5 py-3 text-xs uppercase tracking-widest text-white transition hover:bg-[#a87945]"
              >
                Plan a session
              </button>

              <button
                type="button"
                onClick={() => setSelectedInspiration(null)}
                className="border border-black/15 px-4 py-3 text-xs"
              >
                Clear
              </button>
            </div>
          </div>
        )}

        {/* Gallery messages */}
        {loading && (
          <p className="mt-10 text-sm text-neutral-500">
            Loading photographs...
          </p>
        )}

        {!loading && galleryError && (
          <div className="mt-10 border border-red-200 bg-red-50 p-5 text-sm text-red-700">
            {galleryError}
          </div>
        )}

        {!loading && !galleryError && photos.length === 0 && (
          <p className="mt-10 text-sm text-neutral-500">
            No published photographs yet. Please check back soon.
          </p>
        )}

        {!loading && !galleryError && photos.length > 0 && filteredPhotos.length === 0 && (
          <p className="mt-10 text-sm text-neutral-500">
            No photographs in this category yet.
          </p>
        )}

        {/* Photo grid */}
        {!loading && !galleryError && filteredPhotos.length > 0 && (
          <div className="mt-10 grid grid-cols-2 gap-x-4 gap-y-9 sm:gap-x-6 lg:grid-cols-3 lg:gap-x-8">
            {filteredPhotos.map((photo) => (
              <article key={photo.id} className="group min-w-0">
                <button
                  type="button"
                  onClick={() => setSelectedPhoto(photo)}
                  aria-label={`View ${photo.title}`}
                  className="relative block aspect-[4/5] w-full overflow-hidden bg-neutral-200 text-left"
                >
                  <Image
                    src={photo.image}
                    alt={photo.alt_text || photo.title}
                    fill
                    sizes="(max-width: 640px) 50vw, (max-width: 1024px) 50vw, 33vw"
                    className="object-cover transition duration-500 group-hover:scale-105"
                  />

                  <span className="absolute inset-0 flex items-end bg-gradient-to-t from-black/65 via-transparent to-transparent p-3 sm:p-5">
                    <span className="text-xs text-white sm:text-sm">
                      View photograph ↗
                    </span>
                  </span>
                </button>

                <p className="mt-4 text-[10px] uppercase tracking-[0.18em] text-[#a87945] sm:text-xs">
                  {photo.category}
                </p>

                <h3 className="mt-2 text-sm font-medium sm:text-lg">
                  {photo.title}
                </h3>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Photo preview */}
      {selectedPhoto && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 sm:p-8"
          onClick={() => setSelectedPhoto(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label={selectedPhoto.title}
            className="relative flex max-h-[90vh] w-full max-w-5xl flex-col overflow-y-auto bg-[#f8f6f2] sm:flex-row"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="relative min-h-[280px] bg-neutral-200 sm:flex-1">
              <Image
                src={selectedPhoto.image}
                alt={selectedPhoto.alt_text || selectedPhoto.title}
                fill
                sizes="(max-width: 640px) 100vw, 70vw"
                className="max-h-[75vh] object-contain sm:max-h-[90vh]"
              />
            </div>

            <div className="flex flex-col justify-center p-6 sm:w-[300px] sm:shrink-0 sm:p-8">
              <p className="text-xs uppercase tracking-[0.2em] text-[#a87945]">
                {selectedPhoto.category}
              </p>

              <h2 className="mt-3 text-2xl font-light">
                {selectedPhoto.title}
              </h2>

              <p className="mt-4 text-sm leading-7 text-neutral-600">
                Use this photograph as inspiration for your own
                photography session.
              </p>

              <button
                type="button"
                onClick={() => {
                  setSelectedInspiration(selectedPhoto);
                  setSelectedPhoto(null);
                }}
                className="mt-7 bg-[#191919] px-5 py-4 text-xs font-semibold uppercase tracking-widest text-white transition hover:bg-[#a87945]"
              >
                Use as inspiration
              </button>

              <button
                type="button"
                onClick={() => setSelectedPhoto(null)}
                className="mt-3 border border-black/15 px-5 py-4 text-xs uppercase tracking-widest"
              >
                Back to gallery
              </button>
            </div>

            <button
              type="button"
              aria-label="Close photo preview"
              onClick={() => setSelectedPhoto(null)}
              className="absolute right-3 top-3 flex h-10 w-10 items-center justify-center rounded-full bg-[#f8f6f2] text-xl shadow-lg"
            >
              ×
            </button>
          </div>
        </div>
      )}

      {/* Closing call to action */}
      <section className="bg-[#eee9e0] px-5 py-16 sm:px-8 sm:py-20 lg:px-12">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-6 sm:flex-row sm:items-center">
          <div>
            <p className="text-xs uppercase tracking-[0.25em] text-[#a87945]">
              Your story starts here
            </p>

            <h2 className="mt-3 text-3xl font-light sm:text-4xl">
              Ready to create your own?
            </h2>
          </div>

          <a
            href="/book"
            className="inline-flex items-center justify-center gap-4 bg-[#191919] px-7 py-4 text-xs font-semibold uppercase tracking-widest text-white transition hover:bg-[#a87945]"
          >
            Request a session ↗
          </a>
        </div>
      </section>

      <footer className="bg-[#201d19] px-5 py-7 text-white sm:px-8 lg:px-12">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 text-xs text-white/50 sm:flex-row sm:justify-between">
          <p>© {new Date().getFullYear()} PenPixel Studio.</p>

          <Link href="/" className="transition hover:text-[#e3bc8d]">
            Return to home
          </Link>
        </div>
      </footer>
    </main>
  );
}
