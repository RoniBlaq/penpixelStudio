"use client";

import Image from "next/image";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

const categories = [
  "Portraits",
  "Weddings",
  "Events",
  "Commercial",
  "Lifestyle",
  "Other",
];

const emptyForm = {
  title: "",
  category: "Portraits",
  description: "",
  alt_text: "",
  sort_order: "0",
};

async function apiRequest(path, options = {}) {
  const token =
    typeof window !== "undefined"
      ? sessionStorage.getItem("penpixel_admin_token")
      : null;

  const headers = {
    Accept: "application/json",
    ...(options.body instanceof FormData
      ? {}
      : { "Content-Type": "application/json" }),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers,
  });

  const result = await response.json().catch(() => ({}));

  if (response.status === 401 || response.status === 403) {
    throw new Error(
      response.status === 401
        ? "Your session may have expired. Please sign in again."
        : "Your account does not have permission to perform this action."
    );
  }

  if (!response.ok) {
    const validationErrors = result.errors
      ? Object.values(result.errors).flat().join(" ")
      : "";

    throw new Error(
      validationErrors || result.message || "Something went wrong."
    );
  }

  return result;
}

function formatDate(value) {
  if (!value) return "Recently added";

  return new Date(value).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export default function AdminGalleryPage() {
  const router = useRouter();

  const [photos, setPhotos] = useState([]);
  const [admin, setAdmin] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [page, setPage] = useState(1);
  const [lastPage, setLastPage] = useState(1);
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [selectedPhoto, setSelectedPhoto] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState("");
  const [deletingId, setDeletingId] = useState(null);
  const [busyId, setBusyId] = useState(null);

  const loadPhotos = useCallback(async (requestedPage = 1) => {
    setLoading(true);
    setError("");

    try {
      const result = await apiRequest(
        `/admin/gallery?page=${requestedPage}`
      );

      const pagination = result.data;
      setPhotos(pagination.data || []);
      setPage(pagination.current_page || requestedPage);
      setLastPage(pagination.last_page || 1);
    } catch (err) {
      setError(err.message || "Unable to load gallery.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const token = sessionStorage.getItem("penpixel_admin_token");
    const savedAdmin = sessionStorage.getItem("penpixel_admin_user");

    if (!token || !savedAdmin) {
      router.replace("/admin/login");
      return;
    }

    try {
      const parsedAdmin = JSON.parse(savedAdmin);

      const timeoutId = setTimeout(() => {
        setAdmin(parsedAdmin);
        loadPhotos(1);
      }, 0);

      return () => clearTimeout(timeoutId);
    } catch {
      sessionStorage.removeItem("penpixel_admin_token");
      sessionStorage.removeItem("penpixel_admin_user");
      router.replace("/admin/login");
    }
  }, [router, loadPhotos]);

  useEffect(() => {
    if (!image) {
      const timeoutId = setTimeout(() => {
        setPreview("");
      }, 0);

      return () => clearTimeout(timeoutId);
    }

    const objectUrl = URL.createObjectURL(image);

    const timeoutId = setTimeout(() => {
      setPreview(objectUrl);
    }, 0);

    return () => {
      clearTimeout(timeoutId);
      URL.revokeObjectURL(objectUrl);
    };
  }, [image]);

  const filteredPhotos = useMemo(() => {
    const query = search.trim().toLowerCase();

    return photos.filter((photo) => {
      const matchesFilter =
        filter === "All"
          ? true
          : filter === "Published"
            ? Boolean(photo.is_published)
            : filter === "Hidden"
              ? !photo.is_published
              : photo.category === filter;

      const matchesSearch =
        !query ||
        [photo.title, photo.category, photo.description]
          .filter(Boolean)
          .some((value) => value.toLowerCase().includes(query));

      return matchesFilter && matchesSearch;
    });
  }, [photos, filter, search]);

  const publishedCount = photos.filter(
    (photo) => photo.is_published
  ).length;

  const hiddenCount = photos.length - publishedCount;

  function resetForm() {
    setForm(emptyForm);
    setImage(null);
    setEditingId(null);
    setFormOpen(false);
  }

  function openNewForm() {
    setError("");
    setNotice("");
    setForm(emptyForm);
    setImage(null);
    setEditingId(null);
    setFormOpen(true);
  }

  function openEditForm(photo) {
    setError("");
    setNotice("");
    setEditingId(photo.id);
    setForm({
      title: photo.title || "",
      category: photo.category || "Other",
      description: photo.description || "",
      alt_text: photo.alt_text || "",
      sort_order: String(photo.sort_order ?? 0),
    });
    setImage(null);
    setFormOpen(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function handleImageChange(event) {
    const file = event.target.files?.[0];
    if (!file) return;

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
    ];

    if (!allowedTypes.includes(file.type)) {
      setError("Choose a JPG, PNG or WebP image.");
      event.target.value = "";
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setError("Your image must be 10 MB or smaller.");
      event.target.value = "";
      return;
    }

    setError("");
    setImage(file);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setNotice("");

    if (!editingId && !image) {
      setError("Please choose a photograph to upload.");
      return;
    }

    setSaving(true);

    try {
      let result;

      if (image) {
        const body = new FormData();

        body.append("image", image);
        body.append("title", form.title.trim());
        body.append("category", form.category);
        body.append("description", form.description);
        body.append("alt_text", form.alt_text);
        body.append("sort_order", form.sort_order || "0");

        if (editingId) {
          // Laravel method spoofing allows multipart image updates.
          body.append("_method", "PATCH");

          result = await apiRequest(
            `/admin/gallery/${editingId}`,
            { method: "POST", body }
          );
        } else {
          // New uploads remain hidden until you publish them.
          body.append("is_published", "0");

          result = await apiRequest("/admin/gallery", {
            method: "POST",
            body,
          });
        }
      } else {
        result = await apiRequest(
          `/admin/gallery/${editingId}`,
          {
            method: "PATCH",
            body: JSON.stringify({
              title: form.title.trim(),
              category: form.category,
              description: form.description,
              alt_text: form.alt_text,
              sort_order: Number(form.sort_order || 0),
            }),
          }
        );
      }

      resetForm();
      await loadPhotos(page);
      setNotice(result.message || "Gallery saved successfully.");
    } catch (err) {
      setError(err.message || "Unable to save this photograph.");
    } finally {
      setSaving(false);
    }
  }

  async function togglePublish(photo) {
    setBusyId(photo.id);
    setError("");
    setNotice("");

    try {
      const action = photo.is_published ? "unpublish" : "publish";

      const result = await apiRequest(
        `/admin/gallery/${photo.id}/${action}`,
        { method: "PATCH" }
      );

      await loadPhotos(page);
      setNotice(result.message || "Photo status updated.");
    } catch (err) {
      setError(err.message || "Unable to update photo status.");
    } finally {
      setBusyId(null);
    }
  }

  async function deletePhoto(photo) {
    const confirmed = window.confirm(
      `Delete "${photo.title}" permanently? This cannot be undone.`
    );

    if (!confirmed) return;

    setDeletingId(photo.id);
    setError("");
    setNotice("");

    try {
      const result = await apiRequest(
        `/admin/gallery/${photo.id}`,
        { method: "DELETE" }
      );

      if (selectedPhoto?.id === photo.id) {
        setSelectedPhoto(null);
      }

      const nextPage =
        photos.length === 1 && page > 1 ? page - 1 : page;

      await loadPhotos(nextPage);
      setNotice(result.message || "Photograph deleted.");
    } catch (err) {
      setError(err.message || "Unable to delete this photograph.");
    } finally {
      setDeletingId(null);
    }
  }

  async function handleLogout() {
    const token = sessionStorage.getItem("penpixel_admin_token");

    try {
      await apiRequest("/admin/logout", { method: "POST" });
    } catch {
      // Always clear the browser session when signing out.
    } finally {
      sessionStorage.removeItem("penpixel_admin_token");
      sessionStorage.removeItem("penpixel_admin_user");
      router.replace("/admin/login");
    }
  }

  const firstName = admin?.name?.trim().split(/\s+/)[0] || "Admin";

  return (
    <main className="min-h-screen bg-[#f6f5fb] text-slate-800">
      <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-[1500px] items-center justify-between gap-4 px-4 py-4 sm:px-7 lg:px-10">
          <div className="flex min-w-0 items-center gap-3">
            <button
              onClick={() => router.push("/admin/dashboard")}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#17213b] text-lg text-white"
              aria-label="Back to dashboard"
            >
              ←
            </button>

            <div className="min-w-0">
              <p className="text-xs text-slate-400">
                PenPixel Studio / Workspace
              </p>
              <h1 className="mt-0.5 truncate text-lg font-bold sm:text-xl">
                Gallery management
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden text-sm text-slate-500 sm:block">
              Welcome, {firstName}
            </span>
            <button
              onClick={handleLogout}
              className="rounded-xl border border-slate-200 px-3 py-2 text-sm font-semibold transition hover:bg-slate-50 sm:px-4"
            >
              Sign out
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-[1500px] space-y-7 p-4 sm:p-7 lg:p-10">
        <section className="relative overflow-hidden rounded-[28px] bg-gradient-to-br from-[#30205f] via-[#6540bd] to-[#a84ee9] p-6 text-white shadow-xl shadow-violet-200/60 sm:p-9">
          <div className="pointer-events-none absolute -right-10 -top-16 h-60 w-60 rounded-full bg-pink-300/25 blur-3xl" />

          <div className="relative flex flex-col justify-between gap-6 md:flex-row md:items-center">
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-semibold">
                <span className="h-2 w-2 rounded-full bg-emerald-300" />
                YOUR VISUAL PORTFOLIO
              </span>

              <h2 className="mt-5 text-3xl font-bold tracking-tight sm:text-4xl">
                Every frame tells a story.
              </h2>

              <p className="mt-3 max-w-xl text-sm leading-7 text-violet-100 sm:text-base">
                Upload your finest work, organise your collections and
                choose the photographs the world gets to see.
              </p>
            </div>

            <button
              onClick={openNewForm}
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-white px-5 py-3.5 text-sm font-bold text-violet-800 shadow-lg transition hover:-translate-y-0.5 hover:bg-violet-50"
            >
              <span className="text-xl">＋</span>
              Upload photograph
            </button>
          </div>
        </section>

        {error && (
          <div
            role="alert"
            className="flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800"
          >
            <span className="text-lg">!</span>
            <div className="flex-1">{error}</div>
            <button onClick={() => setError("")} aria-label="Dismiss error">
              ×
            </button>
          </div>
        )}

        {notice && (
          <div
            role="status"
            className="flex items-start gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800"
          >
            <span className="text-lg">✓</span>
            <div className="flex-1">{notice}</div>
            <button onClick={() => setNotice("")} aria-label="Dismiss message">
              ×
            </button>
          </div>
        )}

        <section className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-sm text-slate-500">Photos on this page</span>
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-100 text-xl text-violet-700">
                ▧
              </span>
            </div>
            <p className="mt-4 text-3xl font-bold">{photos.length}</p>
            <p className="mt-1 text-xs text-slate-400">
              Current page, up to 12 photos
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-sm text-slate-500">Published on this page</span>
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-100 text-xl text-emerald-700">
                ✓
              </span>
            </div>
            <p className="mt-4 text-3xl font-bold">{publishedCount}</p>
            <p className="mt-1 text-xs text-slate-400">
              Visible to website visitors
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-sm text-slate-500">Hidden on this page</span>
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-100 text-xl text-orange-700">
                ◉
              </span>
            </div>
            <p className="mt-4 text-3xl font-bold">{hiddenCount}</p>
            <p className="mt-1 text-xs text-slate-400">
              Saved but not publicly visible
            </p>
          </div>
        </section>

        {formOpen && (
          <section
            id="gallery-form"
            className="overflow-hidden rounded-[26px] border border-violet-100 bg-white shadow-lg shadow-violet-100/50"
          >
            <div className="flex items-center justify-between gap-4 border-b border-slate-100 px-5 py-5 sm:px-7">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-violet-600">
                  PHOTO STUDIO
                </p>
                <h2 className="mt-1 text-xl font-bold">
                  {editingId ? "Edit photograph" : "Add a new photograph"}
                </h2>
              </div>

              <button
                onClick={resetForm}
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-xl hover:bg-slate-50"
                aria-label="Close form"
              >
                ×
              </button>
            </div>

            <form onSubmit={handleSubmit} className="grid gap-7 p-5 sm:p-7 lg:grid-cols-[0.85fr_1.15fr]">
              <div>
                <label
                  htmlFor="gallery-image"
                  className="mb-2 block text-sm font-semibold"
                >
                  Photograph {!editingId && <span className="text-rose-500">*</span>}
                </label>

                <label
                  htmlFor="gallery-image"
                  className="flex min-h-[280px] cursor-pointer flex-col items-center justify-center overflow-hidden rounded-2xl border-2 border-dashed border-violet-200 bg-violet-50/60 p-4 text-center transition hover:border-violet-400 hover:bg-violet-50"
                >
                  {preview ? (
                    <Image
                      src={preview}
                      alt="Selected photograph preview"
                      width={800}
                      height={600}
                      unoptimized
                      className="max-h-[350px] w-full rounded-xl object-contain"
                    />
                  ) : (
                    <>
                      <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white text-3xl shadow-sm">
                        📸
                      </span>
                      <p className="mt-4 font-semibold text-slate-700">
                        {editingId ? "Choose a replacement image" : "Choose a photograph"}
                      </p>
                      <p className="mt-2 text-sm text-slate-500">
                        JPG, PNG or WebP
                      </p>
                      <p className="mt-1 text-xs text-slate-400">
                        Maximum file size: 10 MB
                      </p>
                    </>
                  )}
                </label>

                <input
                  id="gallery-image"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleImageChange}
                  className="sr-only"
                />

                {image && (
                  <p className="mt-3 break-all text-xs text-slate-500">
                    Selected: {image.name}
                  </p>
                )}

                {editingId && !image && (
                  <p className="mt-3 text-xs leading-5 text-slate-500">
                    Leave the image unchanged to keep the current photograph.
                  </p>
                )}
              </div>

              <div className="space-y-5">
                <div>
                  <label htmlFor="photo-title" className="mb-2 block text-sm font-semibold">
                    Photo title *
                  </label>
                  <input
                    id="photo-title"
                    required
                    maxLength={255}
                    value={form.title}
                    onChange={(event) =>
                      setForm({ ...form, title: event.target.value })
                    }
                    placeholder="e.g. Golden Hour Portrait"
                    className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-violet-400 focus:ring-4 focus:ring-violet-100"
                  />
                </div>

                <div>
                  <label htmlFor="photo-category" className="mb-2 block text-sm font-semibold">
                    Category *
                  </label>
                  <select
                    id="photo-category"
                    value={form.category}
                    onChange={(event) =>
                      setForm({ ...form, category: event.target.value })
                    }
                    className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-violet-400 focus:ring-4 focus:ring-violet-100"
                  >
                    {categories.map((category) => (
                      <option key={category} value={category}>
                        {category}
                      </option>
                    ))}
                    {!categories.includes(form.category) && (
                      <option value={form.category}>{form.category}</option>
                    )}
                  </select>
                </div>

                <div>
                  <label htmlFor="photo-description" className="mb-2 block text-sm font-semibold">
                    Description
                  </label>
                  <textarea
                    id="photo-description"
                    rows={3}
                    value={form.description}
                    onChange={(event) =>
                      setForm({ ...form, description: event.target.value })
                    }
                    placeholder="A short description of this photograph..."
                    className="w-full resize-y rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-violet-400 focus:ring-4 focus:ring-violet-100"
                  />
                </div>

                <div>
                  <label htmlFor="photo-alt" className="mb-2 block text-sm font-semibold">
                    Image alt text
                  </label>
                  <input
                    id="photo-alt"
                    maxLength={255}
                    value={form.alt_text}
                    onChange={(event) =>
                      setForm({ ...form, alt_text: event.target.value })
                    }
                    placeholder="Describe the image for accessibility"
                    className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-violet-400 focus:ring-4 focus:ring-violet-100"
                  />
                </div>

                <div>
                  <label htmlFor="photo-order" className="mb-2 block text-sm font-semibold">
                    Display order
                  </label>
                  <input
                    id="photo-order"
                    type="number"
                    min="0"
                    value={form.sort_order}
                    onChange={(event) =>
                      setForm({ ...form, sort_order: event.target.value })
                    }
                    className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-violet-400 focus:ring-4 focus:ring-violet-100"
                  />
                  <p className="mt-1.5 text-xs text-slate-400">
                    Lower numbers appear earlier in the gallery.
                  </p>
                </div>

                <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
                  <button
                    type="button"
                    onClick={resetForm}
                    disabled={saving}
                    className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold transition hover:bg-slate-50 disabled:opacity-50"
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    disabled={saving}
                    className="rounded-xl bg-gradient-to-r from-violet-600 to-purple-600 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-violet-200 transition hover:from-violet-700 hover:to-purple-700 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {saving
                      ? "Saving photograph..."
                      : editingId
                        ? "Save changes"
                        : "Upload photograph"}
                  </button>
                </div>
              </div>
            </form>
          </section>
        )}

        <section>
          <div className="mb-5 flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-violet-600">
                YOUR COLLECTION
              </p>
              <h2 className="mt-1.5 text-2xl font-bold tracking-tight">
                All photographs
              </h2>
              <p className="mt-1.5 text-sm text-slate-500">
                Manage the images saved in your studio.
              </p>
            </div>

            <button
              onClick={() => loadPhotos(page)}
              disabled={loading}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold transition hover:bg-slate-50 disabled:opacity-50"
            >
              ↻ Refresh gallery
            </button>
          </div>

          <div className="mb-6 rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
            <div className="flex flex-col gap-4 lg:flex-row">
              <div className="relative flex-1">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
                  ⌕
                </span>
                <input
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search by title, description or category..."
                  className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-4 text-sm outline-none transition focus:border-violet-400 focus:ring-4 focus:ring-violet-100"
                />
              </div>

              <select
                value={filter}
                onChange={(event) => setFilter(event.target.value)}
                aria-label="Filter gallery"
                className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-violet-400"
              >
                <option value="All">All photographs</option>
                <option value="Published">Published</option>
                <option value="Hidden">Hidden</option>
                {categories.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {loading ? (
            <div className="rounded-2xl border border-slate-200 bg-white py-20 text-center">
              <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-violet-100 border-t-violet-600" />
              <p className="mt-4 text-sm text-slate-500">
                Loading your photographs...
              </p>
            </div>
          ) : filteredPhotos.length === 0 ? (
            <div className="rounded-[26px] border border-dashed border-slate-300 bg-white px-5 py-16 text-center sm:py-20">
              <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-violet-50 text-4xl">
                📷
              </div>
              <h3 className="mt-5 text-xl font-bold">
                {photos.length === 0
                  ? "Your gallery is ready for its first photo"
                  : "No photographs match your search"}
              </h3>
              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
                {photos.length === 0
                  ? "Upload a favourite image from your laptop to start building the PenPixel Studio collection."
                  : "Try another search term or change the selected category."}
              </p>
              {photos.length === 0 && (
                <button
                  onClick={openNewForm}
                  className="mt-6 rounded-xl bg-violet-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-violet-700"
                >
                  ＋ Upload your first photo
                </button>
              )}
            </div>
          ) : (
            <>
              <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {filteredPhotos.map((photo) => (
                  <article
                    key={photo.id}
                    className="group overflow-hidden rounded-[24px] border border-slate-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-xl hover:shadow-violet-100/60"
                  >
                    <div className="relative aspect-[4/3] overflow-hidden bg-slate-100">
                      {photo.image_url ? (
                        <Image
                          src={photo.image_url}
                          alt={photo.alt_text || photo.title}
                          fill
                          sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 33vw"
                          className="object-cover transition duration-500 group-hover:scale-105"
                        />
                      ) : (
                        <div className="flex h-full flex-col items-center justify-center gap-2 text-slate-400">
                          <span className="text-4xl">▧</span>
                          <span className="text-xs">Image unavailable</span>
                        </div>
                      )}

                      <span
                        className={`absolute left-3 top-3 rounded-full px-3 py-1.5 text-xs font-bold shadow-sm ${
                          photo.is_published
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-white/95 text-slate-600"
                        }`}
                      >
                        {photo.is_published ? "● Published" : "○ Hidden"}
                      </span>

                      <button
                        onClick={() => setSelectedPhoto(photo)}
                        className="absolute bottom-3 right-3 rounded-xl bg-white/95 px-3 py-2 text-xs font-bold text-slate-700 shadow transition hover:bg-white"
                      >
                        Preview ↗
                      </button>
                    </div>

                    <div className="p-5">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <span className="text-xs font-bold uppercase tracking-wide text-violet-600">
                            {photo.category}
                          </span>
                          <h3 className="mt-1 break-words text-lg font-bold">
                            {photo.title}
                          </h3>
                        </div>

                        <button
                          onClick={() => openEditForm(photo)}
                          aria-label={`Edit ${photo.title}`}
                          className="shrink-0 rounded-xl border border-slate-200 px-3 py-2 text-sm font-semibold transition hover:border-violet-200 hover:bg-violet-50"
                        >
                          Edit
                        </button>
                      </div>

                      {photo.description && (
                        <p className="mt-3 line-clamp-2 text-sm leading-6 text-slate-500">
                          {photo.description}
                        </p>
                      )}

                      <p className="mt-3 text-xs text-slate-400">
                        Added {formatDate(photo.created_at)}
                      </p>

                      <div className="mt-5 grid grid-cols-2 gap-2 border-t border-slate-100 pt-4">
                        <button
                          onClick={() => togglePublish(photo)}
                          disabled={busyId === photo.id}
                          className={`rounded-xl px-3 py-2.5 text-xs font-bold transition disabled:opacity-50 ${
                            photo.is_published
                              ? "bg-orange-50 text-orange-700 hover:bg-orange-100"
                              : "bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                          }`}
                        >
                          {busyId === photo.id
                            ? "Updating..."
                            : photo.is_published
                              ? "Hide photo"
                              : "Publish photo"}
                        </button>

                        <button
                          onClick={() => deletePhoto(photo)}
                          disabled={deletingId === photo.id}
                          className="rounded-xl bg-rose-50 px-3 py-2.5 text-xs font-bold text-rose-700 transition hover:bg-rose-100 disabled:opacity-50"
                        >
                          {deletingId === photo.id ? "Deleting..." : "Delete"}
                        </button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>

              <div className="mt-7 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4">
                <p className="text-sm text-slate-500">
                  Page {page} of {lastPage}
                </p>

                <div className="flex gap-2">
                  <button
                    onClick={() => loadPhotos(page - 1)}
                    disabled={page <= 1 || loading}
                    className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    ← Previous
                  </button>
                  <button
                    onClick={() => loadPhotos(page + 1)}
                    disabled={page >= lastPage || loading}
                    className="rounded-xl bg-[#17213b] px-4 py-2.5 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Next →
                  </button>
                </div>
              </div>
            </>
          )}
        </section>

        <footer className="border-t border-slate-200 py-5 text-center text-xs text-slate-400">
          PenPixel Studio · Gallery workspace
        </footer>
      </div>

      {selectedPhoto && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm"
          onClick={() => setSelectedPhoto(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Photograph preview"
            className="w-full max-w-4xl overflow-hidden rounded-[24px] bg-white shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3 p-4 sm:p-5">
              <div className="min-w-0">
                <h2 className="truncate font-bold">{selectedPhoto.title}</h2>
                <p className="mt-1 text-xs text-slate-500">
                  {selectedPhoto.category}
                </p>
              </div>
              <button
                onClick={() => setSelectedPhoto(null)}
                aria-label="Close preview"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 text-xl"
              >
                ×
              </button>
            </div>

            {selectedPhoto.image_url ? (
              <div className="relative h-[50vh] max-h-[70vh] w-full bg-slate-100">
                <Image
                  src={selectedPhoto.image_url}
                  alt={selectedPhoto.alt_text || selectedPhoto.title}
                  fill
                  sizes="(max-width: 768px) 100vw, 896px"
                  className="object-contain"
                />
              </div>
            ) : (
              <div className="flex h-64 items-center justify-center bg-slate-100 text-slate-500">
                Image unavailable
              </div>
            )}

            {selectedPhoto.description && (
              <p className="p-5 text-sm leading-6 text-slate-600">
                {selectedPhoto.description}
              </p>
            )}
          </div>
        </div>
      )}
    </main>
  );
}