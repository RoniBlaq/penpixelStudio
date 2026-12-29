import Image from "next/image";
import Link from "next/link";

// ABOUT PAGE SEO METADATA
export const metadata = {
  title: "About PenPixel Studio | Our Photography Story",

  description:
    "Discover the story behind PenPixel Studio, our passion for preserving meaningful moments, and our approach to wedding, portrait, event and commercial photography in Abeokuta, Lagos and across Nigeria.",

  alternates: {
    canonical: "/about",
  },

  openGraph: {
    title: "About PenPixel Studio | Our Photography Story",

    description:
      "Learn about PenPixel Studio and our passion for capturing weddings, portraits, events and meaningful moments across Nigeria.",

    url: "/about",
    siteName: "PenPixel Studio",
    type: "website",

    images: [
      {
        url: "/images/pixel34.JPG",
        alt: "Professional photography by PenPixel Studio",
      },
    ],
  },
};

const values = [
  {
    number: "01",
    title: "Memories worth keeping",
    description:
      "Some moments pass before we realise how special they are. Photography gives us a way to return to those moments, remember the people who shared them with us, and appreciate the stories they hold.",
  },
  {
    number: "02",
    title: "Every story matters",
    description:
      "A wedding, a birthday, a graduation, a portrait, or a moment with loved ones can each tell a different story. Every person and occasion deserves to be seen with care and attention.",
  },
  {
    number: "03",
    title: "Images that mean something",
    description:
      "A photograph can hold a feeling that is difficult to explain in words. Our aim is to create images that are meaningful today and continue to matter as time goes by.",
  },
];

const photographyTypes = [
  "Weddings & celebrations",
  "Portraits & personal milestones",
  "Birthdays & special events",
  "Maternity & family moments",
  "Graduations & achievements",
  "Commercial & brand photography",
];

export default function AboutPage() {
  return (
    <main className="min-h-screen bg-[#f8f6f2] text-[#191919]">
      {/* Simple Back to Home Navigation */}
      <header className="border-b border-[#191919]/10 bg-[#f8f6f2]">
        <div className="mx-auto max-w-7xl px-5 py-5 sm:px-8 lg:px-16">
          <Link
            href="/"
            className="inline-flex items-center gap-3 text-sm font-medium text-[#191919] transition hover:text-[#a87945]"
          >
            <span aria-hidden="true" className="text-xl">
              ←
            </span>
            <span>Back to Home</span>
          </Link>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden px-5 pb-16 pt-16 sm:px-8 sm:pb-20 sm:pt-24 lg:px-16 lg:pb-28 lg:pt-32">
        <div className="mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-2 lg:gap-16">
          <div>
            <p className="mb-5 text-xs font-semibold uppercase tracking-[0.3em] text-[#a87945]">
              The story behind PenPixel Studio
            </p>

            <h1 className="max-w-2xl text-4xl font-semibold leading-[1.12] tracking-tight sm:text-5xl lg:text-7xl">
              Some moments deserve to{" "}
              <span className="font-serif italic text-[#a87945]">
                live forever.
              </span>
            </h1>

            <p className="mt-7 max-w-xl text-base leading-8 text-[#625e58] sm:text-lg">
              Life moves forward. People grow, seasons change, and the moments
              we treasure slowly become memories. Photography gives us
              something beautiful to hold on to — a way to revisit the people,
              feelings, and experiences that have shaped our lives.
            </p>

            <p className="mt-4 max-w-xl text-base leading-8 text-[#625e58]">
              At PenPixel Studio, photography is more than creating an image.
              It is about preserving a part of your story.
            </p>

            <div className="mt-9 flex flex-wrap gap-4">
              <Link
                href="/portfolio"
                className="inline-flex items-center justify-center bg-[#191919] px-7 py-4 text-sm font-medium text-white transition hover:bg-[#a87945]"
              >
                Explore our portfolio
              </Link>

              <Link
                href="/book"
                className="inline-flex items-center justify-center border border-[#191919]/25 px-7 py-4 text-sm font-medium transition hover:border-[#a87945] hover:text-[#a87945]"
              >
                Book a session
              </Link>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-xl">
            <div className="absolute -bottom-4 -left-4 h-2/3 w-2/3 border border-[#a87945]/50 sm:-bottom-6 sm:-left-6" />

            <Image
              src="https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=1200&q=85"
              alt="Camera representing professional photography and the art of capturing moments"
              width={1200}
              height={1500}
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="relative h-[380px] w-full object-cover sm:h-[520px]"
              priority
            />

            <p className="absolute -bottom-7 right-0 max-w-[250px] bg-[#e9dfd1] px-5 py-4 text-sm italic leading-6 text-[#51483f] sm:-right-5">
              &ldquo;A moment may pass, but its memory can stay with us.&rdquo;
            </p>
          </div>
        </div>
      </section>

      {/* Why photography matters */}
      <section className="bg-white px-5 py-20 sm:px-8 sm:py-24 lg:px-16 lg:py-28">
        <div className="mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-2 lg:gap-20">
          <div className="order-2 lg:order-1">
            <Image
              src="https://images.unsplash.com/photo-1511895426328-dc8714191300?auto=format&fit=crop&w=1200&q=85"
              alt="Family sharing a meaningful moment together"
              width={1200}
              height={900}
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="h-[320px] w-full object-cover sm:h-[450px]"
            />
          </div>

          <div className="order-1 lg:order-2">
            <p className="mb-4 text-xs font-semibold uppercase tracking-[0.25em] text-[#a87945]">
              Why photography matters
            </p>

            <h2 className="text-3xl font-semibold leading-tight sm:text-4xl lg:text-5xl">
              Because life does not stand still.
            </h2>

            <div className="mt-7 space-y-5 text-base leading-8 text-[#625e58]">
              <p>
                Think about a photograph of someone you love. It might remind
                you of their smile, a special day you shared, or a season of
                life you wish you could experience once more. Sometimes, one
                picture can bring back feelings that words alone cannot fully
                express.
              </p>

              <p>
                Children grow. Families change. Friends take different paths.
                Milestones come and go, often faster than we expect. The
                photographs we keep can help us remember not only what
                happened, but also who we were and who stood beside us.
              </p>

              <p>
                That is one of the beautiful things about photography: it
                allows a fleeting moment to become part of a lasting personal
                history. Years later, an image can become a treasured reminder
                for us, our families, and the generations that follow.
              </p>

              <p className="font-medium text-[#191919]">
                This is why capturing a moment matters. You are not simply
                taking a picture; you are keeping a piece of your story.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* More than a picture */}
      <section className="px-5 py-20 sm:px-8 sm:py-24 lg:px-16 lg:py-28">
        <div className="mx-auto max-w-7xl">
          <div className="mx-auto max-w-3xl text-center">
            <p className="mb-4 text-xs font-semibold uppercase tracking-[0.25em] text-[#a87945]">
              More than a photograph
            </p>

            <h2 className="text-3xl font-semibold leading-tight sm:text-4xl lg:text-5xl">
              Every picture has a story to tell.
            </h2>

            <p className="mt-6 text-base leading-8 text-[#625e58] sm:text-lg">
              Behind every photograph is a person, an occasion, a feeling, or
              a memory waiting to be preserved. The value of an image often
              grows with time, becoming a reminder of moments we never want
              to forget.
            </p>
          </div>

          <div className="mt-14 grid gap-6 md:grid-cols-3">
            {values.map((value) => (
              <article
                key={value.number}
                className="border border-[#191919]/10 bg-white p-7 sm:p-9"
              >
                <p className="font-serif text-3xl italic text-[#a87945]">
                  {value.number}
                </p>

                <h3 className="mt-6 text-xl font-semibold">
                  {value.title}
                </h3>

                <p className="mt-4 text-sm leading-7 text-[#625e58] sm:text-base">
                  {value.description}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Founder story */}
      <section className="bg-[#211f1c] px-5 py-20 text-white sm:px-8 sm:py-24 lg:px-16 lg:py-28">
        <div className="mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-2 lg:gap-20">
          <div>
            <p className="mb-4 text-xs font-semibold uppercase tracking-[0.25em] text-[#e3bc8d]">
              The person behind the studio
            </p>

            <h2 className="text-3xl font-semibold leading-tight sm:text-4xl lg:text-5xl">
              A passion for photography. A commitment to preserving stories.
            </h2>

            <div className="mt-7 space-y-5 text-base leading-8 text-white/70">
              <p>
                PenPixel Studio began with a passion for photography — a
                passion rooted in the ability to capture moments and turn
                them into images people can return to long after the moment
                has passed.
              </p>

              <p>
                Founded by Sodiya Kareem Olamilekan., PenPixel Studio is led by an
                experienced photography professional with an all-round
                approach to photography. The studio serves different
                photographic needs, recognising that every occasion brings
                its own people, atmosphere, and story.
              </p>

              <p>
                Whether it is a personal portrait, a celebration, a family
                milestone, or an image created for a business, the purpose
                remains meaningful: to capture images that help tell the
                story of the people and moments in front of the camera.
              </p>

              <p>
                Every photograph begins with a moment that cannot be
                repeated in exactly the same way. PenPixel Studio exists to
                help you preserve those moments and give them a place in
                your story.
              </p>
            </div>

            <div className="mt-9 border-l-2 border-[#a87945] pl-5">
              <p className="font-serif text-2xl italic text-[#e3bc8d]">
                Sodiya K.O.
              </p>

              <p className="mt-2 text-xs uppercase tracking-[0.2em] text-white/50">
                Founder, PenPixel Studio
              </p>
            </div>
          </div>

          <div>
            <Image
              src="/images/brandowner.jpeg"
              alt="Sodiya K.O., founder of PenPixel Studio"
              width={1200}
              height={1000}
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="h-[350px] w-full object-cover sm:h-[500px]"
            />

            <p className="mt-4 text-sm leading-6 text-white/50">
              Photography is an opportunity to preserve the moments that
              make each story unique.
            </p>
          </div>
        </div>
      </section>

      {/* Photography approach */}
      <section className="bg-[#e9dfd1] px-5 py-20 sm:px-8 sm:py-24 lg:px-16 lg:py-28">
        <div className="mx-auto max-w-7xl">
          <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
            <div>
              <p className="mb-4 text-xs font-semibold uppercase tracking-[0.25em] text-[#a87945]">
                Our approach
              </p>

              <h2 className="text-3xl font-semibold leading-tight sm:text-4xl lg:text-5xl">
                Your moments. Your story. Your memories.
              </h2>

              <p className="mt-6 text-base leading-8 text-[#625e58]">
                Every photography session begins with something worth
                remembering. Understanding the occasion and what matters to
                you helps give direction to the experience and the images
                created.
              </p>

              <p className="mt-5 text-base leading-8 text-[#625e58]">
                From personal milestones to professional projects, PenPixel
                Studio welcomes different stories and photographic needs.
                The goal is to create images you can look back on and
                appreciate for what they represent.
              </p>

              {/* Location and service area */}
              <p className="mt-5 text-base leading-8 text-[#625e58]">
                Based in Lagos & Abeokuta, PenPixel Studio also serves clients in
                other parts of Nigeria, bringing professional
                photography services to individuals, families, businesses,
                and organisations wherever their stories need to be captured.
              </p>
            </div>

            <div className="border-t border-[#191919]/15 pt-8 lg:pt-2">
              <h3 className="text-xl font-semibold sm:text-2xl">
                Photography for every chapter
              </h3>

              <p className="mt-3 text-sm leading-7 text-[#625e58] sm:text-base">
                Life offers many reasons to take a photograph. Here are some
                of the moments and needs PenPixel Studio can help you capture.
              </p>

              <div className="mt-7 grid gap-x-8 sm:grid-cols-2">
                {photographyTypes.map((type, index) => (
                  <div
                    key={type}
                    className="flex items-start gap-4 border-b border-[#191919]/15 py-5"
                  >
                    <span className="pt-1 text-xs font-semibold text-[#a87945]">
                      0{index + 1}
                    </span>

                    <p className="text-sm font-medium leading-6 sm:text-base">
                      {type}
                    </p>
                  </div>
                ))}
              </div>

              <Link
                href="/services"
                className="mt-8 inline-flex items-center gap-3 text-sm font-semibold transition hover:text-[#a87945]"
              >
                Discover our services
                <span aria-hidden="true">→</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Closing invitation */}
      <section className="px-5 py-20 text-center sm:px-8 sm:py-24 lg:py-28">
        <p className="mb-4 text-xs font-semibold uppercase tracking-[0.25em] text-[#a87945]">
          Let us preserve what matters
        </p>

        <h2 className="mx-auto max-w-3xl text-3xl font-semibold leading-tight sm:text-4xl lg:text-6xl">
          One day, today will be a memory.
        </h2>

        <p className="mx-auto mt-6 max-w-2xl text-base leading-8 text-[#625e58] sm:text-lg">
          The little moments, the important milestones, the people you love,
          and the occasions you worked hard to celebrate all deserve to be
          remembered. Let PenPixel Studio help you preserve the moments that
          make your story yours.
        </p>

        <div className="mt-9 flex flex-wrap justify-center gap-4">
          <Link
            href="/book"
            className="inline-flex items-center justify-center bg-[#191919] px-7 py-4 text-sm font-medium text-white transition hover:bg-[#a87945]"
          >
            Book your photography session
          </Link>

          <Link
            href="/portfolio"
            className="inline-flex items-center justify-center border border-[#191919]/25 px-7 py-4 text-sm font-medium transition hover:border-[#a87945] hover:text-[#a87945]"
          >
            View our work
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-[#191919]/10 px-5 py-8 sm:px-8 lg:px-16">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 text-sm text-[#625e58] sm:flex-row sm:items-center sm:justify-between">
          <Link
            href="/"
            className="text-lg font-semibold tracking-wide text-[#191919]"
          >
            PenPixel Studio<span className="text-[#a87945]">.</span>
          </Link>

          <p>Photography that preserves your story.</p>

          <p>
            © {new Date().getFullYear()} PenPixel Studio. All rights reserved.
          </p>
        </div>
      </footer>
    </main>
  );
}