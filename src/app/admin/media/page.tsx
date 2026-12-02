
"use client";

import { useEffect, useRef, useState, type FormEvent, type DragEvent } from "react";
import {
  UploadCloud,
  Image as ImageIcon,
  Video,
  Trash2,
  Eye,
  EyeOff,
  Loader2,
  Search,
  X,
  Film,
  Images,
  CheckCircle2,
  RefreshCw,
} from "lucide-react";

type MediaItem = {
  id: string;
  title: string;
  category: string;
  type: string;
  url: string;
  isActive: boolean;
  createdAt: string;
};

export default function MediaLibraryPage() {
  const [media, setMedia] = useState<MediaItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [stage, setStage] = useState("");

  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("games");
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState("");

  const [filter, setFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [dragging, setDragging] = useState(false);

  const [notice, setNotice] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const fileInput = useRef<HTMLInputElement>(null);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (!file) {
      setPreview("");
      return;
    }

    const url = URL.createObjectURL(file);
    setPreview(url);

    return () => URL.revokeObjectURL(url);
  }, [file]);

  async function loadMedia() {
    try {
      setLoading(true);

      const response = await fetch("/api/media", {
        cache: "no-store",
      });

      if (!response.ok) {
        throw new Error("Unable to load your media.");
      }

      const data = await response.json();
      setMedia(Array.isArray(data) ? data : []);
    } catch (error) {
      setNotice({
        type: "error",
        text:
          error instanceof Error
            ? error.message
            : "Something went wrong.",
      });
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadMedia();
  }, []);

  function selectFile(selectedFile?: File) {
    if (!selectedFile) return;

    setFile(selectedFile);
    setNotice(null);
  }

  function handleDrop(event: DragEvent<HTMLLabelElement>) {
    event.preventDefault();
    setDragging(false);
    selectFile(event.dataTransfer.files?.[0]);
  }

  async function handleUpload(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setNotice(null);

    if (!file) {
      setNotice({
        type: "error",
        text: "Please select a photo or video.",
      });
      return;
    }

    if (!title.trim()) {
      setNotice({
        type: "error",
        text: "Please enter a media title.",
      });
      return;
    }

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
      "image/gif",
      "video/mp4",
      "video/webm",
    ];

    if (!allowedTypes.includes(file.type)) {
      setNotice({
        type: "error",
        text: "Please choose JPG, PNG, WEBP, GIF, MP4 or WEBM.",
      });
      return;
    }

    const isVideo = file.type.startsWith("video/");
    const maxSize = isVideo
      ? 100 * 1024 * 1024
      : 10 * 1024 * 1024;

    if (file.size > maxSize) {
      setNotice({
        type: "error",
        text: isVideo
          ? "Video size must not exceed 100 MB."
          : "Image size must not exceed 10 MB.",
      });
      return;
    }

    try {
      setBusy(true);
      setStage("Uploading your file...");

      const formData = new FormData();
      formData.append("file", file);

      const uploadResponse = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      const uploadData = await uploadResponse.json();

      if (!uploadResponse.ok || !uploadData.url) {
        throw new Error(
          uploadData.message || "File upload failed."
        );
      }

      setStage("Saving to your media library...");

      const saveResponse = await fetch("/api/media", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title: title.trim(),
          category,
          type: isVideo ? "video" : "image",
          url: uploadData.url,
        }),
      });

      const saveData = await saveResponse.json();

      if (!saveResponse.ok) {
        throw new Error(
          saveData.message || "Unable to save media details."
        );
      }

      setTitle("");
      setFile(null);

      if (fileInput.current) {
        fileInput.current.value = "";
      }

      formRef.current?.reset();

      setNotice({
        type: "success",
        text: "Your media has been uploaded successfully!",
      });

      await loadMedia();
    } catch (error) {
      setNotice({
        type: "error",
        text:
          error instanceof Error
            ? error.message
            : "Upload failed.",
      });
    } finally {
      setBusy(false);
      setStage("");
    }
  }

  async function toggleVisibility(item: MediaItem) {
    try {
      setNotice(null);

      const response = await fetch("/api/media", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          id: item.id,
          isActive: !item.isActive,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to update media.");
      }

      setNotice({
        type: "success",
        text: item.isActive
          ? "Media hidden from the public website."
          : "Media published on the public website.",
      });

      await loadMedia();
    } catch (error) {
      setNotice({
        type: "error",
        text:
          error instanceof Error
            ? error.message
            : "Update failed.",
      });
    }
  }

  async function deleteMedia(item: MediaItem) {
    const confirmed = window.confirm(
      `Remove "${item.title}" from your Media Library?`
    );

    if (!confirmed) return;

    try {
      setNotice(null);

      const response = await fetch("/api/media", {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ id: item.id }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to remove media.");
      }

      setNotice({
        type: "success",
        text: "Media removed from the library.",
      });

      await loadMedia();
    } catch (error) {
      setNotice({
        type: "error",
        text:
          error instanceof Error
            ? error.message
            : "Deletion failed.",
      });
    }
  }

  const totalPhotos = media.filter(
    (item) => item.type === "image"
  ).length;

  const totalVideos = media.filter(
    (item) => item.type === "video"
  ).length;

  const published = media.filter(
    (item) => item.isActive
  ).length;

  const filteredMedia = media.filter((item) => {
    const matchesType =
      filter === "all" || item.type === filter;

    const matchesCategory =
      categoryFilter === "all" ||
      item.category === categoryFilter;

    const matchesSearch = item.title
      .toLowerCase()
      .includes(search.toLowerCase());

    return matchesType && matchesCategory && matchesSearch;
  });

  return (
    <div className="studio-page">
      <style jsx>{`
        .studio-page {
          color: #392723;
          padding-bottom: 45px;
        }

        .studio-intro {
          margin-bottom: 27px;
        }

        .studio-eyebrow {
          color: #927366;
          letter-spacing: 3px;
          font-size: 10px;
          font-weight: 600;
          margin-bottom: 11px;
        }

        .studio-intro h1 {
          color: #542633;
          font-family: Georgia, serif;
          font-size: clamp(29px, 4vw, 39px);
          font-weight: 400;
          margin: 0 0 9px;
        }

        .studio-intro p:last-child {
          color: #887970;
          font-size: 13px;
          line-height: 1.7;
          margin: 0;
        }

        .stats-grid {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 15px;
          margin-bottom: 28px;
        }

        .stat-card {
          background: #fff;
          border: 1px solid #eee5dc;
          border-radius: 11px;
          padding: 20px;
        }

        .stat-top {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 14px;
          color: #957c70;
          font-size: 11px;
        }

        .stat-icon {
          width: 34px;
          height: 34px;
          display: grid;
          place-items: center;
          border-radius: 9px;
          background: #f4ece6;
          color: #754553;
        }

        .stat-card strong {
          display: block;
          font-family: Georgia, serif;
          font-size: 30px;
          font-weight: 400;
          color: #542633;
        }

        .studio-panel {
          background: #fff;
          border: 1px solid #eee5dc;
          border-radius: 13px;
          padding: 25px;
          margin-bottom: 30px;
        }

        .panel-heading {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 15px;
          margin-bottom: 22px;
        }

        .panel-heading h2 {
          font-family: Georgia, serif;
          color: #542633;
          font-size: 23px;
          font-weight: 400;
          margin: 0;
        }

        .panel-heading p {
          color: #947d70;
          font-size: 10px;
          letter-spacing: 2px;
          margin-bottom: 8px;
        }

        .upload-layout {
          display: grid;
          grid-template-columns: minmax(0, 1.15fr) minmax(250px, .85fr);
          gap: 25px;
        }

        .drop-zone {
          min-height: 240px;
          border: 1px dashed #cbb5a9;
          border-radius: 12px;
          background: #fcfaf7;
          display: flex;
          align-items: center;
          justify-content: center;
          text-align: center;
          padding: 25px;
          cursor: pointer;
          transition: .2s ease;
        }

        .drop-zone:hover,
        .drop-zone.dragging {
          border-color: #754553;
          background: #f7efea;
        }

        .drop-icon {
          width: 58px;
          height: 58px;
          background: #efe4dc;
          color: #754553;
          border-radius: 50%;
          display: grid;
          place-items: center;
          margin: 0 auto 16px;
        }

        .drop-zone h3 {
          color: #542633;
          font-size: 16px;
          font-weight: 500;
          margin: 0 0 8px;
        }

        .drop-zone p {
          color: #927e72;
          font-size: 12px;
          line-height: 1.7;
          margin: 0;
        }

        .browse-text {
          display: inline-block;
          color: #542633;
          font-weight: 600;
          margin-top: 12px;
          text-decoration: underline;
          text-underline-offset: 4px;
        }

        .file-preview {
          width: 100%;
          max-height: 230px;
          object-fit: contain;
          border-radius: 9px;
          background: #eee5df;
        }

        .upload-fields {
          display: flex;
          flex-direction: column;
          gap: 17px;
        }

        .field label {
          display: block;
          font-size: 11px;
          color: #69574e;
          font-weight: 600;
          margin-bottom: 8px;
        }

        .field input,
        .field select {
          width: 100%;
          box-sizing: border-box;
          border: 1px solid #e8ddd4;
          border-radius: 8px;
          background: #fffdfa;
          color: #392723;
          padding: 13px 14px;
          font-size: 12px;
          outline: none;
        }

        .field input:focus,
        .field select:focus {
          border-color: #9b7580;
        }

        .file-name {
          font-size: 11px;
          color: #795d5b;
          background: #f7f1ec;
          border-radius: 7px;
          padding: 10px;
          overflow-wrap: anywhere;
        }

        .upload-submit {
          background: #542633;
          border: 1px solid #542633;
          color: white;
          padding: 14px 19px;
          border-radius: 7px;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 9px;
          font-size: 12px;
          cursor: pointer;
          transition: .2s ease;
          width: 100%;
        }

        .upload-submit:hover {
          background: #70404d;
        }

        .upload-submit:disabled {
          opacity: .6;
          cursor: not-allowed;
        }

        .notice {
          display: flex;
          align-items: center;
          gap: 9px;
          padding: 12px 14px;
          border-radius: 8px;
          font-size: 12px;
          margin-top: 18px;
        }

        .success {
          background: #edf5ee;
          color: #346644;
        }

        .error {
          background: #fff0ed;
          color: #a13d35;
        }

        .gallery-heading {
          display: flex;
          justify-content: space-between;
          align-items: flex-end;
          gap: 15px;
          flex-wrap: wrap;
          margin-bottom: 20px;
        }

        .gallery-heading h2 {
          color: #542633;
          font-family: Georgia, serif;
          font-size: 26px;
          font-weight: 400;
          margin: 0;
        }

        .gallery-count {
          color: #927d72;
          font-size: 11px;
        }

        .filter-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 15px;
          flex-wrap: wrap;
          margin-bottom: 22px;
        }

        .filter-buttons {
          display: flex;
          gap: 7px;
          flex-wrap: wrap;
        }

        .filter-buttons button {
          background: #fff;
          border: 1px solid #e9ded5;
          color: #785f56;
          border-radius: 30px;
          padding: 9px 15px;
          font-size: 11px;
          cursor: pointer;
        }

        .filter-buttons button.active {
          color: #fff;
          background: #542633;
          border-color: #542633;
        }

        .search-box {
          display: flex;
          align-items: center;
          gap: 8px;
          background: #fff;
          border: 1px solid #e9ded5;
          border-radius: 8px;
          padding: 10px 12px;
        }

        .search-box input {
          border: none;
          outline: none;
          width: 165px;
          font-size: 11px;
          background: transparent;
          color: #392723;
        }

        .gallery-grid {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 19px;
        }

        .gallery-card {
          border: 1px solid #eee5dc;
          border-radius: 11px;
          overflow: hidden;
          background: #fff;
          min-width: 0;
          transition: transform .2s ease, box-shadow .2s ease;
        }

        .gallery-card:hover {
          transform: translateY(-3px);
          box-shadow: 0 10px 25px rgba(64, 35, 35, .08);
        }

        .media-visual {
          position: relative;
          aspect-ratio: 4 / 3;
          overflow: hidden;
          background: #eee5df;
        }

        .media-visual img,
        .media-visual video {
          width: 100%;
          height: 100%;
          object-fit: cover;
          display: block;
        }

        .media-type {
          position: absolute;
          top: 11px;
          left: 11px;
          background: rgba(40, 24, 25, .78);
          color: white;
          border-radius: 20px;
          padding: 6px 9px;
          font-size: 9px;
          letter-spacing: 1px;
          display: flex;
          align-items: center;
          gap: 5px;
        }

        .status-dot {
          width: 7px;
          height: 7px;
          border-radius: 50%;
          background: #64a77a;
          display: inline-block;
          margin-right: 5px;
        }

        .status-hidden {
          background: #bd746a;
        }

        .gallery-info {
          padding: 14px;
        }

        .gallery-info h3 {
          color: #542633;
          font-size: 13px;
          font-weight: 600;
          margin: 0 0 7px;
          overflow-wrap: anywhere;
        }

        .gallery-info p {
          text-transform: capitalize;
          color: #988276;
          font-size: 10px;
          margin: 0;
        }

        .gallery-actions {
          display: flex;
          justify-content: space-between;
          align-items: center;
          border-top: 1px solid #f0e9e3;
          padding: 11px 14px;
        }

        .gallery-actions button {
          display: flex;
          align-items: center;
          gap: 6px;
          border: none;
          background: transparent;
          color: #76505a;
          cursor: pointer;
          font-size: 10px;
          padding: 3px;
        }

        .gallery-actions .remove {
          color: #a34e47;
        }

        .empty-state {
          text-align: center;
          border: 1px dashed #d9c9bd;
          border-radius: 12px;
          background: #fcfaf7;
          padding: 55px 20px;
          color: #917c70;
        }

        .empty-state h3 {
          color: #542633;
          font-family: Georgia, serif;
          font-size: 20px;
          font-weight: 400;
          margin: 14px 0 7px;
        }

        .empty-state p {
          font-size: 12px;
          margin: 0;
        }

        @media (max-width: 1000px) {
          .gallery-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }

          .stats-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
        }

        @media (max-width: 700px) {
          .upload-layout {
            grid-template-columns: 1fr;
          }

          .studio-panel {
            padding: 18px;
          }

          .filter-row {
            align-items: stretch;
          }

          .search-box,
          .search-box input {
            width: 100%;
            box-sizing: border-box;
          }

          .gallery-grid {
            grid-template-columns: 1fr;
          }
        }

        @media (max-width: 430px) {
          .stats-grid {
            gap: 9px;
          }

          .stat-card {
            padding: 13px;
          }

          .stat-card strong {
            font-size: 24px;
          }
        }
      `}</style>

      <section className="studio-intro">
        <p className="studio-eyebrow">YOUR VISUAL COLLECTION</p>
        <h1>The Media Studio</h1>
        <p>
          Curate, organize and showcase every experience
          through beautiful photographs and videos.
        </p>
      </section>

      <section className="stats-grid">
        <div className="stat-card">
          <div className="stat-top">
            Total Media
            <div className="stat-icon"><Images size={17} /></div>
          </div>
          <strong>{media.length}</strong>
        </div>

        <div className="stat-card">
          <div className="stat-top">
            Photographs
            <div className="stat-icon"><ImageIcon size={17} /></div>
          </div>
          <strong>{totalPhotos}</strong>
        </div>

        <div className="stat-card">
          <div className="stat-top">
            Videos
            <div className="stat-icon"><Film size={17} /></div>
          </div>
          <strong>{totalVideos}</strong>
        </div>

        <div className="stat-card">
          <div className="stat-top">
            Published
            <div className="stat-icon"><CheckCircle2 size={17} /></div>
          </div>
          <strong>{published}</strong>
        </div>
      </section>

      <section className="studio-panel">
        <div className="panel-heading">
          <div>
            <p>ADD TO YOUR COLLECTION</p>
            <h2>Upload New Media</h2>
          </div>
          <UploadCloud size={23} color="#80535c" />
        </div>

        <form ref={formRef} onSubmit={handleUpload}>
          <div className="upload-layout">
            <div>
              <input
                id="media-file"
                ref={fileInput}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif,video/mp4,video/webm"
                style={{ display: "none" }}
                onChange={(event) =>
                  selectFile(event.target.files?.[0])
                }
              />

              <label
                htmlFor="media-file"
                className={`drop-zone ${dragging ? "dragging" : ""}`}
                onDragOver={(event) => {
                  event.preventDefault();
                  setDragging(true);
                }}
                onDragLeave={() => setDragging(false)}
                onDrop={handleDrop}
              >
                {preview ? (
                  <div style={{ width: "100%" }}>
                    {file?.type.startsWith("video/") ? (
                      <video
                        src={preview}
                        className="file-preview"
                        controls
                      />
                    ) : (
                      <img
                        src={preview}
                        alt="Selected media preview"
                        className="file-preview"
                      />
                    )}

                    <p style={{ marginTop: 12 }}>
                      {file?.name}
                    </p>
                    <span className="browse-text">
                      Choose another file
                    </span>
                  </div>
                ) : (
                  <div>
                    <div className="drop-icon">
                      <UploadCloud size={27} />
                    </div>
                    <h3>Drop your media here</h3>
                    <p>
                      Drag and drop photographs or videos
                      <br />
                      into this area to get started.
                    </p>
                    <span className="browse-text">
                      Browse your computer
                    </span>
                    <p style={{ marginTop: 16 }}>
                      JPG, PNG, WEBP, GIF, MP4 and WEBM
                    </p>
                  </div>
                )}
              </label>
            </div>

            <div className="upload-fields">
              <div className="field">
                <label>MEDIA TITLE</label>
                <input
                  type="text"
                  placeholder="Give your media a name"
                  value={title}
                  onChange={(event) => setTitle(event.target.value)}
                  required
                />
              </div>

              <div className="field">
                <label>SELECT COLLECTION</label>
                <select
                  value={category}
                  onChange={(event) => setCategory(event.target.value)}
                >
                  <option value="games">Games</option>
                  <option value="photos">Photos</option>
                  <option value="gifts">Gifts</option>
                </select>
              </div>

              <div className="file-name">
                {file
                  ? `${file.name} · ${(file.size / (1024 * 1024)).toFixed(2)} MB`
                  : "No media selected yet"}
              </div>

              <p style={{
                color: "#9a867b",
                fontSize: 10,
                lineHeight: 1.6,
                margin: 0,
              }}>
                Maximum image size: 10 MB.
                Maximum video size: 100 MB.
              </p>

              <button
                className="upload-submit"
                type="submit"
                disabled={busy}
              >
                {busy ? (
                  <Loader2 size={16} className="spin" />
                ) : (
                  <UploadCloud size={16} />
                )}
                {busy ? stage : "Upload to Media Library"}
              </button>
            </div>
          </div>
        </form>

        {notice && (
          <div
            className={`notice ${
              notice.type === "success" ? "success" : "error"
            }`}
          >
            {notice.type === "success" ? (
              <CheckCircle2 size={17} />
            ) : (
              <X size={17} />
            )}
            {notice.text}
          </div>
        )}
      </section>

      <section>
        <div className="gallery-heading">
          <div>
            <p className="studio-eyebrow">YOUR UPLOADED CONTENT</p>
            <h2>Media Gallery</h2>
          </div>
          <span className="gallery-count">
            {filteredMedia.length} items
          </span>
        </div>

        <div className="filter-row">
          <div className="filter-buttons">
            {[
              { label: "All Media", value: "all" },
              { label: "Photos", value: "image" },
              { label: "Videos", value: "video" },
            ].map((item) => (
              <button
                type="button"
                key={item.value}
                className={filter === item.value ? "active" : ""}
                onClick={() => setFilter(item.value)}
              >
                {item.label}
              </button>
            ))}

            <button
              type="button"
              className={categoryFilter === "games" ? "active" : ""}
              onClick={() =>
                setCategoryFilter(
                  categoryFilter === "games" ? "all" : "games"
                )
              }
            >
              Games
            </button>

            <button
              type="button"
              className={categoryFilter === "photos" ? "active" : ""}
              onClick={() =>
                setCategoryFilter(
                  categoryFilter === "photos" ? "all" : "photos"
                )
              }
            >
              Photos
            </button>

            <button
              type="button"
              className={categoryFilter === "gifts" ? "active" : ""}
              onClick={() =>
                setCategoryFilter(
                  categoryFilter === "gifts" ? "all" : "gifts"
                )
              }
            >
              Gifts
            </button>
          </div>

          <div className="search-box">
            <Search size={15} color="#947d70" />
            <input
              type="search"
              placeholder="Search your media..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>
        </div>

        {loading ? (
          <div className="empty-state">
            <Loader2 size={27} />
            <h3>Loading your collection</h3>
            <p>Please wait while your media is retrieved.</p>
          </div>
        ) : filteredMedia.length === 0 ? (
          <div className="empty-state">
            <Images size={35} />
            <h3>Your collection is waiting</h3>
            <p>
              Upload your first photograph or video to
              start building your visual collection.
            </p>
          </div>
        ) : (
          <div className="gallery-grid">
            {filteredMedia.map((item) => (
              <article className="gallery-card" key={item.id}>
                <div className="media-visual">
                  {item.type === "video" ? (
                    <video
                      src={item.url}
                      controls
                      preload="metadata"
                    />
                  ) : (
                    <img
                      src={item.url}
                      alt={item.title}
                      loading="lazy"
                    />
                  )}

                  <div className="media-type">
                    {item.type === "video" ? (
                      <Video size={11} />
                    ) : (
                      <ImageIcon size={11} />
                    )}
                    {item.type}
                  </div>
                </div>

                <div className="gallery-info">
                  <h3>{item.title}</h3>
                  <p>
                    {item.category}
                    {" · "}
                    <span
                      className={`status-dot ${
                        !item.isActive ? "status-hidden" : ""
                      }`}
                    />
                    {item.isActive ? "Published" : "Hidden"}
                  </p>
                </div>

                <div className="gallery-actions">
                  <button
                    type="button"
                    onClick={() => toggleVisibility(item)}
                  >
                    {item.isActive ? (
                      <EyeOff size={14} />
                    ) : (
                      <Eye size={14} />
                    )}
                    {item.isActive ? "Hide" : "Publish"}
                  </button>

                  <button
                    type="button"
                    className="remove"
                    onClick={() => deleteMedia(item)}
                  >
                    <Trash2 size={14} />
                    Remove
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <style jsx>{`
        .spin {
          animation: spin 1s linear infinite;
        }

        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}
