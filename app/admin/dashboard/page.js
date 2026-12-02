"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

const navigation = [
  { name: "Overview", icon: "◫", active: true },
  { name: "Gallery", icon: "▧", active: false },
  { name: "Bookings", icon: "▦", active: false },
  { name: "Services", icon: "✳", active: false },
  { name: "Messages", icon: "✉", active: false },
  { name: "Payments", icon: "₦", active: false },
  { name: "My Calendar", icon: "▦", active: false },
  { name: "Promotions", icon: "✦", active: false },
];

const modules = [
  {
    name: "Gallery",
    subtitle: "Your visual portfolio",
    description: "Upload photographs, organise collections and control what visitors see.",
    icon: "▧",
    color: "bg-violet-100 text-violet-700",
    accent: "from-violet-500 to-purple-600",
    href: "/admin/gallery",
  },
  {
    name: "Bookings",
    subtitle: "Session management",
    description: "Review client requests, discuss availability and confirm sessions.",
    icon: "▦",
    color: "bg-orange-100 text-orange-700",
    accent: "from-orange-400 to-rose-500",
    href: "/admin/bookings",
  },
  {
    name: "Services",
    subtitle: "What you offer",
    description: "Manage your photography services and their website descriptions.",
    icon: "✳",
    color: "bg-teal-100 text-teal-700",
    accent: "from-teal-400 to-emerald-500",
    href: "/admin/services",
  },
  {
    name: "Messages",
    subtitle: "Client conversations",
    description: "Keep track of enquiries and conversations with potential clients.",
    icon: "✉",
    color: "bg-sky-100 text-sky-700",
    accent: "from-sky-400 to-blue-600",
    href: "/admin/messages",
  },
  {
    name: "Payments",
    subtitle: "Payment tracking",
    description: "Review payment records and manually verify bank transfers.",
    icon: "₦",
    color: "bg-amber-100 text-amber-700",
    accent: "from-amber-400 to-orange-500",
    href: "/admin/payments",
  },
    {
    name: "My Calendar",
    subtitle: "Studio schedule",
    description:
      "Plan photography sessions, manage appointments and keep track of your upcoming studio activities.",
    icon: "▦",
    color: "bg-rose-100 text-rose-700",
    accent: "from-rose-400 to-pink-600",
    href: "/admin/calendar",
  },

  {
  name: "Promotions",
  subtitle: "Advert management",
  description: "Create, publish and manage promotional adverts displayed on your homepage.",
  icon: "✦",
  color: "bg-pink-100 text-pink-700",
  accent: "from-pink-400 to-rose-600",
  href: "/admin/promotions",
},

];


export default function AdminDashboardPage() {
  const router = useRouter();
  const [admin, setAdmin] = useState(null);
  const [checking, setChecking] = useState(true);
  const [menuOpen, setMenuOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

            useEffect(() => {
            const token = sessionStorage.getItem("penpixel_admin_token");
            const savedAdmin = sessionStorage.getItem("penpixel_admin_user");

            if (!token || !savedAdmin) {
              router.replace("/admin/login");
              return;
            }

            try {
              const parsedAdmin = JSON.parse(savedAdmin);

            queueMicrotask(() => {
              setAdmin(parsedAdmin);
              setChecking(false);
            });
          } catch {
            sessionStorage.removeItem("penpixel_admin_token");
            sessionStorage.removeItem("penpixel_admin_user");
            router.replace("/admin/login");
          }
        }, [router]);

  async function handleLogout() {
    if (loggingOut) return;
    setLoggingOut(true);

    const token = sessionStorage.getItem("penpixel_admin_token");

    try {
      if (token) {
        await fetch(`${process.env.NEXT_PUBLIC_API_URL}/admin/logout`, {
          method: "POST",
          headers: {
            Accept: "application/json",
            Authorization: `Bearer ${token}`,
          },
        });
      }
    } catch {
      // Clear the local session even if the backend is unreachable.
    } finally {
      sessionStorage.removeItem("penpixel_admin_token");
      sessionStorage.removeItem("penpixel_admin_user");
      router.replace("/admin/login");
    }
  }

  function openSection(href) {
    router.push(href);
  }

  if (checking || !admin) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#f6f5fb]">
        <div className="text-center">
          <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-4 border-violet-200 border-t-violet-600" />
          <p className="text-sm text-slate-500">Preparing your studio...</p>
        </div>
      </main>
    );
  }

  const firstName = admin.name?.trim().split(/\s+/)[0] || "Admin";
  const initial = firstName.charAt(0).toUpperCase();

  return (
    <main className="min-h-screen bg-[#f6f5fb] text-slate-800">
      <div className="flex min-h-screen">
        {menuOpen && (
          <button
            aria-label="Close navigation"
            onClick={() => setMenuOpen(false)}
            className="fixed inset-0 z-30 bg-slate-950/50 lg:hidden"
          />
        )}

        <aside
          className={`fixed inset-y-0 left-0 z-40 flex w-[260px] flex-col bg-[#17213b] text-white transition-transform duration-300 lg:static lg:translate-x-0 ${
            menuOpen ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          <div className="flex items-center gap-3 border-b border-white/10 px-6 py-6">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-400 via-purple-500 to-pink-500 text-xl font-bold shadow-lg shadow-violet-950/40">
              P
            </div>
            <div>
              <p className="font-semibold tracking-wide">PenPixel</p>
              <p className="mt-0.5 text-xs text-slate-400">STUDIO CONTROL</p>
            </div>
          </div>

          <div className="px-4 pt-7">
            <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[0.22em] text-slate-500">
              Workspace
            </p>

            <nav className="space-y-1.5">
              {navigation.map((item) => (
                <button
                  key={item.name}
                  onClick={() => {
                    setMenuOpen(false);
                    if (item.name !== "Overview") {
                         const dashboardModule = modules.find(
                          (entry) => entry.name === item.name
                        );

                        if (dashboardModule) openSection(dashboardModule.href);
                      }
                  }}
                  className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-3 text-left text-sm transition ${
                    item.active
                      ? "bg-gradient-to-r from-violet-600 to-purple-600 font-semibold text-white shadow-lg shadow-violet-950/30"
                      : "text-slate-300 hover:bg-white/5 hover:text-white"
                  }`}
                >
                  <span className="flex h-7 w-7 items-center justify-center text-lg">
                    {item.icon}
                  </span>
                  {item.name}
                  {item.active && (
                    <span className="ml-auto h-1.5 w-1.5 rounded-full bg-white" />
                  )}
                </button>
              ))}
            </nav>
          </div>

          <div className="mt-auto p-4">
            <div className="overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br from-white/10 to-white/[0.03] p-4">
              <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-xl bg-amber-300/15 text-lg text-amber-300">
                ✦
              </div>
              <p className="text-sm font-semibold">Your creative space</p>
              <p className="mt-1.5 text-xs leading-5 text-slate-400">
                A home for every story you capture.
              </p>
              <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-white/10">
                <div className="h-full w-2/3 rounded-full bg-gradient-to-r from-violet-400 to-pink-400" />
              </div>
              <p className="mt-2 text-[10px] text-slate-500">
                Built for PenPixel Studio
              </p>
            </div>

            <button
              onClick={handleLogout}
              disabled={loggingOut}
              className="mt-4 flex w-full items-center gap-3 rounded-xl px-3.5 py-3 text-sm text-slate-300 transition hover:bg-white/5 hover:text-white disabled:opacity-60"
            >
              <span className="text-lg">↪</span>
              {loggingOut ? "Signing out..." : "Sign out"}
            </button>
          </div>
        </aside>

        <div className="min-w-0 flex-1">
          <header className="sticky top-0 z-20 flex h-[76px] items-center justify-between border-b border-slate-200/80 bg-white/90 px-4 backdrop-blur-xl sm:px-7 lg:px-10">
            <div className="flex items-center gap-3">
              <button
                onClick={() => setMenuOpen(true)}
                aria-label="Open navigation"
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-xl lg:hidden"
              >
                ☰
              </button>
              <div>
                <p className="text-xs text-slate-400">Workspace / Overview</p>
                <p className="mt-0.5 text-sm font-semibold text-slate-700">
                  Studio dashboard
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="hidden text-right sm:block">
                <p className="text-sm font-semibold">{admin.name}</p>
                <p className="mt-0.5 text-xs text-slate-400">Studio administrator</p>
              </div>
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-orange-300 to-pink-400 font-bold text-white ring-4 ring-orange-50">
                {initial}
              </div>
            </div>
          </header>

          <div className="mx-auto max-w-[1500px] space-y-8 p-4 sm:p-7 lg:p-10">
            <section className="relative isolate overflow-hidden rounded-[28px] bg-gradient-to-br from-[#34206f] via-[#5636a9] to-[#8c4be7] px-6 py-8 text-white shadow-xl shadow-violet-200/70 sm:px-9 sm:py-10 lg:px-12">
              <div className="pointer-events-none absolute -right-12 -top-24 -z-10 h-72 w-72 rounded-full bg-pink-400/25 blur-3xl" />
              <div className="pointer-events-none absolute bottom-[-100px] right-[28%] -z-10 h-60 w-60 rounded-full bg-sky-300/20 blur-3xl" />

              <div className="grid items-center gap-8 md:grid-cols-[1fr_auto]">
                <div className="max-w-2xl">
                  <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-medium text-violet-100 backdrop-blur">
                    <span className="h-2 w-2 rounded-full bg-emerald-300" />
                    YOUR CREATIVE WORKSPACE
                  </div>

                  <h1 className="mt-5 text-3xl font-bold leading-tight tracking-tight sm:text-4xl lg:text-5xl">
                    Every great story
                    <br className="hidden sm:block" /> starts behind the lens.
                  </h1>

                  <p className="mt-4 max-w-lg text-sm leading-7 text-violet-100 sm:text-base">
                    Welcome back, {firstName}. Your studio, your stories, and
                    everything you need to manage them—all in one place.
                  </p>

                  <button
                    onClick={() => openSection("/admin/gallery")}
                    className="mt-7 inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-violet-800 shadow-lg transition hover:-translate-y-0.5 hover:bg-violet-50"
                  >
                    <span className="text-lg">＋</span>
                    Manage your gallery
                    <span aria-hidden="true">→</span>
                  </button>
                </div>

                <div className="hidden md:block">
                  <div className="relative flex h-44 w-44 items-center justify-center rounded-[36px] border border-white/20 bg-white/10 shadow-2xl backdrop-blur-sm lg:h-52 lg:w-52">
                    <div className="absolute inset-4 rounded-[28px] border border-dashed border-white/30" />
                    <div className="flex h-24 w-24 items-center justify-center rounded-[28px] bg-gradient-to-br from-amber-300 via-orange-300 to-pink-400 text-5xl shadow-xl lg:h-28 lg:w-28">
                      📸
                    </div>
                    <span className="absolute -right-2 top-5 flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-300 text-xl text-emerald-950 shadow-lg">
                      ✦
                    </span>
                    <span className="absolute -bottom-3 -left-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-sky-300 text-xl text-sky-950 shadow-lg">
                      ◈
                    </span>
                  </div>
                </div>
              </div>
            </section>

            <section>
              <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.18em] text-violet-600">
                    YOUR WORKSPACE
                  </p>
                  <h2 className="mt-1.5 text-2xl font-bold tracking-tight text-slate-800">
                    Studio management
                  </h2>
                  <p className="mt-1.5 text-sm text-slate-500">
                    Choose an area to manage your studio.
                  </p>
                </div>
                <span className="rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-500">
                  7 management areas
                </span>
              </div>

              <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {modules.map((module) => (
                  <button
                    key={module.name}
                    onClick={() => openSection(module.href)}
                    className="group relative overflow-hidden rounded-[24px] border border-slate-200/80 bg-white p-6 text-left shadow-sm transition duration-300 hover:-translate-y-1 hover:border-violet-200 hover:shadow-xl hover:shadow-violet-100/70"
                  >
                    <div
                      className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${module.accent} opacity-80 transition group-hover:h-1.5`}
                    />

                    <div className="flex items-start justify-between gap-4">
                      <div
                        className={`flex h-14 w-14 items-center justify-center rounded-2xl text-2xl ${module.color}`}
                      >
                        {module.icon}
                      </div>
                      <span className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-50 text-lg text-slate-400 transition group-hover:bg-violet-100 group-hover:text-violet-700">
                        ↗
                      </span>
                    </div>

                    <p className="mt-5 text-xs font-semibold uppercase tracking-wide text-slate-400">
                      {module.subtitle}
                    </p>
                    <h3 className="mt-1 text-xl font-bold text-slate-800">
                      {module.name}
                    </h3>
                    <p className="mt-3 min-h-[66px] text-sm leading-6 text-slate-500">
                      {module.description}
                    </p>

                    <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
                      <span className="text-sm font-semibold text-slate-700">
                        Open section
                      </span>
                      <span className="text-lg text-violet-600 transition group-hover:translate-x-1">
                        →
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            </section>

            <section className="grid gap-5 lg:grid-cols-[1.5fr_1fr]">
              <div className="rounded-[24px] border border-slate-200/80 bg-white p-6 shadow-sm sm:p-7">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-[0.18em] text-teal-600">
                      GET STARTED
                    </p>
                    <h2 className="mt-2 text-xl font-bold">
                      Bring your studio online
                    </h2>
                    <p className="mt-2 text-sm leading-6 text-slate-500">
                      Start by preparing the photographs clients will discover
                      on your website.
                    </p>
                  </div>
                  <div className="hidden h-12 w-12 items-center justify-center rounded-2xl bg-teal-50 text-2xl text-teal-700 sm:flex">
                    ✦
                  </div>
                </div>

                <div className="mt-6 space-y-4">
                  {[
                    {
                      number: "01",
                      title: "Add your best photographs",
                      detail: "Build a beautiful portfolio.",
                      color: "bg-violet-100 text-violet-700",
                    },
                    {
                      number: "02",
                      title: "Organise your collections",
                      detail: "Give every photograph a category.",
                      color: "bg-orange-100 text-orange-700",
                    },
                    {
                      number: "03",
                      title: "Publish to your website",
                      detail: "Let visitors discover your work.",
                      color: "bg-teal-100 text-teal-700",
                    },
                  ].map((step) => (
                    <div
                      key={step.number}
                      className="flex items-center gap-4 rounded-2xl bg-slate-50/80 p-4"
                    >
                      <div
                        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-sm font-bold ${step.color}`}
                      >
                        {step.number}
                      </div>
                      <div>
                        <p className="text-sm font-semibold">{step.title}</p>
                        <p className="mt-1 text-xs text-slate-500">
                          {step.detail}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>

                <button
                  onClick={() => openSection("/admin/gallery")}
                  className="mt-5 w-full rounded-xl bg-[#17213b] px-4 py-3 text-sm font-semibold text-white transition hover:bg-violet-800"
                >
                  Get started with gallery →
                </button>
              </div>

              <div className="relative overflow-hidden rounded-[24px] bg-gradient-to-br from-[#e0f8f2] via-[#dcf4f5] to-[#e5e7ff] p-6 sm:p-7">
                <div className="absolute -right-10 -top-10 h-36 w-36 rounded-full bg-teal-300/30 blur-2xl" />
                <div className="relative">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/80 text-2xl shadow-sm">
                    💡
                  </div>
                  <h2 className="mt-5 text-xl font-bold text-slate-800">
                    Made for your creativity
                  </h2>
                  <p className="mt-3 text-sm leading-7 text-slate-600">
                    Spend less time managing the website and more time
                    capturing the moments that matter.
                  </p>

                  <div className="mt-7 space-y-3">
                    {[
                      "One place for your gallery",
                      "Clear booking management",
                      "Better client communication",
                    ].map((item) => (
                      <div key={item} className="flex items-center gap-3">
                        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white text-xs font-bold text-teal-700 shadow-sm">
                          ✓
                        </span>
                        <span className="text-sm font-medium text-slate-700">
                          {item}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="mt-8 border-t border-slate-800/10 pt-5">
                    <p className="text-xs font-medium tracking-wide text-slate-500">
                      PENPIXEL STUDIO
                    </p>
                    <p className="mt-1 text-sm font-semibold text-slate-700">
                      Every frame tells a story.
                    </p>
                  </div>
                </div>
              </div>
            </section>

            <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 py-5 text-xs text-slate-400">
              <p>© PenPixel Studio · Admin workspace</p>
              <p>Created for the art of capturing moments.</p>
            </footer>
          </div>
        </div>
      </div>
    </main>
  );
}
