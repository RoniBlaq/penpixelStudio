"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

const emptyForm = {
  title: "",
  description: "",
  content: "",
  alt_text: "",
  click_action: "expand",
  destination_url: "",
  button_text: "",
  is_featured: false,
  sort_order: "0",
};

async function apiRequest(path, options = {}) {
  const token = sessionStorage.getItem("penpixel_admin_token");

  const headers = {
    Accept: "application/json",
    ...(options.body instanceof FormData
      ? {}
      : { "Content-Type": "application/json" }),
    ...options.headers,
    Authorization: `Bearer ${token}`,
  };

  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers,
  });

  const result = await response.json().catch(() => ({}));

  if (!response.ok) {
    if (response.status === 401 || response.status === 403) {
      throw new Error(
        "Your session has expired or you do not have permission."
      );
    }

    const validationMessage = result.errors
      ? Object.values(result.errors).flat().join(" ")
      : null;

    throw new Error(
      validationMessage || result.message || "Something went wrong."
    );
  }

  return result;
}

export default function PromotionsPage() {
  const router = useRouter();

  const imagePreviewUrlRef = useRef(null);

  const [admin, setAdmin] = useState(null);
  const [promotions, setPromotions] = useState([]);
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
  const [form, setForm] = useState(emptyForm);

  const [image, setImage] = useState(null);
  const [imagePreview, setImagePreview] = useState("");
  const [existingImageUrl, setExistingImageUrl] = useState("");

  const [selectedPromotion, setSelectedPromotion] = useState(null);
  const [busyId, setBusyId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  // Manage temporary image preview URLs
  const clearImagePreview = () => {
    if (imagePreviewUrlRef.current) {
      URL.revokeObjectURL(imagePreviewUrlRef.current);
      imagePreviewUrlRef.current = null;
    }

    setImagePreview("");
  };

  // Clean up preview URL when the page unmounts
  useEffect(() => {
    return () => {
      if (imagePreviewUrlRef.current) {
        URL.revokeObjectURL(imagePreviewUrlRef.current);
        imagePreviewUrlRef.current = null;
      }
    };
  }, []);

  const loadPromotions = useCallback(async (requestedPage = 1) => {
    setLoading(true);
    setError("");

    try {
      const result = await apiRequest(
        `/admin/promotions?page=${requestedPage}`
      );

      setPromotions(result.data || []);
      setPage(result.current_page || 1);
      setLastPage(result.last_page || 1);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  // Check admin authentication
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
        loadPromotions(1);
      }, 0);

      return () => clearTimeout(timeoutId);
    } catch {
      sessionStorage.removeItem("penpixel_admin_token");
      sessionStorage.removeItem("penpixel_admin_user");
      router.replace("/admin/login");
    }
  }, [router, loadPromotions]);

  const filteredPromotions = useMemo(() => {
    return promotions.filter((promotion) => {
      const matchesSearch = [
        promotion.title,
        promotion.description,
        promotion.content,
      ]
        .join(" ")
        .toLowerCase()
        .includes(search.toLowerCase());

      const matchesFilter =
        filter === "All" ||
        (filter === "Published" && promotion.is_published) ||
        (filter === "Drafts" && !promotion.is_published);

      return matchesSearch && matchesFilter;
    });
  }, [promotions, search, filter]);

  const publishedCount = promotions.filter(
    (promotion) => promotion.is_published
  ).length;

  const draftCount = promotions.filter(
    (promotion) => !promotion.is_published
  ).length;

  const resetForm = () => {
    clearImagePreview();

    setForm(emptyForm);
    setImage(null);
    setExistingImageUrl("");
    setEditingId(null);
    setFormOpen(false);
  };

  const openNewForm = () => {
    setError("");
    setNotice("");

    clearImagePreview();

    setForm(emptyForm);
    setImage(null);
    setExistingImageUrl("");
    setEditingId(null);
    setFormOpen(true);
  };

  const openEditForm = (promotion) => {
    setError("");
    setNotice("");

    clearImagePreview();

    setEditingId(promotion.id);

    setForm({
      title: promotion.title || "",
      description: promotion.description || "",
      content: promotion.content || "",
      alt_text: promotion.alt_text || "",
      click_action: promotion.click_action || "expand",
      destination_url: promotion.destination_url || "",
      button_text: promotion.button_text || "",
      is_featured: Boolean(promotion.is_featured),
      sort_order: String(promotion.sort_order ?? 0),
    });

    setImage(null);
    setExistingImageUrl(promotion.image_url || "");
    setFormOpen(true);

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Handle image selection and preview
  const handleImageChange = (event) => {
    const selectedFile = event.target.files?.[0];

    if (!selectedFile) return;

    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

    if (!allowedTypes.includes(selectedFile.type)) {
      setError("Please select a JPG, PNG or WebP image.");
      event.target.value = "";
      return;
    }

    if (selectedFile.size > 10 * 1024 * 1024) {
      setError("Image size must not exceed 10MB.");
      event.target.value = "";
      return;
    }

    clearImagePreview();

    const objectUrl = URL.createObjectURL(selectedFile);

    imagePreviewUrlRef.current = objectUrl;

    setError("");
    setImage(selectedFile);
    setImagePreview(objectUrl);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");
    setNotice("");

    if (
      form.click_action === "internal" &&
      (!form.destination_url.startsWith("/") ||
        form.destination_url.startsWith("//"))
    ) {
      setError("Enter a valid internal page path, e.g. /services.");
      return;
    }

    if (
      form.click_action === "external" &&
      !/^https:\/\/\S+$/i.test(form.destination_url)
    ) {
      setError("Enter a valid external HTTPS link.");
      return;
    }

    if (
      form.click_action !== "expand" &&
      !form.destination_url.trim()
    ) {
      setError("Please enter a destination for this promotion.");
      return;
    }

    const formData = new FormData();

    formData.append("title", form.title);
    formData.append("description", form.description);
    formData.append("content", form.content);
    formData.append("alt_text", form.alt_text);
    formData.append("click_action", form.click_action);

    formData.append(
      "destination_url",
      form.click_action === "expand" ? "" : form.destination_url
    );

    formData.append("button_text", form.button_text);
    formData.append("is_featured", form.is_featured ? "1" : "0");
    formData.append("sort_order", form.sort_order || "0");

    if (image) {
      formData.append("image", image);
    }

    if (!editingId) {
      formData.append("is_published", "0");
    } else {
      formData.append("_method", "PATCH");
    }

    setSaving(true);

    try {
      if (editingId) {
        await apiRequest(`/admin/promotions/${editingId}`, {
          method: "POST",
          body: formData,
        });

        setNotice("Promotion updated successfully.");
      } else {
        await apiRequest("/admin/promotions", {
          method: "POST",
          body: formData,
        });

        setNotice(
          "Promotion created successfully. It is currently a draft."
        );
      }

      resetForm();

      await loadPromotions(editingId ? page : 1);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const togglePublish = async (promotion) => {
    const action = promotion.is_published ? "unpublish" : "publish";

    setBusyId(promotion.id);
    setError("");
    setNotice("");

    try {
      await apiRequest(
        `/admin/promotions/${promotion.id}/${action}`,
        { method: "PATCH" }
      );

      setNotice(
        promotion.is_published
          ? "Promotion hidden successfully."
          : "Promotion published successfully."
      );

      await loadPromotions(page);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId(null);
    }
  };

  const toggleFeatured = async (promotion) => {
    setBusyId(promotion.id);
    setError("");
    setNotice("");

    try {
      await apiRequest(`/admin/promotions/${promotion.id}`, {
        method: "PATCH",
        body: JSON.stringify({
          is_featured: !promotion.is_featured,
        }),
      });

      setNotice(
        promotion.is_featured
          ? "Promotion removed from featured."
          : "Promotion marked as featured."
      );

      await loadPromotions(page);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId(null);
    }
  };

  const deletePromotion = async (promotion) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${promotion.title}"? This cannot be undone.`
    );

    if (!confirmed) return;

    setDeletingId(promotion.id);
    setError("");
    setNotice("");

    try {
      await apiRequest(`/admin/promotions/${promotion.id}`, {
        method: "DELETE",
      });

      setNotice("Promotion deleted successfully.");

      if (selectedPromotion?.id === promotion.id) {
        setSelectedPromotion(null);
      }

      await loadPromotions(page);
    } catch (err) {
      setError(err.message);
    } finally {
      setDeletingId(null);
    }
  };

  const formatDate = (date) => {
    if (!date) return "Recently added";

    return new Date(date).toLocaleDateString("en-NG", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const signOut = () => {
    sessionStorage.removeItem("penpixel_admin_token");
    sessionStorage.removeItem("penpixel_admin_user");
    router.replace("/admin/login");
  };

  if (!admin && loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-purple-200 border-t-purple-700" />

          <p className="mt-4 text-sm text-gray-500">
            Loading promotion management...
          </p>
        </div>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="border-b border-gray-100 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-5 sm:px-6 lg:px-8">
          <div>
            <button
              onClick={() => router.push("/admin/dashboard")}
              className="mb-2 text-sm font-medium text-purple-700 hover:text-purple-900"
            >
              ← Back to dashboard
            </button>

            <h1 className="text-2xl font-bold text-gray-900">
              Promotion Management
            </h1>

            <p className="mt-1 text-sm text-gray-500">
              Manage adverts and promotional campaigns on your homepage.
            </p>
          </div>

          <button
            onClick={signOut}
            className="rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-50"
          >
            Sign out
          </button>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Welcome section */}
        <section className="mb-8 overflow-hidden rounded-2xl bg-gradient-to-r from-purple-700 via-purple-600 to-pink-600 p-6 text-white shadow-lg sm:p-8">
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
            <div>
              <p className="text-sm font-medium text-purple-100">
                PENPIXEL STUDIO
              </p>

              <h2 className="mt-2 text-2xl font-bold sm:text-3xl">
                Promote something amazing.
              </h2>

              <p className="mt-2 max-w-xl text-sm text-purple-100">
                Create engaging adverts, highlight special offers and manage
                what visitors see on your homepage.
              </p>
            </div>

            <button
              onClick={openNewForm}
              className="rounded-xl bg-white px-5 py-3 text-sm font-semibold text-purple-700 shadow transition hover:bg-purple-50"
            >
              + Create promotion
            </button>
          </div>
        </section>

        {/* Messages */}
        {error && (
          <div className="mb-5 flex items-start justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <p>{error}</p>
            <button onClick={() => setError("")}>✕</button>
          </div>
        )}

        {notice && (
          <div className="mb-5 flex items-start justify-between gap-3 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700">
            <p>{notice}</p>
            <button onClick={() => setNotice("")}>✕</button>
          </div>
        )}

        {/* Statistics */}
        <section className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
          {[
            {
              label: "Total promotions",
              value: promotions.length,
              icon: "✦",
              color: "text-purple-700 bg-purple-50",
            },
            {
              label: "Published",
              value: publishedCount,
              icon: "✓",
              color: "text-green-700 bg-green-50",
            },
            {
              label: "Drafts",
              value: draftCount,
              icon: "◷",
              color: "text-orange-700 bg-orange-50",
            },
          ].map((stat) => (
            <div
              key={stat.label}
              className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm"
            >
              <div className="flex items-center gap-3">
                <div
                  className={`flex h-11 w-11 items-center justify-center rounded-xl text-lg ${stat.color}`}
                >
                  {stat.icon}
                </div>

                <div>
                  <p className="text-sm text-gray-500">{stat.label}</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {stat.value}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </section>

        {/* Promotion form */}
        {formOpen && (
          <section
            id="promotion-form"
            className="mb-10 rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-7"
          >
            <div className="mb-6 flex items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold text-gray-900">
                  {editingId ? "Edit promotion" : "Create a promotion"}
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                  Fill in the details of your advert below.
                </p>
              </div>

              <button
                type="button"
                onClick={resetForm}
                className="rounded-lg border border-gray-200 px-3 py-2 text-sm text-gray-600 hover:bg-gray-50"
              >
                Close
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid gap-5 md:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    Promotion title *
                  </label>

                  <input
                    type="text"
                    required
                    maxLength={255}
                    value={form.title}
                    onChange={(e) =>
                      setForm({ ...form, title: e.target.value })
                    }
                    placeholder="e.g. Special Weekend Offer"
                    className="w-full rounded-xl border border-gray-300 px-4 py-3 text-sm text-gray-900 placeholder:text-gray-400 outline-none transition focus:border-purple-500 focus:ring-2 focus:ring-purple-100"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    Short description
                  </label>

                  <input
                    type="text"
                    value={form.description}
                    onChange={(e) =>
                      setForm({ ...form, description: e.target.value })
                    }
                    placeholder="A short introduction to your advert"
                    className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm text-gray-900 placeholder:text-gray-400 outline-none transition focus:border-purple-500 focus:ring-2 focus:ring-purple-100"
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Full promotion content *
                </label>

                <textarea
                  required
                  rows={5}
                  value={form.content}
                  onChange={(e) =>
                    setForm({ ...form, content: e.target.value })
                  }
                  placeholder="Write the complete information visitors should see when they open this promotion..."
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm text-gray-900 placeholder:text-gray-400 outline-none transition focus:border-purple-500 focus:ring-2 focus:ring-purple-100"
                />
              </div>

              {/* Image upload */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Promotion image (optional)
                </label>

                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleImageChange}
                  className="block w-full rounded-xl border border-gray-200 p-3 text-sm text-gray-600 file:mr-4 file:rounded-lg file:border-0 file:bg-purple-50 file:px-4 file:py-2 file:font-medium file:text-purple-700"
                />

                <p className="mt-2 text-xs text-gray-400">
                  JPG, PNG or WebP. Maximum size: 10MB.
                </p>

                {(imagePreview || existingImageUrl) && (
                  <div className="mt-4">
                    <Image
                      src={imagePreview || existingImageUrl}
                      alt="Promotion preview"
                      width={640}
                      height={320}
                      unoptimized={Boolean(imagePreview)}
                      className="h-48 w-full max-w-sm rounded-xl border border-gray-200 object-cover"
                    />
                  </div>
                )}
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Image alt text
                </label>

                <input
                  type="text"
                  value={form.alt_text}
                  onChange={(e) =>
                    setForm({ ...form, alt_text: e.target.value })
                  }
                  placeholder="Describe the image for accessibility"
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm text-gray-900 placeholder:text-gray-400 outline-none transition focus:border-purple-500 focus:ring-2 focus:ring-purple-100"
                />
              </div>

              {/* Click behaviour */}
              <div className="rounded-xl border border-purple-100 bg-purple-50/50 p-5">
                <h3 className="font-semibold text-gray-900">
                  What happens when visitors click this advert?
                </h3>

                <p className="mt-1 text-sm text-gray-500">
                  Visitors can click the advert card or its optional button.
                </p>

                <div className="mt-4 grid gap-3 md:grid-cols-3">
                  {[
                    {
                      value: "expand",
                      title: "Expand",
                      description: "Open the full advert in a popup.",
                    },
                    {
                      value: "internal",
                      title: "Internal page",
                      description: "Take visitors to another page on the site.",
                    },
                    {
                      value: "external",
                      title: "External link",
                      description: "Open another website in a new tab.",
                    },
                  ].map((option) => (
                    <label
                      key={option.value}
                      className={`cursor-pointer rounded-xl border p-4 transition ${
                        form.click_action === option.value
                          ? "border-purple-500 bg-white ring-2 ring-purple-100"
                          : "border-gray-200 bg-white hover:border-purple-300"
                      }`}
                    >
                      <input
                        type="radio"
                        name="click_action"
                        value={option.value}
                        checked={form.click_action === option.value}
                        onChange={(e) =>
                          setForm({
                            ...form,
                            click_action: e.target.value,
                            destination_url: "",
                          })
                        }
                        className="mr-2 accent-purple-700"
                      />

                      <span className="font-semibold text-gray-800">
                        {option.title}
                      </span>

                      <p className="mt-2 text-xs leading-5 text-gray-500">
                        {option.description}
                      </p>
                    </label>
                  ))}
                </div>

                {form.click_action === "internal" && (
                  <div className="mt-4">
                    <label className="mb-2 block text-sm font-semibold text-gray-700">
                      Internal page path *
                    </label>

                    <input
                      type="text"
                      required
                      value={form.destination_url}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          destination_url: e.target.value,
                        })
                      }
                      placeholder="/services"
                      className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm text-gray-900 placeholder:text-gray-400 outline-none focus:border-purple-500"
                    />

                    <p className="mt-1 text-xs text-gray-400">
                      Example: /services or /contact
                    </p>
                  </div>
                )}

                {form.click_action === "external" && (
                  <div className="mt-4">
                    <label className="mb-2 block text-sm font-semibold text-gray-700">
                      External website URL *
                    </label>

                    <input
                      type="url"
                      required
                      value={form.destination_url}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          destination_url: e.target.value,
                        })
                      }
                      placeholder="https://example.com"
                      className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-900 placeholder:text-gray-400 outline-none focus:border-purple-500"
                    />
                  </div>
                )}
              </div>

              {/* Optional CTA */}
              <div className="grid gap-5 md:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    Button text (optional)
                  </label>

                  <input
                    type="text"
                    maxLength={100}
                    value={form.button_text}
                    onChange={(e) =>
                      setForm({ ...form, button_text: e.target.value })
                    }
                    placeholder="e.g. Learn More, View Offer"
                    className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm text-gray-900 placeholder:text-gray-400 outline-none focus:border-purple-500"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    Display order
                  </label>

                  <input
                    type="number"
                    min="0"
                    value={form.sort_order}
                    onChange={(e) =>
                      setForm({ ...form, sort_order: e.target.value })
                    }
                    className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm text-gray-900 placeholder:text-gray-400 outline-none focus:border-purple-500"
                  />
                </div>
              </div>

              <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-gray-200 p-4">
                <input
                  type="checkbox"
                  checked={form.is_featured}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      is_featured: e.target.checked,
                    })
                  }
                  className="h-4 w-4 accent-purple-700"
                />

                <span>
                  <span className="block text-sm font-semibold text-gray-800">
                    Feature this promotion
                  </span>

                  <span className="mt-1 block text-xs text-gray-500">
                    Highlight this promotion as a featured campaign.
                  </span>
                </span>
              </label>

              <div className="flex flex-wrap gap-3 border-t border-gray-100 pt-5">
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-xl bg-purple-700 px-6 py-3 text-sm font-semibold text-white transition hover:bg-purple-800 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {saving
                    ? "Saving..."
                    : editingId
                      ? "Save changes"
                      : "Create promotion"}
                </button>

                <button
                  type="button"
                  onClick={resetForm}
                  className="rounded-xl border border-gray-200 px-6 py-3 text-sm font-semibold text-gray-600 hover:bg-gray-50"
                >
                  Cancel
                </button>
              </div>
            </form>
          </section>
        )}

        {/* Promotion list */}
        <section>
          <div className="mb-5 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-xl font-bold text-gray-900">
                Your promotions
              </h2>

              <p className="mt-1 text-sm text-gray-500">
                Manage the adverts available for your homepage.
              </p>
            </div>

            <button
              onClick={openNewForm}
              className="rounded-xl bg-purple-700 px-5 py-3 text-sm font-semibold text-white hover:bg-purple-800"
            >
              + New promotion
            </button>
          </div>

          {/* Search and filters */}
          <div className="mb-5 flex flex-col gap-3 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm sm:flex-row">
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search promotions..."
              className="min-w-0 flex-1 rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-purple-500"
            />

            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-purple-500"
            >
              <option value="All">All promotions</option>
              <option value="Published">Published</option>
              <option value="Drafts">Drafts</option>
            </select>
          </div>

          {loading ? (
            <div className="rounded-2xl border border-gray-100 bg-white py-16 text-center">
              <div className="mx-auto h-9 w-9 animate-spin rounded-full border-4 border-purple-200 border-t-purple-700" />

              <p className="mt-4 text-sm text-gray-500">
                Loading promotions...
              </p>
            </div>
          ) : filteredPromotions.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-gray-300 bg-white px-5 py-16 text-center">
              <div className="text-4xl text-purple-300">✦</div>

              <h3 className="mt-4 text-lg font-bold text-gray-900">
                No promotions found
              </h3>

              <p className="mt-2 text-sm text-gray-500">
                {search || filter !== "All"
                  ? "Try changing your search or filter."
                  : "Create your first promotion to get started."}
              </p>

              {!search && filter === "All" && (
                <button
                  onClick={openNewForm}
                  className="mt-5 rounded-xl bg-purple-700 px-5 py-3 text-sm font-semibold text-white hover:bg-purple-800"
                >
                  Create your first promotion
                </button>
              )}
            </div>
          ) : (
            <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
              {filteredPromotions.map((promotion) => (
                <article
                  key={promotion.id}
                  className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-md"
                >
                  {promotion.image_url ? (
                    <Image
                      src={promotion.image_url}
                      alt={promotion.alt_text || promotion.title}
                      width={640}
                      height={320}
                      className="h-48 w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-40 items-center justify-center bg-gradient-to-br from-purple-100 to-pink-100">
                      <span className="text-5xl text-purple-400">✦</span>
                    </div>
                  )}

                  <div className="p-5">
                    <div className="mb-3 flex flex-wrap gap-2">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          promotion.is_published
                            ? "bg-green-100 text-green-700"
                            : "bg-orange-100 text-orange-700"
                        }`}
                      >
                        {promotion.is_published ? "Published" : "Draft"}
                      </span>

                      {promotion.is_featured && (
                        <span className="rounded-full bg-purple-100 px-3 py-1 text-xs font-semibold text-purple-700">
                          ★ Featured
                        </span>
                      )}
                    </div>

                    <h3 className="text-lg font-bold text-gray-900">
                      {promotion.title}
                    </h3>

                    <p className="mt-2 line-clamp-3 text-sm leading-6 text-gray-500">
                      {promotion.description ||
                        promotion.content ||
                        "No description provided."}
                    </p>

                    <div className="mt-4 space-y-2 border-t border-gray-100 pt-4 text-xs text-gray-500">
                      <p>
                        <span className="font-semibold text-gray-700">
                          Click action:
                        </span>{" "}
                        {promotion.click_action === "expand"
                          ? "Expand advert"
                          : promotion.click_action === "internal"
                            ? "Internal page"
                            : "External link"}
                      </p>

                      <p>Created: {formatDate(promotion.created_at)}</p>
                    </div>

                    <div className="mt-5 grid grid-cols-2 gap-2">
                      <button
                        onClick={() => openEditForm(promotion)}
                        className="rounded-lg border border-gray-200 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
                      >
                        Edit
                      </button>

                      <button
                        onClick={() => setSelectedPromotion(promotion)}
                        className="rounded-lg border border-purple-200 px-3 py-2 text-sm font-medium text-purple-700 hover:bg-purple-50"
                      >
                        Preview
                      </button>

                      <button
                        onClick={() => togglePublish(promotion)}
                        disabled={busyId === promotion.id}
                        className={`rounded-lg px-3 py-2 text-sm font-semibold disabled:opacity-50 ${
                          promotion.is_published
                            ? "bg-orange-50 text-orange-700 hover:bg-orange-100"
                            : "bg-green-50 text-green-700 hover:bg-green-100"
                        }`}
                      >
                        {busyId === promotion.id
                          ? "Please wait..."
                          : promotion.is_published
                            ? "Hide"
                            : "Publish"}
                      </button>

                      <button
                        onClick={() => toggleFeatured(promotion)}
                        disabled={busyId === promotion.id}
                        className="rounded-lg bg-purple-50 px-3 py-2 text-sm font-semibold text-purple-700 hover:bg-purple-100 disabled:opacity-50"
                      >
                        {promotion.is_featured
                          ? "Unfeature"
                          : "Feature"}
                      </button>

                      <button
                        onClick={() => deletePromotion(promotion)}
                        disabled={deletingId === promotion.id}
                        className="col-span-2 rounded-lg border border-red-100 px-3 py-2 text-sm font-semibold text-red-600 hover:bg-red-50 disabled:opacity-50"
                      >
                        {deletingId === promotion.id
                          ? "Deleting..."
                          : "Delete promotion"}
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}

          {/* Pagination */}
          {!loading && lastPage > 1 && (
            <div className="mt-8 flex items-center justify-center gap-3">
              <button
                disabled={page <= 1}
                onClick={() => loadPromotions(page - 1)}
                className="rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-gray-600 disabled:opacity-40"
              >
                Previous
              </button>

              <span className="text-sm text-gray-500">
                Page {page} of {lastPage}
              </span>

              <button
                disabled={page >= lastPage}
                onClick={() => loadPromotions(page + 1)}
                className="rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-gray-600 disabled:opacity-40"
              >
                Next
              </button>
            </div>
          )}
        </section>
      </div>

      {/* Promotion preview modal */}
      {selectedPromotion && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/60 p-4"
          onClick={() => setSelectedPromotion(null)}
        >
          <div
            className="my-8 w-full max-w-2xl overflow-hidden rounded-2xl bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
              <h3 className="font-bold text-gray-900">
                Promotion preview
              </h3>

              <button
                onClick={() => setSelectedPromotion(null)}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-gray-100 text-gray-600 hover:bg-gray-200"
              >
                ✕
              </button>
            </div>

            {selectedPromotion.image_url && (
              <Image
                src={selectedPromotion.image_url}
                alt={
                  selectedPromotion.alt_text || selectedPromotion.title
                }
                width={900}
                height={400}
                className="max-h-72 w-full object-cover"
              />
            )}

            <div className="p-6">
              <h2 className="text-2xl font-bold text-gray-900">
                {selectedPromotion.title}
              </h2>

              {selectedPromotion.description && (
                <p className="mt-3 text-sm text-gray-500">
                  {selectedPromotion.description}
                </p>
              )}

              <div className="mt-5 whitespace-pre-wrap text-sm leading-7 text-gray-700">
                {selectedPromotion.content}
              </div>

              {selectedPromotion.button_text && (
                <div className="mt-6">
                  <span className="inline-block rounded-xl bg-purple-700 px-5 py-3 text-sm font-semibold text-white">
                    {selectedPromotion.button_text}
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </main>
  );
}