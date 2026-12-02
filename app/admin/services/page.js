"use client";

import { useCallback, useEffect, useState } from "react";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

const emptyForm = {
  name: "",
  category: "",
  description: "",
  includes: "",
  image_path: "",
  sort_order: "0",
  is_active: true,
};

export default function AdminServicesPage() {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [showInactive, setShowInactive] = useState(false);
  const [form, setForm] = useState(emptyForm);

  const loadServices = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const token = sessionStorage.getItem("penpixel_admin_token");

      if (!token) {
        throw new Error("Your admin session has expired. Please log in again.");
      }

      const response = await fetch(`${API_URL}/admin/services`, {
        headers: {
          Accept: "application/json",
          Authorization: `Bearer ${token}`,
        },
        cache: "no-store",
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Unable to load services.");
      }

      const data = result.data;
      setServices(Array.isArray(data) ? data : data?.data || []);
    } catch (err) {
      setError(err.message || "Something went wrong while loading services.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadServices();
    }, 0);

    return () => clearTimeout(timer);
  }, [loadServices]);

  function updateField(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
  }

 
function resetForm() {
  setForm({ ...emptyForm });
  setEditingId(null);

  const imageInput = document.getElementById("serviceImageFile");

  if (imageInput) {
    imageInput.value = "";
  }
}


  function startEditing(service) {
    setEditingId(service.id);
    setForm({
      name: service.name || "",
      category: service.category || "",
      description: service.description || "",
      includes: Array.isArray(service.includes)
        ? service.includes.join("\n")
        : "",
      image_path: service.image_path || "",
      sort_order: String(service.sort_order ?? 0),
      is_active: service.is_active !== false,
    });
    setError("");
    setSuccess("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
 
async function handleSubmit(event) {
  event.preventDefault();
  setError("");
  setSuccess("");
  setSaving(true);

  try {
    const token = sessionStorage.getItem("penpixel_admin_token");

    if (!token) {
      throw new Error("Your admin session has expired. Please log in again.");
    }

    const payload = new FormData();

    payload.append("name", form.name.trim());
    payload.append("category", form.category.trim());
    payload.append("description", form.description.trim());

    const includes = form.includes
      .split("\n")
      .map((item) => item.trim())
      .filter(Boolean);

    includes.forEach((item, index) => {
      payload.append(`includes[${index}]`, item);
    });

    payload.append("image_path", form.image_path.trim());
    payload.append("sort_order", String(Number(form.sort_order)));
    payload.append("is_active", form.is_active ? "1" : "0");

    const imageInput = document.getElementById("serviceImageFile");
    const selectedImage = imageInput?.files?.[0];

    if (selectedImage) {
      payload.append("image", selectedImage);
    }

    if (editingId) {
      payload.append("_method", "PATCH");
    }

    const response = await fetch(
      editingId
        ? `${API_URL}/admin/services/${editingId}`
        : `${API_URL}/admin/services`,
      {
        method: "POST",
        headers: {
          Accept: "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: payload,
      },
    );

    const result = await response.json();

    if (!response.ok) {
      const validationErrors = result.errors
        ? Object.values(result.errors).flat().join(" ")
        : "";

      throw new Error(
        validationErrors || result.message || "Unable to save service.",
      );
    }

    setSuccess(
      editingId
        ? "Service updated successfully."
        : "Service added successfully.",
    );

    resetForm();
    await loadServices();
  } catch (err) {
    setError(err.message || "Something went wrong while saving.");
  } finally {
    setSaving(false);
  }
}

  async function deactivateService(service) {
    const confirmed = window.confirm(
      `Deactivate "${service.name}"? It will no longer appear on the public services page.`,
    );

    if (!confirmed) return;

    setError("");
    setSuccess("");

    try {
      const token = sessionStorage.getItem("penpixel_admin_token");

      if (!token) {
        throw new Error("Your admin session has expired. Please log in again.");
      }

      const response = await fetch(
        `${API_URL}/admin/services/${service.id}/deactivate`,
        {
          method: "PATCH",
          headers: {
            Accept: "application/json",
            Authorization: `Bearer ${token}`,
          },
        },
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Unable to deactivate service.");
      }

      setSuccess("Service deactivated successfully.");
      await loadServices();
    } catch (err) {
      setError(err.message || "Unable to deactivate service.");
    }
  }

  const visibleServices = services.filter(
    (service) => showInactive || service.is_active !== false,
  );

  return (
    <main className="min-h-screen bg-[#f8f6f2] px-4 py-8 text-[#211f1c] sm:px-6 lg:px-10">
      <div className="mx-auto max-w-6xl">
        <a
          href="/admin/dashboard"
          className="text-sm text-[#8b6845] hover:underline"
        >
          ← Back to dashboard
        </a>

        <header className="mt-6 flex flex-col justify-between gap-4 border-b border-[#e8e1d7] pb-6 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold tracking-[0.2em] text-[#a87945]">
              PENPIXEL STUDIO
            </p>
            <h1 className="mt-2 text-3xl font-medium sm:text-4xl">
              Photography services
            </h1>
            <p className="mt-2 text-sm leading-6 text-[#68635d]">
              Add, update and manage the services offered by your studio.
            </p>
          </div>

          <button
            type="button"
            onClick={loadServices}
            disabled={loading}
            className="min-h-11 border border-[#d9cbb9] px-5 py-3 text-sm hover:bg-white disabled:opacity-60"
          >
            {loading ? "Loading..." : "Refresh services"}
          </button>
        </header>

        {error && (
          <div
            role="alert"
            className="mt-6 rounded-lg border border-red-200 bg-red-50 p-4 text-sm leading-6 text-red-700"
          >
            {error}
          </div>
        )}

        {success && (
          <div
            role="status"
            className="mt-6 rounded-lg border border-green-200 bg-green-50 p-4 text-sm leading-6 text-green-800"
          >
            {success}
          </div>
        )}

        <section className="mt-8 border border-[#e8e1d7] bg-white p-5 sm:p-7">
          <h2 className="text-xl font-medium">
            {editingId ? "Edit service" : "Add a service"}
          </h2>

          <form onSubmit={handleSubmit} className="mt-6 space-y-5">
            <div>
              <label
                htmlFor="serviceName"
                className="mb-2 block text-sm font-medium"
              >
                Service name
              </label>
              <input
                id="serviceName"
                required
                maxLength={255}
                value={form.name}
                onChange={(event) => updateField("name", event.target.value)}
                placeholder="e.g. Wedding Photography"
                className="min-h-12 w-full border border-[#d9cbb9] px-4 py-3 text-sm outline-none focus:border-[#a87945] focus:ring-1 focus:ring-[#a87945]"
              />
            </div>

            <div>
              <label
                htmlFor="serviceCategory"
                className="mb-2 block text-sm font-medium"
              >
                Category label
              </label>
              <input
                id="serviceCategory"
                maxLength={255}
                value={form.category}
                onChange={(event) =>
                  updateField("category", event.target.value)
                }
                placeholder="e.g. LOVE & CELEBRATION"
                className="min-h-12 w-full border border-[#d9cbb9] px-4 py-3 text-sm outline-none focus:border-[#a87945] focus:ring-1 focus:ring-[#a87945]"
              />
            </div>

            <div>
              <label
                htmlFor="serviceDescription"
                className="mb-2 block text-sm font-medium"
              >
                Description
              </label>
              <textarea
                id="serviceDescription"
                rows={4}
                value={form.description}
                onChange={(event) =>
                  updateField("description", event.target.value)
                }
                placeholder="Describe this photography service."
                className="w-full border border-[#d9cbb9] px-4 py-3 text-sm outline-none focus:border-[#a87945] focus:ring-1 focus:ring-[#a87945]"
              />
            </div>

            <div>
              <label
                htmlFor="serviceIncludes"
                className="mb-2 block text-sm font-medium"
              >
                What the service includes
              </label>
              <textarea
                id="serviceIncludes"
                rows={5}
                value={form.includes}
                onChange={(event) =>
                  updateField("includes", event.target.value)
                }
                placeholder={
                  "Enter one item per line:\nWedding day coverage\nCouple portraits\nCandid moments and details"
                }
                className="w-full border border-[#d9cbb9] px-4 py-3 text-sm outline-none focus:border-[#a87945] focus:ring-1 focus:ring-[#a87945]"
              />
              <p className="mt-2 text-xs leading-5 text-[#68635d]">
                Enter each item on a separate line.
              </p>
            </div>

            
                    <div>
                    <label
                        htmlFor="serviceImage"
                        className="mb-2 block text-sm font-medium"
                    >
                        Image URL (optional)
                    </label>

                <input
                    id="serviceImage"
                    type="url"
                    value={form.image_path}
                    onChange={(event) =>
                    updateField("image_path", event.target.value)
                    }
                    placeholder="https://..."
                    className="min-h-12 w-full border border-[#d9cbb9] px-4 py-3 text-sm outline-none focus:border-[#a87945] focus:ring-1 focus:ring-[#a87945]"
                />

                <p className="mt-2 text-xs leading-5 text-[#68635d]">
                    Paste a direct image URL, or upload an image below.
                </p>
                </div>

                    <div>
                    <label
                        htmlFor="serviceImageFile"
                        className="mb-2 block text-sm font-medium"
                    >
                        Upload Image (optional)
                    </label>

                <input
                    id="serviceImageFile"
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="min-h-12 w-full border border-[#d9cbb9] px-4 py-3 text-sm outline-none file:mr-4 file:border-0 file:bg-[#211f1c] file:px-4 file:py-2 file:text-white focus:border-[#a87945] focus:ring-1 focus:ring-[#a87945]"
                />

                <p className="mt-2 text-xs leading-5 text-[#68635d]">
                    Choose a JPG, PNG, or WebP image from your computer.
                    Maximum file size: 10 MB.
                </p>
                </div>


            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="serviceOrder"
                  className="mb-2 block text-sm font-medium"
                >
                  Display order
                </label>
                <input
                  id="serviceOrder"
                  type="number"
                  min="0"
                  step="1"
                  required
                  value={form.sort_order}
                  onChange={(event) =>
                    updateField("sort_order", event.target.value)
                  }
                  className="min-h-12 w-full border border-[#d9cbb9] px-4 py-3 text-sm outline-none focus:border-[#a87945] focus:ring-1 focus:ring-[#a87945]"
                />
                <p className="mt-2 text-xs leading-5 text-[#68635d]">
                  Smaller numbers appear first.
                </p>
              </div>
            </div>

            <label className="flex items-center gap-3 text-sm">
              <input
                type="checkbox"
                checked={form.is_active}
                onChange={(event) =>
                  updateField("is_active", event.target.checked)
                }
                className="h-4 w-4 accent-[#a87945]"
              />
              Active — display this service on the public website
            </label>

            <div className="flex flex-wrap gap-3 pt-2">
              <button
                type="submit"
                disabled={saving}
                className="min-h-12 bg-[#211f1c] px-6 py-3 text-sm font-medium text-white hover:bg-[#a87945] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {saving
                  ? "Saving..."
                  : editingId
                    ? "Save changes"
                    : "Add service"}
              </button>

              {editingId && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="min-h-12 border border-[#d9cbb9] px-6 py-3 text-sm hover:bg-[#f8f6f2]"
                >
                  Cancel editing
                </button>
              )}
            </div>
          </form>
        </section>

        <section className="mt-8 border border-[#e8e1d7] bg-white">
          <div className="flex flex-col gap-4 border-b border-[#e8e1d7] p-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-xl font-medium">Existing services</h2>
              <p className="mt-1 text-sm text-[#68635d]">
                {visibleServices.length} service
                {visibleServices.length === 1 ? "" : "s"} displayed
              </p>
            </div>

            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={showInactive}
                onChange={(event) => setShowInactive(event.target.checked)}
                className="accent-[#a87945]"
              />
              Show inactive services
            </label>
          </div>

          {loading ? (
            <p className="p-8 text-sm text-[#68635d]">Loading services...</p>
          ) : visibleServices.length === 0 ? (
            <div className="px-5 py-12 text-center">
              <h3 className="text-lg font-medium">No services to display</h3>
              <p className="mt-2 text-sm leading-6 text-[#68635d]">
                Add a service above, or show inactive services if any exist.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-[#e8e1d7]">
              {visibleServices.map((service) => (
                <article
                  key={service.id}
                  className="flex flex-col gap-5 p-5 sm:flex-row sm:items-start sm:justify-between sm:p-6"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-3">
                      <h3 className="text-lg font-medium">{service.name}</h3>
                      <span
                        className={`rounded-full px-3 py-1 text-xs ${
                          service.is_active === false
                            ? "bg-gray-100 text-gray-600"
                            : "bg-green-50 text-green-700"
                        }`}
                      >
                        {service.is_active === false ? "Inactive" : "Active"}
                      </span>
                    </div>

                    {service.category && (
                      <p className="mt-2 text-xs font-semibold tracking-wider text-[#a87945]">
                        {service.category}
                      </p>
                    )}

                    <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-[#68635d]">
                      {service.description || "No description added."}
                    </p>

                    {Array.isArray(service.includes) &&
                      service.includes.length > 0 && (
                        <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-[#68635d]">
                          {service.includes.map((item, index) => (
                            <li key={`${service.id}-include-${index}`}>
                              {item}
                            </li>
                          ))}
                        </ul>
                      )}

                    {service.image_path && (
                      <p className="mt-3 break-all text-xs text-[#68635d]">
                        Image: {service.image_path}
                      </p>
                    )}
                    <p className="mt-2 text-xs text-[#68635d]">
                      Display order: {service.sort_order ?? 0}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-3 sm:shrink-0">
                    <button
                      type="button"
                      onClick={() => startEditing(service)}
                      className="min-h-10 border border-[#d9cbb9] px-4 py-2 text-sm hover:bg-[#f8f6f2]"
                    >
                      Edit
                    </button>

                    {service.is_active !== false && (
                      <button
                        type="button"
                        onClick={() => deactivateService(service)}
                        className="min-h-10 border border-red-200 px-4 py-2 text-sm text-red-700 hover:bg-red-50"
                      >
                        Deactivate
                      </button>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
