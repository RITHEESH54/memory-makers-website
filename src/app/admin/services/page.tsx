
"use client";

import { useEffect, useState, type FormEvent, type ChangeEvent } from "react";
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
  background: "#fff",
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
  const formData = new FormData();
  formData.append("file", file);

  const response = await fetch("/api/upload", {
    method: "POST",
    body: formData,
  });

  const data = await response.json();

  if (!response.ok || !data.url) {
    throw new Error(data.error || data.message || "File upload failed.");
  }

  return data.url;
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
      setError(err instanceof Error ? err.message : "Unable to load services.");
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

      setForm((current) => ({ ...current, image: url }));
      setUploadMessage("Main image uploaded successfully.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Image upload failed.");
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

      setUploadMessage(`${uploadedUrls.length} gallery image(s) uploaded.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gallery upload failed.");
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

      setForm((current) => ({ ...current, videoUrl: url }));
      setUploadMessage("Video uploaded successfully.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Video upload failed.");
      setUploadMessage("");
    } finally {
      setUploading(false);
      event.target.value = "";
    }
  }

  function removeGalleryImage(index: number) {
    setForm((current) => ({
      ...current,
      galleryImages: current.galleryImages.filter((_, i) => i !== index),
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
        headers: { "Content-Type": "application/json" },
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
      setError(err instanceof Error ? err.message : "Unable to save service.");
    } finally {
      setSaving(false);
    }
  }

  async function deleteService(id: string) {
    if (!window.confirm("Are you sure you want to delete this service?")) {
      return;
    }

    try {
      const response = await fetch("/api/services", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Unable to delete service.");
      }

      await loadServices();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to delete service.");
    }
  }

  const activeCount = services.filter((service) => service.isActive).length;
  const inactiveCount = services.length - activeCount;
  const embedUrl = getVideoEmbedUrl(form.videoUrl);

  return (
    <div>
      <div
        className="admin-welcome"
        style={{
          alignItems: "center",
          flexWrap: "wrap",
          gap: 16,
        }}
      >
        <div>
          <p className="admin-eyebrow">MANAGE YOUR OFFERINGS</p>
          <h1>Services</h1>
          <p>Manage your experiences, images and promotional videos.</p>
        </div>

        <button className="admin-add-button" onClick={openAddForm}>
          <Plus size={17} /> Add New Service
        </button>
      </div>

      {error && !showForm && (
        <p style={{ color: "#a12d3a", margin: "16px 0" }}>{error}</p>
      )}

      <div className="admin-stats">
        <div className="admin-stat-card">
          <p>Total Services</p>
          <h2>{services.length}</h2>
        </div>

        <div className="admin-stat-card">
          <p>Active Services</p>
          <h2>{activeCount}</h2>
        </div>

        <div className="admin-stat-card">
          <p>Inactive Services</p>
          <h2>{inactiveCount}</h2>
        </div>
      </div>

      <section className="admin-panel" style={{ marginTop: 24 }}>
        <div className="admin-panel-heading">
          <h2>All Services</h2>
          <span>{services.length} services</span>
        </div>

        {loading ? (
          <p style={{ padding: 24 }}>Loading services...</p>
        ) : services.length === 0 ? (
          <div className="admin-empty-state">
            <p>No services added yet.</p>
            <button className="admin-add-button" onClick={openAddForm}>
              <Plus size={16} /> Add Your First Service
            </button>
          </div>
        ) : (
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr>
                  {["Service", "Category", "Price", "Status", "Actions"].map(
                    (heading) => (
                      <th
                        key={heading}
                        style={{
                          textAlign: "left",
                          padding: 14,
                          borderBottom: "1px solid #eadfda",
                          color: "#765c57",
                          fontSize: 13,
                          whiteSpace: "nowrap",
                        }}
                      >
                        {heading}
                      </th>
                    )
                  )}
                </tr>
              </thead>

              <tbody>
                {services.map((service) => (
                  <tr key={service.id}>
                    <td
                      style={{
                        padding: 14,
                        borderBottom: "1px solid #eee5e0",
                        minWidth: 220,
                      }}
                    >
                      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                        {service.image ? (
                          <img
                            src={service.image}
                            alt={service.name}
                            style={{
                              width: 54,
                              height: 48,
                              objectFit: "cover",
                              borderRadius: 7,
                            }}
                          />
                        ) : (
                          <div
                            style={{
                              width: 54,
                              height: 48,
                              background: "#f3eae3",
                              borderRadius: 7,
                              display: "grid",
                              placeItems: "center",
                              color: "#98766b",
                            }}
                          >
                            <Images size={20} />
                          </div>
                        )}

                        <div>
                          <strong>{service.name}</strong>
                          {service.videoUrl && (
                            <p style={{ fontSize: 11, color: "#98766b", marginTop: 4 }}>
                              <Video size={12} style={{ verticalAlign: "middle" }} /> Video added
                            </p>
                          )}
                        </div>
                      </div>
                    </td>

                    <td style={{ padding: 14, borderBottom: "1px solid #eee5e0" }}>
                      {service.category}
                    </td>

                    <td style={{ padding: 14, borderBottom: "1px solid #eee5e0" }}>
                      {service.price === null ? "—" : `₹${service.price}`}
                    </td>

                    <td style={{ padding: 14, borderBottom: "1px solid #eee5e0" }}>
                      <span
                        style={{
                          display: "inline-block",
                          padding: "5px 10px",
                          borderRadius: 20,
                          fontSize: 12,
                          background: service.isActive ? "#e8f3e9" : "#f5e9e7",
                          color: service.isActive ? "#326b3b" : "#a12d3a",
                        }}
                      >
                        {service.isActive ? "Active" : "Inactive"}
                      </span>
                    </td>

                    <td style={{ padding: 14, borderBottom: "1px solid #eee5e0" }}>
                      <div style={{ display: "flex", gap: 12 }}>
                        <button
                          type="button"
                          title="Edit service"
                          onClick={() => openEditForm(service)}
                          style={{ background: "none", border: 0, cursor: "pointer", color: "#70443e" }}
                        >
                          <Pencil size={17} />
                        </button>

                        <button
                          type="button"
                          title="Delete service"
                          onClick={() => deleteService(service.id)}
                          style={{ background: "none", border: 0, cursor: "pointer", color: "#a12d3a" }}
                        >
                          <Trash2 size={17} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {showForm && (
        <div
          onClick={(event) => {
            if (event.target === event.currentTarget && !saving && !uploading) {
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
              background: "#fbf7f2",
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
            <div
              style={{
                position: "sticky",
                top: 0,
                zIndex: 2,
                background: "#fbf7f2",
                padding: "22px 28px",
                borderBottom: "1px solid #e9ddd4",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                gap: 16,
              }}
            >
              <div>
                <p style={{ color: "#98766b", fontSize: 11, letterSpacing: 2, marginBottom: 5 }}>
                  MEMORY MAKERS / SERVICE MANAGEMENT
                </p>
                <h2 style={{ color: "#482b29", fontSize: 23, margin: 0 }}>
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
              <div style={sectionStyle}>
                <h3 style={{ color: "#542f2c", margin: "0 0 5px", fontSize: 17 }}>
                  01. Basic Information
                </h3>
                <p style={{ color: "#927d73", fontSize: 12, margin: "0 0 20px" }}>
                  Add the main details customers will see.
                </p>

                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(230px, 1fr))", gap: 18 }}>
                  <div>
                    <label style={labelStyle}>Service Name *</label>
                    <input
                      required
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      style={inputStyle}
                      placeholder="Enter service name"
                    />
                  </div>

                  <div>
                    <label style={labelStyle}>Category *</label>
                    <select
                      required
                      value={form.category}
                      onChange={(e) => setForm({ ...form, category: e.target.value })}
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
                      onChange={(e) => setForm({ ...form, price: e.target.value })}
                      style={inputStyle}
                      placeholder="Enter price"
                    />
                  </div>

                  <div>
                    <label style={labelStyle}>Display Order</label>
                    <input
                      type="number"
                      min="0"
                      value={form.sortOrder}
                      onChange={(e) => setForm({ ...form, sortOrder: e.target.value })}
                      style={inputStyle}
                    />
                  </div>
                </div>

                <div style={{ marginTop: 18 }}>
                  <label style={labelStyle}>Service Description</label>
                  <textarea
                    rows={4}
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                    style={{ ...inputStyle, resize: "vertical" }}
                    placeholder="Write a description of this experience..."
                  />
                </div>
              </div>

              <div style={sectionStyle}>
                <h3 style={{ color: "#542f2c", margin: "0 0 5px", fontSize: 17 }}>
                  02. Main Service Image
                </h3>
                <p style={{ color: "#927d73", fontSize: 12, margin: "0 0 18px" }}>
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
                  <strong style={{ fontSize: 14 }}>Choose Main Image</strong>
                  <span style={{ fontSize: 12 }}>JPG, PNG, WEBP or GIF · Maximum 10 MB</span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/gif"
                    onChange={handleMainImageUpload}
                    disabled={uploading}
                    hidden
                  />
                </label>

                {form.image && (
                  <div style={{ marginTop: 16, position: "relative", width: "fit-content" }}>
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
                      onClick={() => setForm({ ...form, image: "" })}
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
                  <label style={labelStyle}>Or paste an image URL</label>
                  <input
                    value={form.image}
                    onChange={(e) => setForm({ ...form, image: e.target.value })}
                    style={inputStyle}
                    placeholder="https://example.com/image.jpg"
                  />
                </div>
              </div>

              <div style={sectionStyle}>
                <h3 style={{ color: "#542f2c", margin: "0 0 5px", fontSize: 17 }}>
                  03. Image Gallery
                </h3>
                <p style={{ color: "#927d73", fontSize: 12, margin: "0 0 18px" }}>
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
                  <Upload size={17} /> Upload Gallery Images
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
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(115px, 1fr))", gap: 12, marginTop: 18 }}>
                    {form.galleryImages.map((url, index) => (
                      <div key={`${url}-${index}`} style={{ position: "relative" }}>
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

              <div style={sectionStyle}>
                <h3 style={{ color: "#542f2c", margin: "0 0 5px", fontSize: 17 }}>
                  04. Demo Video
                </h3>
                <p style={{ color: "#927d73", fontSize: 12, margin: "0 0 18px" }}>
                  Upload a video or paste a YouTube, Vimeo or direct video URL.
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
                  <span style={{ fontSize: 14, fontWeight: 600 }}>Upload Demo Video</span>
                  <span style={{ fontSize: 12 }}>MP4 or WEBM · Maximum 100 MB</span>
                  <input
                    type="file"
                    accept="video/mp4,video/webm"
                    onChange={handleVideoUpload}
                    disabled={uploading}
                    hidden
                  />
                </label>

                <div style={{ margin: "18px 0", textAlign: "center", color: "#a28c81", fontSize: 12 }}>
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
                    onChange={(e) => setForm({ ...form, videoUrl: e.target.value })}
                    style={{ ...inputStyle, paddingLeft: 40 }}
                    placeholder="Paste YouTube, Vimeo or direct video URL"
                  />
                </div>

                {form.videoUrl && (
                  <div style={{ marginTop: 18 }}>
                    <p style={{ ...labelStyle, marginBottom: 10 }}>Video Preview</p>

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
                      onClick={() => setForm({ ...form, videoUrl: "" })}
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
                      <X size={14} /> Remove video
                    </button>
                  </div>
                )}
              </div>

              <div style={sectionStyle}>
                <h3 style={{ color: "#542f2c", margin: "0 0 5px", fontSize: 17 }}>
                  05. Features
                </h3>
                <p style={{ color: "#927d73", fontSize: 12, margin: "0 0 18px" }}>
                  Enter features separated by commas.
                </p>

                <label style={labelStyle}>Service Features</label>
                <textarea
                  rows={3}
                  value={form.features}
                  onChange={(e) => setForm({ ...form, features: e.target.value })}
                  style={{ ...inputStyle, resize: "vertical" }}
                  placeholder="Example: Fun, Interactive, Family friendly"
                />
              </div>

              <div style={sectionStyle}>
                <h3 style={{ color: "#542f2c", margin: "0 0 15px", fontSize: 17 }}>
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
                    onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
                    style={{ width: 17, height: 17, accentColor: "#713b3b" }}
                  />
                  <span>
                    <strong>Active Service</strong>
                    <span style={{ display: "block", color: "#927d73", fontSize: 12, marginTop: 3 }}>
                      Active services can be displayed on your public website.
                    </span>
                  </span>
                </label>
              </div>

              {uploadMessage && (
                <p style={{ color: "#557b54", fontSize: 13, marginBottom: 12 }}>
                  {uploadMessage}
                </p>
              )}

              {error && (
                <p style={{ color: "#a12d3a", fontSize: 13, marginBottom: 12 }}>
                  {error}
                </p>
              )}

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
                    cursor: saving || uploading ? "not-allowed" : "pointer",
                    opacity: saving || uploading ? 0.7 : 1,
                  }}
                >
                  {saving ? (
                    <Loader2 size={17} />
                  ) : (
                    <Save size={17} />
                  )}
                  {saving ? "Saving..." : editingId ? "Update Service" : "Save Service"}
                </button>
              </div>

              {uploading && (
                <p style={{ textAlign: "right", color: "#805d54", fontSize: 12, marginTop: 12 }}>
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
