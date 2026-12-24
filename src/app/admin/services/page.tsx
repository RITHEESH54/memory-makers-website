"use client";
import { upload } from "@vercel/blob/client";

import {
  useEffect,
  useState,
  type FormEvent,
  type ChangeEvent,
} from "react";

import {
  Plus,
  Pencil,
  Trash2,
  X,
  ImagePlus,
  Video,
  Upload,
  Link as LinkIcon,
  Save,
  Loader2,
  Images,
  Search,
  Package,
  CheckCircle2,
  EyeOff,
} from "lucide-react";

type Service = {
  id: string;
  name: string;
  category: string;
  description: string | null;
  price: number | null;
  image: string | null;
  galleryImages: string[];
  videoUrl: string | null;
  features: string[];
  isActive: boolean;
  sortOrder: number;
};

type ServiceForm = {
  name: string;
  category: string;
  description: string;
  price: string;
  image: string;
  galleryImages: string[];
  videoUrl: string;
  features: string;
  isActive: boolean;
  sortOrder: string;
};

const emptyForm: ServiceForm = {
  name: "",
  category: "games",
  description: "",
  price: "",
  image: "",
  galleryImages: [],
  videoUrl: "",
  features: "",
  isActive: true,
  sortOrder: "0",
};

const inputStyle = {
  width: "100%",
  padding: "12px 14px",
  border: "1px solid #e4d7ce",
  borderRadius: 8,
  background: "#fff",
  color: "#352521",
  fontSize: 14,
  outline: "none",
  boxSizing: "border-box" as const,
};

const labelStyle = {
  display: "block",
  marginBottom: 7,
  color: "#59413b",
  fontSize: 13,
  fontWeight: 600 as const,
};

const sectionStyle = {
  background: "var(--surface-bg)",
  border: "1px solid #eee4dc",
  borderRadius: 12,
  padding: 22,
  marginBottom: 18,
};

function getVideoEmbedUrl(url: string) {
  try {
    const parsed = new URL(url);

    if (parsed.hostname.includes("youtu.be")) {
      return `https://www.youtube.com/embed/${parsed.pathname.slice(1)}`;
    }

    if (parsed.hostname.includes("youtube.com")) {
      const id = parsed.searchParams.get("v");

      if (id) return `https://www.youtube.com/embed/${id}`;

      if (parsed.pathname.startsWith("/embed/")) return url;
    }

    if (parsed.hostname.includes("vimeo.com")) {
      const id = parsed.pathname.split("/").filter(Boolean).pop();

      if (id && /^\d+$/.test(id)) {
        return `https://player.vimeo.com/video/${id}`;
      }
    }
  } catch {
    return "";
  }

  return "";
}

async function uploadFile(file: File): Promise<string> {
  const allowedTypes = [
    "image/jpeg",
    "image/png",
    "image/webp",
    "image/gif",
    "video/mp4",
    "video/webm",
  ];

  if (!allowedTypes.includes(file.type)) {
    throw new Error("Unsupported file format.");
  }

  const isVideo = file.type.startsWith("video/");

  const maxSize = isVideo
    ? 100 * 1024 * 1024
    : 10 * 1024 * 1024;

  if (file.size > maxSize) {
    throw new Error(
      isVideo
        ? "Video must be 100 MB or smaller."
        : "Image must be 10 MB or smaller."
    );
  }

  const blob = await upload(file.name, file, {
    access: "public",
    handleUploadUrl: "/api/upload",
    contentType: file.type,
    multipart: isVideo,
    clientPayload: JSON.stringify({
      contentType: file.type,
    }),
  });

  return blob.url;
}

export default function ServicesPage() {
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<ServiceForm>(emptyForm);
  const [error, setError] = useState("");
  const [uploadMessage, setUploadMessage] = useState("");

  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");

  async function loadServices() {
    try {
      setLoading(true);

      const response = await fetch("/api/services");
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Unable to load services.");
      }

      setServices(data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load services."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadServices();
  }, []);

  useEffect(() => {
    if (!showForm) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [showForm]);

  function openAddForm() {
    setEditingId(null);
    setForm(emptyForm);
    setError("");
    setUploadMessage("");
    setShowForm(true);
  }

  function openEditForm(service: Service) {
    setEditingId(service.id);

    setForm({
      name: service.name,
      category: service.category,
      description: service.description || "",
      price: service.price?.toString() || "",
      image: service.image || "",
      galleryImages: service.galleryImages || [],
      videoUrl: service.videoUrl || "",
      features: service.features.join(", "),
      isActive: service.isActive,
      sortOrder: service.sortOrder.toString(),
    });

    setError("");
    setUploadMessage("");
    setShowForm(true);
  }

  async function handleMainImageUpload(
    event: ChangeEvent<HTMLInputElement>
  ) {
    const file = event.target.files?.[0];

    if (!file) return;

    try {
      setUploading(true);
      setError("");
      setUploadMessage("Uploading main image...");

      const url = await uploadFile(file);

      setForm((current) => ({
        ...current,
        image: url,
      }));

      setUploadMessage("Main image uploaded successfully.");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Image upload failed."
      );
      setUploadMessage("");
    } finally {
      setUploading(false);
      event.target.value = "";
    }
  }

  async function handleGalleryUpload(
    event: ChangeEvent<HTMLInputElement>
  ) {
    const files = Array.from(event.target.files || []);

    if (!files.length) return;

    try {
      setUploading(true);
      setError("");
      setUploadMessage("Uploading gallery images...");

      const uploadedUrls: string[] = [];

      for (const file of files) {
        const url = await uploadFile(file);
        uploadedUrls.push(url);
      }

      setForm((current) => ({
        ...current,
        galleryImages: [...current.galleryImages, ...uploadedUrls],
      }));

      setUploadMessage(
        `${uploadedUrls.length} gallery image(s) uploaded.`
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Gallery upload failed."
      );
      setUploadMessage("");
    } finally {
      setUploading(false);
      event.target.value = "";
    }
  }

  async function handleVideoUpload(
    event: ChangeEvent<HTMLInputElement>
  ) {
    const file = event.target.files?.[0];

    if (!file) return;

    try {
      setUploading(true);
      setError("");
      setUploadMessage("Uploading video...");

      const url = await uploadFile(file);

      setForm((current) => ({
        ...current,
        videoUrl: url,
      }));

      setUploadMessage("Video uploaded successfully.");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Video upload failed."
      );
      setUploadMessage("");
    } finally {
      setUploading(false);
      event.target.value = "";
    }
  }

  function removeGalleryImage(index: number) {
    setForm((current) => ({
      ...current,
      galleryImages: current.galleryImages.filter(
        (_, i) => i !== index
      ),
    }));
  }

  async function saveService(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setSaving(true);
    setError("");

    const payload = {
      name: form.name.trim(),
      category: form.category,
      description: form.description.trim() || null,
      price: form.price === "" ? null : Number(form.price),
      image: form.image.trim() || null,
      galleryImages: form.galleryImages,
      videoUrl: form.videoUrl.trim() || null,
      features: form.features
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean),
      isActive: form.isActive,
      sortOrder: Number(form.sortOrder),
    };

    try {
      const response = await fetch("/api/services", {
        method: editingId ? "PATCH" : "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(
          editingId ? { id: editingId, ...payload } : payload
        ),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Unable to save service.");
      }

      setShowForm(false);
      setForm(emptyForm);
      setEditingId(null);

      await loadServices();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to save service."
      );
    } finally {
      setSaving(false);
    }
  }

  async function deleteService(id: string) {
    if (
      !window.confirm("Are you sure you want to delete this service?")
    ) {
      return;
    }

    try {
      const response = await fetch("/api/services", {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ id }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Unable to delete service.");
      }

      await loadServices();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to delete service."
      );
    }
  }

  const activeCount = services.filter(
    (service) => service.isActive
  ).length;

  const inactiveCount = services.length - activeCount;

  const filteredServices = services.filter((service) => {
    const query = searchTerm.trim().toLowerCase();

    const matchesSearch =
      service.name.toLowerCase().includes(query) ||
      (service.description || "").toLowerCase().includes(query);

    const matchesCategory =
      categoryFilter === "all" ||
      service.category.toLowerCase() === categoryFilter;

    const matchesStatus =
      statusFilter === "all" ||
      (statusFilter === "active"
        ? service.isActive
        : !service.isActive);

    return matchesSearch && matchesCategory && matchesStatus;
  });

  const embedUrl = getVideoEmbedUrl(form.videoUrl);

  return (
    <div className="mm-service-page">

      <style>{servicePageStyles}</style>

      {/* PAGE HEADER */}

      <header className="mm-service-header">
        <div>
          <h2>Service catalogue</h2>

          <p>
            Manage your experiences, images and promotional videos.
          </p>
        </div>

        <button
          type="button"
          className="mm-service-add"
          onClick={openAddForm}
        >
          <Plus size={19} />
          Add New Service
        </button>
      </header>

      {error && !showForm && (
        <p role="alert" className="mm-service-error">
          {error}
        </p>
      )}

      {/* STATISTICS */}

      <section
        className="mm-service-stats"
        aria-label="Service statistics"
      >
        {[
          {
            label: "Total Services",
            value: services.length,
            icon: Package,
            color: "#481b2b",
            background: "#ddcdb5",
          },
          {
            label: "Active Services",
            value: activeCount,
            icon: CheckCircle2,
            color: "#28804e",
            background: "#b9ddbe",
          },
          {
            label: "Inactive Services",
            value: inactiveCount,
            icon: EyeOff,
            color: "#b34c4c",
            background: "#edbbbb",
          },
        ].map((stat) => {
          const Icon = stat.icon;

          return (
            <div className="mm-service-stat" key={stat.label}>
              <div
                className="mm-service-stat-icon"
                style={{
                  color: stat.color,
                  background: stat.background,
                }}
              >
                <Icon size={23} />
              </div>

              <div className="mm-service-stat-info">
                <p>{stat.label}</p>

                <strong style={{ color: stat.color }}>
                  {loading ? "—" : stat.value}
                </strong>
              </div>
            </div>
          );
        })}
      </section>

      {/* SEARCH AND FILTERS */}

      <section
        className="mm-service-toolbar"
        aria-label="Search and filters"
      >
        <div className="mm-service-toolbar-heading">
          <h3>All Services</h3>

          <span>
            {loading
              ? "Loading..."
              : `${filteredServices.length} of ${services.length} services`}
          </span>
        </div>

        <div className="mm-service-search">
          <Search size={18} />

          <input
            type="search"
            placeholder="Search services..."
            aria-label="Search services"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <div className="mm-service-filters">
          <div
            className="mm-service-filter-group"
            role="group"
            aria-label="Filter by category"
          >
            {[
              { label: "All Categories", value: "all" },
              { label: "Games", value: "games" },
              { label: "Photos", value: "photos" },
              { label: "Gifts", value: "gifts" },
            ].map((category) => (
              <button
                type="button"
                key={category.value}
                aria-pressed={categoryFilter === category.value}
                className={`mm-service-filter ${
                  categoryFilter === category.value
                    ? "is-selected"
                    : ""
                }`}
                onClick={() => setCategoryFilter(category.value)}
              >
                {category.label}
              </button>
            ))}
          </div>

          <div
            className="mm-service-filter-group"
            role="group"
            aria-label="Filter by status"
          >
            {[
              { label: "All", value: "all" },
              { label: "Active", value: "active" },
              { label: "Inactive", value: "inactive" },
            ].map((status) => (
              <button
                type="button"
                key={status.value}
                aria-pressed={statusFilter === status.value}
                className={`mm-service-filter ${
                  statusFilter === status.value
                    ? "is-selected"
                    : ""
                }`}
                onClick={() => setStatusFilter(status.value)}
              >
                {status.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* SERVICE CARDS */}

      {loading ? (
        <div className="mm-service-empty" role="status">
          <Loader2 size={26} className="mm-service-spinner" />
          <p>Loading services...</p>
        </div>
      ) : services.length === 0 ? (
        <div className="mm-service-empty">
          <Package size={36} />
          <h3>No services added yet</h3>

          <button
            type="button"
            className="mm-service-add"
            onClick={openAddForm}
          >
            <Plus size={17} />
            Add Your First Service
          </button>
        </div>
      ) : filteredServices.length === 0 ? (
        <div className="mm-service-empty">
          <Search size={32} />
          <h3>No matching services</h3>

          <button
            type="button"
            className="mm-service-add"
            onClick={() => {
              setSearchTerm("");
              setCategoryFilter("all");
              setStatusFilter("all");
            }}
          >
            Clear Filters
          </button>
        </div>
      ) : (
        <section
          className="mm-service-grid"
          aria-label="Service catalogue"
        >
          {filteredServices.map((service) => (
            <article className="mm-service-card" key={service.id}>

              <div className="mm-service-image">
                {service.image ? (
                  <img
                    src={service.image}
                    alt={service.name}
                    loading="lazy"
                  />
                ) : (
                  <div className="mm-service-placeholder">
                    <Images size={35} />
                    <span>No image added</span>
                  </div>
                )}

                <span
                  className={`mm-service-status ${
                    service.isActive
                      ? "is-active"
                      : "is-inactive"
                  }`}
                >
                  <span />
                  {service.isActive ? "Active" : "Inactive"}
                </span>
              </div>

              <div className="mm-service-content">

                <span className="mm-service-category">
                  {service.category}
                </span>

                <h3>{service.name}</h3>

                {service.description && (
                  <p className="mm-service-description">
                    {service.description}
                  </p>
                )}

                <div className="mm-service-price">
                  {service.price === null
                    ? "Price on request"
                    : new Intl.NumberFormat("en-IN", {
                        style: "currency",
                        currency: "INR",
                        minimumFractionDigits: 0,
                        maximumFractionDigits: 2,
                      }).format(service.price)}
                </div>

                <div className="mm-service-media-info">
                  {service.galleryImages?.length > 0 && (
                    <span>
                      <Images size={15} />
                      {service.galleryImages.length} photos
                    </span>
                  )}

                  {service.videoUrl && (
                    <span>
                      <Video size={15} />
                      Video added
                    </span>
                  )}
                </div>

                <div className="mm-service-actions">
                  <button
                    type="button"
                    className="mm-service-edit"
                    onClick={() => openEditForm(service)}
                  >
                    <Pencil size={16} />
                    Edit Service
                  </button>

                  <button
                    type="button"
                    className="mm-service-delete"
                    title={`Delete ${service.name}`}
                    aria-label={`Delete ${service.name}`}
                    onClick={() => deleteService(service.id)}
                  >
                    <Trash2 size={17} />
                  </button>
                </div>

              </div>
            </article>
          ))}
        </section>
      )}

      {/* ADD / EDIT SERVICE POPUP */}

      {showForm && (
        <div
          onClick={(event) => {
            if (
              event.target === event.currentTarget &&
              !saving &&
              !uploading
            ) {
              setShowForm(false);
            }
          }}
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(30, 20, 18, 0.65)",
            zIndex: 1000,
            display: "flex",
            alignItems: "flex-start",
            justifyContent: "center",
            padding: 16,
            overflowY: "auto",
            overscrollBehavior: "contain",
          }}
        >
          <div
            data-lenis-prevent
            style={{
              background: "var(--page-bg)",
              width: "100%",
              maxWidth: 1000,
              maxHeight: "calc(100dvh - 32px)",
              overflowY: "auto",
              overscrollBehavior: "contain",
              WebkitOverflowScrolling: "touch",
              flexShrink: 0,
              borderRadius: 16,
              boxShadow: "0 24px 80px rgba(0,0,0,.25)",
            }}
          >

            {/* POPUP HEADER */}

            <div
              style={{
                position: "sticky",
                top: 0,
                zIndex: 2,
                background: "var(--page-bg)",
                padding: "22px 28px",
                borderBottom: "1px solid #e9ddd4",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                gap: 16,
              }}
            >
              <div>
                <p
                  style={{
                    color: "#98766b",
                    fontSize: 11,
                    letterSpacing: 2,
                    marginBottom: 5,
                  }}
                >
                  MEMORY MAKERS / SERVICE MANAGEMENT
                </p>

                <h2
                  style={{
                    color: "#482b29",
                    fontSize: 23,
                    margin: 0,
                  }}
                >
                  {editingId ? "Edit Service" : "Create New Service"}
                </h2>
              </div>

              <button
                type="button"
                onClick={() => setShowForm(false)}
                disabled={saving || uploading}
                style={{
                  border: "1px solid #e5d8cf",
                  background: "#fff",
                  color: "#70443e",
                  borderRadius: 8,
                  padding: 9,
                  cursor: "pointer",
                }}
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={saveService} style={{ padding: 26 }}>

              {/* BASIC INFORMATION */}

              <div style={sectionStyle}>
                <h3
                  style={{
                    color: "#542f2c",
                    margin: "0 0 5px",
                    fontSize: 17,
                  }}
                >
                  01. Basic Information
                </h3>

                <p
                  style={{
                    color: "#927d73",
                    fontSize: 12,
                    margin: "0 0 20px",
                  }}
                >
                  Add the main details customers will see.
                </p>

                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns:
                      "repeat(auto-fit, minmax(230px, 1fr))",
                    gap: 18,
                  }}
                >
                  <div>
                    <label style={labelStyle}>Service Name *</label>

                    <input
                      required
                      value={form.name}
                      onChange={(e) =>
                        setForm({ ...form, name: e.target.value })
                      }
                      style={inputStyle}
                      placeholder="Enter service name"
                    />
                  </div>

                  <div>
                    <label style={labelStyle}>Category *</label>

                    <select
                      required
                      value={form.category}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          category: e.target.value,
                        })
                      }
                      style={inputStyle}
                    >
                      <option value="games">Games</option>
                      <option value="photos">Photos</option>
                      <option value="gifts">Gifts</option>
                    </select>
                  </div>

                  <div>
                    <label style={labelStyle}>Price (₹)</label>

                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={form.price}
                      onChange={(e) =>
                        setForm({ ...form, price: e.target.value })
                      }
                      style={inputStyle}
                      placeholder="Enter price"
                    />
                  </div>
                </div>

                <div style={{ marginTop: 18 }}>
                  <label style={labelStyle}>Service Description</label>

                  <textarea
                    rows={4}
                    value={form.description}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        description: e.target.value,
                      })
                    }
                    style={{
                      ...inputStyle,
                      resize: "vertical",
                    }}
                    placeholder="Write a description of this experience..."
                  />
                </div>
              </div>

              {/* MAIN SERVICE IMAGE */}

              <div style={sectionStyle}>
                <h3
                  style={{
                    color: "#542f2c",
                    margin: "0 0 5px",
                    fontSize: 17,
                  }}
                >
                  02. Main Service Image
                </h3>

                <p
                  style={{
                    color: "#927d73",
                    fontSize: 12,
                    margin: "0 0 18px",
                  }}
                >
                  Upload the main image that represents this service.
                </p>

                <label
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 9,
                    minHeight: 150,
                    border: "2px dashed #d9c5b9",
                    borderRadius: 10,
                    background: "#fcf9f6",
                    cursor: uploading ? "wait" : "pointer",
                    color: "#805d54",
                    textAlign: "center",
                    padding: 18,
                  }}
                >
                  <ImagePlus size={28} />

                  <strong style={{ fontSize: 14 }}>
                    Choose Main Image
                  </strong>

                  <span style={{ fontSize: 12 }}>
                    JPG, PNG, WEBP or GIF · Maximum 10 MB
                  </span>

                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/gif"
                    onChange={handleMainImageUpload}
                    disabled={uploading}
                    hidden
                  />
                </label>

                {form.image && (
                  <div
                    style={{
                      marginTop: 16,
                      position: "relative",
                      width: "fit-content",
                    }}
                  >
                    <img
                      src={form.image}
                      alt="Main service preview"
                      style={{
                        width: 220,
                        height: 145,
                        objectFit: "cover",
                        borderRadius: 9,
                        border: "1px solid #e4d7ce",
                      }}
                    />

                    <button
                      type="button"
                      onClick={() =>
                        setForm({ ...form, image: "" })
                      }
                      style={{
                        position: "absolute",
                        top: 7,
                        right: 7,
                        background: "#fff",
                        color: "#a12d3a",
                        border: 0,
                        borderRadius: 20,
                        padding: 6,
                        cursor: "pointer",
                      }}
                    >
                      <X size={15} />
                    </button>
                  </div>
                )}

                <div style={{ marginTop: 18 }}>
                  <label style={labelStyle}>
                    Or paste an image URL
                  </label>

                  <input
                    value={form.image}
                    onChange={(e) =>
                      setForm({ ...form, image: e.target.value })
                    }
                    style={inputStyle}
                    placeholder="https://example.com/image.jpg"
                  />
                </div>
              </div>

              {/* IMAGE GALLERY */}

              <div style={sectionStyle}>
                <h3
                  style={{
                    color: "#542f2c",
                    margin: "0 0 5px",
                    fontSize: 17,
                  }}
                >
                  03. Image Gallery
                </h3>

                <p
                  style={{
                    color: "#927d73",
                    fontSize: 12,
                    margin: "0 0 18px",
                  }}
                >
                  Add more photos to showcase this service.
                </p>

                <label
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 9,
                    padding: "12px 17px",
                    border: "1px solid #d9c5b9",
                    borderRadius: 8,
                    background: "#fcf9f6",
                    color: "#70443e",
                    cursor: "pointer",
                    fontSize: 13,
                    fontWeight: 600,
                  }}
                >
                  <Upload size={17} />
                  Upload Gallery Images

                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/gif"
                    multiple
                    onChange={handleGalleryUpload}
                    disabled={uploading}
                    hidden
                  />
                </label>

                {form.galleryImages.length > 0 && (
                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns:
                        "repeat(auto-fill, minmax(115px, 1fr))",
                      gap: 12,
                      marginTop: 18,
                    }}
                  >
                    {form.galleryImages.map((url, index) => (
                      <div
                        key={`${url}-${index}`}
                        style={{ position: "relative" }}
                      >
                        <img
                          src={url}
                          alt={`Gallery image ${index + 1}`}
                          style={{
                            width: "100%",
                            height: 100,
                            objectFit: "cover",
                            borderRadius: 8,
                          }}
                        />

                        <button
                          type="button"
                          onClick={() => removeGalleryImage(index)}
                          style={{
                            position: "absolute",
                            top: 5,
                            right: 5,
                            border: 0,
                            borderRadius: 20,
                            padding: 5,
                            background: "#fff",
                            color: "#a12d3a",
                            cursor: "pointer",
                          }}
                        >
                          <X size={14} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* DEMO VIDEO */}

              <div style={sectionStyle}>
                <h3
                  style={{
                    color: "#542f2c",
                    margin: "0 0 5px",
                    fontSize: 17,
                  }}
                >
                  04. Demo Video
                </h3>

                <p
                  style={{
                    color: "#927d73",
                    fontSize: 12,
                    margin: "0 0 18px",
                  }}
                >
                  Upload a video or paste a YouTube, Vimeo or direct
                  video URL.
                </p>

                <label
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 10,
                    padding: 18,
                    border: "2px dashed #d9c5b9",
                    borderRadius: 10,
                    background: "#fcf9f6",
                    color: "#805d54",
                    cursor: uploading ? "wait" : "pointer",
                  }}
                >
                  <Video size={23} />

                  <span style={{ fontSize: 14, fontWeight: 600 }}>
                    Upload Demo Video
                  </span>

                  <span style={{ fontSize: 12 }}>
                    MP4 or WEBM · Maximum 100 MB
                  </span>

                  <input
                    type="file"
                    accept="video/mp4,video/webm"
                    onChange={handleVideoUpload}
                    disabled={uploading}
                    hidden
                  />
                </label>

                <div
                  style={{
                    margin: "18px 0",
                    textAlign: "center",
                    color: "#a28c81",
                    fontSize: 12,
                  }}
                >
                  — OR USE A VIDEO LINK —
                </div>

                <label style={labelStyle}>Video URL</label>

                <div style={{ position: "relative" }}>
                  <LinkIcon
                    size={17}
                    style={{
                      position: "absolute",
                      left: 13,
                      top: 13,
                      color: "#98766b",
                    }}
                  />

                  <input
                    value={form.videoUrl}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        videoUrl: e.target.value,
                      })
                    }
                    style={{
                      ...inputStyle,
                      paddingLeft: 40,
                    }}
                    placeholder="Paste YouTube, Vimeo or direct video URL"
                  />
                </div>

                {form.videoUrl && (
                  <div style={{ marginTop: 18 }}>
                    <p style={{ ...labelStyle, marginBottom: 10 }}>
                      Video Preview
                    </p>

                    {embedUrl ? (
                      <iframe
                        src={embedUrl}
                        title="Service video preview"
                        style={{
                          width: "100%",
                          maxWidth: 560,
                          aspectRatio: "16 / 9",
                          border: 0,
                          borderRadius: 10,
                          background: "#211816",
                        }}
                        allowFullScreen
                      />
                    ) : (
                      <video
                        src={form.videoUrl}
                        controls
                        style={{
                          width: "100%",
                          maxWidth: 560,
                          aspectRatio: "16 / 9",
                          borderRadius: 10,
                          background: "#211816",
                        }}
                      />
                    )}

                    <button
                      type="button"
                      onClick={() =>
                        setForm({ ...form, videoUrl: "" })
                      }
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 6,
                        marginTop: 10,
                        border: 0,
                        background: "none",
                        color: "#a12d3a",
                        cursor: "pointer",
                        fontSize: 12,
                      }}
                    >
                      <X size={14} />
                      Remove video
                    </button>
                  </div>
                )}
              </div>

              {/* SERVICE FEATURES */}

              <div style={sectionStyle}>
                <h3
                  style={{
                    color: "#542f2c",
                    margin: "0 0 5px",
                    fontSize: 17,
                  }}
                >
                  05. Features
                </h3>

                <p
                  style={{
                    color: "#927d73",
                    fontSize: 12,
                    margin: "0 0 18px",
                  }}
                >
                  Enter features separated by commas.
                </p>

                <label style={labelStyle}>
                  Service Features
                </label>

                <textarea
                  rows={3}
                  value={form.features}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      features: e.target.value,
                    })
                  }
                  style={{
                    ...inputStyle,
                    resize: "vertical",
                  }}
                  placeholder="Example: Fun, Interactive, Family friendly"
                />
              </div>

              {/* DISPLAY SETTINGS */}

              <div style={sectionStyle}>
                <h3
                  style={{
                    color: "#542f2c",
                    margin: "0 0 15px",
                    fontSize: 17,
                  }}
                >
                  06. Display Settings
                </h3>

                <label
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 11,
                    color: "#59413b",
                    fontSize: 14,
                    cursor: "pointer",
                  }}
                >
                  <input
                    type="checkbox"
                    checked={form.isActive}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        isActive: e.target.checked,
                      })
                    }
                    style={{
                      width: 17,
                      height: 17,
                      accentColor: "#713b3b",
                    }}
                  />

                  <span>
                    <strong>Active Service</strong>

                    <span
                      style={{
                        display: "block",
                        color: "#927d73",
                        fontSize: 12,
                        marginTop: 3,
                      }}
                    >
                      Active services can be displayed on your
                      public website.
                    </span>
                  </span>
                </label>
              </div>

              {uploadMessage && (
                <p
                  style={{
                    color: "#557b54",
                    fontSize: 13,
                    marginBottom: 12,
                  }}
                >
                  {uploadMessage}
                </p>
              )}

              {error && (
                <p
                  style={{
                    color: "#a12d3a",
                    fontSize: 13,
                    marginBottom: 12,
                  }}
                >
                  {error}
                </p>
              )}

              {/* SAVE AND CANCEL BUTTONS */}

              <div
                style={{
                  display: "flex",
                  justifyContent: "flex-end",
                  gap: 12,
                  flexWrap: "wrap",
                  paddingTop: 8,
                }}
              >
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  disabled={saving || uploading}
                  style={{
                    padding: "12px 22px",
                    border: "1px solid #d9c5b9",
                    borderRadius: 8,
                    background: "#fff",
                    color: "#70443e",
                    cursor: "pointer",
                  }}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving || uploading}
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 9,
                    padding: "12px 24px",
                    border: 0,
                    borderRadius: 8,
                    background: "#713b3b",
                    color: "#fff",
                    fontWeight: 600,
                    cursor:
                      saving || uploading
                        ? "not-allowed"
                        : "pointer",
                    opacity: saving || uploading ? 0.7 : 1,
                  }}
                >
                  {saving ? (
                    <Loader2 size={17} />
                  ) : (
                    <Save size={17} />
                  )}

                  {saving
                    ? "Saving..."
                    : editingId
                    ? "Update Service"
                    : "Save Service"}
                </button>
              </div>

              {uploading && (
                <p
                  style={{
                    textAlign: "right",
                    color: "#805d54",
                    fontSize: 12,
                    marginTop: 12,
                  }}
                >
                  Please wait. Your file is uploading...
                </p>
              )}

            </form>
          </div>
        </div>
      )}
    </div>
  );
}

/* COMPLETE SERVICE CATALOGUE STYLING */

const servicePageStyles = `

.mm-service-page {
  padding: 30px 0;
  min-width: 0;
  color: #481b2b;
}

/* HEADER */

.mm-service-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 20px;
  margin-bottom: 26px;
}

.mm-service-header h2 {
  font-family: "Playfair Display", serif;
  font-size: 32px;
  font-weight: 500;
  margin-bottom: 9px;
}

.mm-service-header p {
  color: #806b60;
  font-size: 13px;
  line-height: 1.6;
}

.mm-service-add {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 9px;
  background: #481b2b;
  color: #e8dcc7;
  border: 0;
  border-radius: 8px;
  padding: 15px 21px;
  font: inherit;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.25s ease;
}

.mm-service-add:hover {
  background: #713b4d;
}

/* STATISTICS */

.mm-service-stats {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 18px;
  margin-bottom: 26px;
}

.mm-service-stat {
  display: flex;
  align-items: center;
  gap: 17px;
  background: #e8dcc7;
  border: 1px solid #cdbda6;
  border-radius: 12px;
  padding: 22px;
  min-width: 0;
}

.mm-service-stat-icon {
  width: 52px;
  height: 52px;
  display: grid;
  place-items: center;
  border-radius: 11px;
  flex-shrink: 0;
}

.mm-service-stat-info {
  min-width: 0;
}

.mm-service-stat p {
  font-size: 12px;
  color: #735e55;
  margin-bottom: 6px;
}

.mm-service-stat strong {
  font-size: 30px;
  font-weight: 600;
}

/* TOOLBAR */

.mm-service-toolbar {
  background: #e8dcc7;
  border: 1px solid #cdbda6;
  border-radius: 12px;
  padding: 22px;
  margin-bottom: 24px;
}

.mm-service-toolbar-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 18px;
}

.mm-service-toolbar-heading h3 {
  font-family: "Playfair Display", serif;
  font-size: 23px;
  font-weight: 500;
}

.mm-service-toolbar-heading > span {
  font-size: 12px;
  color: #735e55;
}

.mm-service-search {
  display: flex;
  align-items: center;
  gap: 12px;
  background: #f1e6d5;
  border: 1px solid #cebea6;
  padding: 12px 15px;
  border-radius: 8px;
  color: #806b60;
}

.mm-service-search input {
  flex: 1;
  width: 100%;
  min-width: 0;
  border: 0;
  background: transparent;
  color: #481b2b;
  font: inherit;
  font-size: 13px;
  outline: none;
}

.mm-service-search:focus-within {
  border-color: #713b4d;
}

/* FILTERS */

.mm-service-filters {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 15px;
  margin-top: 18px;
}

.mm-service-filter-group {
  display: flex;
  flex-wrap: wrap;
  gap: 7px;
}

.mm-service-filter {
  background: transparent;
  color: #713b4d;
  border: 1px solid #cdbda6;
  border-radius: 20px;
  padding: 8px 13px;
  font: inherit;
  font-size: 11px;
  cursor: pointer;
  transition: background 0.2s ease;
}

.mm-service-filter:hover {
  background: #ddcdb5;
}

.mm-service-filter.is-selected {
  background: #481b2b;
  border-color: #481b2b;
  color: #e8dcc7;
}

/* SERVICE CARD GRID */

.mm-service-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 22px;
}

.mm-service-card {
  min-width: 0;
  display: flex;
  flex-direction: column;
  background: #e8dcc7;
  border: 1px solid #cdbda6;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 5px 16px rgba(72, 27, 43, 0.05);
  transition:
    box-shadow 0.3s ease,
    transform 0.3s ease;
}

.mm-service-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 12px 26px rgba(72, 27, 43, 0.11);
}

/* IMAGE */

.mm-service-image {
  aspect-ratio: 16 / 10;
  position: relative;
  overflow: hidden;
  background: #d2c1a7;
}

.mm-service-image img {
  width: 100%;
  height: 100%;
  display: block;
  object-fit: cover;
  transition: transform 0.5s ease;
}

.mm-service-card:hover .mm-service-image img {
  transform: scale(1.04);
}

.mm-service-placeholder {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
  color: #735e55;
  font-size: 12px;
}

/* STATUS */

.mm-service-status {
  position: absolute;
  top: 12px;
  right: 12px;
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 7px 11px;
  border-radius: 20px;
  font-size: 11px;
  font-weight: 600;
}

.mm-service-status > span {
  width: 7px;
  height: 7px;
  background: currentColor;
  border-radius: 50%;
}

.mm-service-status.is-active {
  color: #205d36;
  background: #b9ddbe;
}

.mm-service-status.is-inactive {
  color: #943535;
  background: #edbbbb;
}

/* SERVICE CONTENT */

.mm-service-content {
  display: flex;
  flex-direction: column;
  flex: 1;
  min-width: 0;
  padding: 19px;
}

.mm-service-category {
  align-self: flex-start;
  background: #ddcdb5;
  color: #713b4d;
  text-transform: capitalize;
  padding: 5px 10px;
  font-size: 10px;
  font-weight: 600;
  border-radius: 5px;
  margin-bottom: 11px;
}

.mm-service-content h3 {
  font-family: "Playfair Display", serif;
  font-size: 21px;
  font-weight: 500;
  line-height: 1.35;
  overflow-wrap: anywhere;
}

.mm-service-description {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  color: #735e55;
  font-size: 12px;
  line-height: 1.6;
  margin-top: 9px;
  overflow-wrap: anywhere;
}

.mm-service-price {
  color: #481b2b;
  font-size: 17px;
  font-weight: 600;
  margin-top: 14px;
}

.mm-service-media-info {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  color: #735e55;
  margin-top: 13px;
  margin-bottom: 18px;
  font-size: 11px;
}

.mm-service-media-info > span {
  display: flex;
  align-items: center;
  gap: 6px;
}

/* ACTION BUTTONS */

.mm-service-actions {
  display: flex;
  gap: 10px;
  border-top: 1px solid #cdbda6;
  padding-top: 16px;
  margin-top: auto;
}

.mm-service-edit,
.mm-service-delete {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 8px;
  padding: 11px 13px;
  border: 0;
  font: inherit;
  font-size: 12px;
  border-radius: 7px;
  cursor: pointer;
  transition: background 0.2s ease;
}

.mm-service-edit {
  flex: 1;
  color: #e8dcc7;
  background: #481b2b;
}

.mm-service-edit:hover {
  background: #713b4d;
}

.mm-service-delete {
  background: #edcdca;
  color: #a12d3a;
}

.mm-service-delete:hover {
  background: #e8b5b0;
}

.mm-service-page button:focus-visible {
  outline: 2px solid #713b4d;
  outline-offset: 3px;
}

/* LOADING AND EMPTY STATES */

.mm-service-empty {
  min-height: 230px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 15px;
  background: #e8dcc7;
  border: 1px solid #cdbda6;
  border-radius: 12px;
  color: #735e55;
}

.mm-service-error {
  background: #edbbbb;
  color: #943535;
  padding: 14px;
  border-radius: 8px;
  margin-bottom: 20px;
}

.mm-service-spinner {
  animation: mm-service-spin 0.8s linear infinite;
}

@keyframes mm-service-spin {
  to {
    transform: rotate(360deg);
  }
}

/* RESPONSIVE DESIGN */

@media (max-width: 1200px) {
  .mm-service-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 1050px) {
  .mm-service-stat {
    padding: 15px;
    gap: 10px;
  }

  .mm-service-stat-icon {
    width: 42px;
    height: 42px;
  }
}

@media (max-width: 760px) {
  .mm-service-stats {
    grid-template-columns: minmax(0, 1fr);
    gap: 10px;
  }

  .mm-service-grid {
    gap: 15px;
  }
}

@media (max-width: 550px) {
  .mm-service-grid {
    grid-template-columns: minmax(0, 1fr);
  }

  .mm-service-header h2 {
    font-size: 27px;
  }

  .mm-service-toolbar {
    padding: 16px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .mm-service-card,
  .mm-service-image img {
    transition: none;
    transform: none;
  }

  .mm-service-card:hover,
  .mm-service-card:hover .mm-service-image img {
    transform: none;
  }

  .mm-service-spinner {
    animation: none;
  }
}

`;