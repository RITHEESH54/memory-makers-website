
"use client";

import Link from "next/link";
import { useRef, useState, type ChangeEvent, type FormEvent } from "react";
import {
  ArrowLeft,
  ImagePlus,
  Video,
  Save,
  Eye,
  Plus,
  Trash2,
  X,
  CheckCircle2
} from "lucide-react";

type PricingType = "fixed" | "starting" | "custom";
type PublicationStatus = "draft" | "published" | "hidden";

export default function NewServicePage() {
  const [features, setFeatures] = useState([""]);
  const [requirements, setRequirements] = useState([""]);

  const [pricingType, setPricingType] = useState<PricingType>("starting");
  const [status, setStatus] = useState<PublicationStatus>("draft");

  const [photos, setPhotos] = useState<File[]>([]);
  const [videoFile, setVideoFile] = useState<File | null>(null);

  const [photoPreviews, setPhotoPreviews] = useState<string[]>([]);
  const [videoPreview, setVideoPreview] = useState("");

  const [serviceName, setServiceName] = useState("");
  const [category, setCategory] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [description, setDescription] = useState("");

  const [price, setPrice] = useState("");
  const [duration, setDuration] = useState("");
  const [extraHourPrice, setExtraHourPrice] = useState("");
  const [displayOrder, setDisplayOrder] = useState("");

  const [message, setMessage] = useState("");

  const photoInputRef = useRef<HTMLInputElement>(null);
  const videoInputRef = useRef<HTMLInputElement>(null);

  const addItem = (
    setter: React.Dispatch<React.SetStateAction<string[]>>
  ) => {
    setter((previous) => [...previous, ""]);
  };

  const updateItem = (
    setter: React.Dispatch<React.SetStateAction<string[]>>,
    index: number,
    value: string
  ) => {
    setter((previous) =>
      previous.map((item, i) => (i === index ? value : item))
    );
  };

  const removeItem = (
    setter: React.Dispatch<React.SetStateAction<string[]>>,
    index: number
  ) => {
    setter((previous) => previous.filter((_, i) => i !== index));
  };

  const handlePhotoChange = (event: ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = Array.from(event.target.files || []);

    const validFiles = selectedFiles.filter(
      (file) => file.type.startsWith("image/")
    );

    setPhotos((previous) => [...previous, ...validFiles]);

    setPhotoPreviews((previous) => [
      ...previous,
      ...validFiles.map((file) => URL.createObjectURL(file))
    ]);

    event.target.value = "";
  };

  const removePhoto = (index: number) => {
    URL.revokeObjectURL(photoPreviews[index]);

    setPhotos((previous) =>
      previous.filter((_, i) => i !== index)
    );

    setPhotoPreviews((previous) =>
      previous.filter((_, i) => i !== index)
    );
  };

  const handleVideoChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("video/")) {
      setMessage("Please select a valid video file.");
      return;
    }

    if (videoPreview) {
      URL.revokeObjectURL(videoPreview);
    }

    setVideoFile(file);
    setVideoPreview(URL.createObjectURL(file));
    event.target.value = "";
    setMessage("");
  };

  const removeVideo = () => {
    if (videoPreview) {
      URL.revokeObjectURL(videoPreview);
    }

    setVideoFile(null);
    setVideoPreview("");
  };

  const handlePreview = () => {
    if (!serviceName.trim() || !category || !description.trim()) {
      setMessage("Enter the service name, category and description first.");
      return;
    }

    const previewData = {
      serviceName,
      category,
      subtitle,
      description,
      pricingType,
      price,
      duration,
      features: features.filter((item) => item.trim()),
      requirements: requirements.filter((item) => item.trim())
    };

    console.log("Service preview:", previewData);
    setMessage("Preview data prepared. Full website preview will be connected later.");
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!serviceName.trim() || !category || !description.trim()) {
      setMessage("Please complete all required fields.");
      return;
    }

    const serviceData = {
      serviceName,
      category,
      subtitle,
      description,
      pricingType,
      price: pricingType === "custom" ? null : price,
      duration,
      extraHourPrice,
      features: features.filter((item) => item.trim()),
      requirements: requirements.filter((item) => item.trim()),
      photos,
      videoFile,
      status,
      displayOrder
    };

    console.log("Service data:", serviceData);

    setMessage(
      "Service details are ready. Database saving will be connected in a later step."
    );
  };

  return (
    <main className="service-editor">

      <header className="editor-header">
        <Link href="/admin" className="editor-back">
          <ArrowLeft size={17} />
          Back to Dashboard
        </Link>

        <div className="editor-header-actions">
          <button
            type="button"
            className="editor-preview"
            onClick={handlePreview}
          >
            <Eye size={16} />
            Preview
          </button>

          <button
            type="submit"
            form="new-service-form"
            className="editor-save"
          >
            <Save size={16} />
            Save Service
          </button>
        </div>
      </header>

      <section className="editor-title">
        <p className="admin-eyebrow">SERVICE MANAGEMENT / NEW ENTRY</p>
        <h1>Add a new experience.</h1>
        <p>
          Create and organise a service for your Memory Makers website.
        </p>
      </section>

      <form
        id="new-service-form"
        className="service-editor-form"
        onSubmit={handleSubmit}
      >

        <section className="editor-panel">
          <div className="editor-panel-title">
            <span>01</span>
            <div>
              <h2>Basic information</h2>
              <p>Introduce your experience to customers.</p>
            </div>
          </div>

          <div className="editor-fields">
            <label>
              Service name *
              <input
                type="text"
                value={serviceName}
                onChange={(event) => setServiceName(event.target.value)}
                placeholder="e.g. VR Gaming Experience"
                required
              />
            </label>

            <label>
              Category *
              <select
                value={category}
                onChange={(event) => setCategory(event.target.value)}
                required
              >
                <option value="">Select category</option>
                <option value="games">Games</option>
                <option value="photos">Photos</option>
                <option value="gifts">Gifts</option>
              </select>
            </label>

            <label className="editor-full">
              Short subtitle
              <input
                type="text"
                value={subtitle}
                onChange={(event) => setSubtitle(event.target.value)}
                placeholder="A short introduction to this experience"
              />
            </label>

            <label className="editor-full">
              Full description *
              <textarea
                rows={5}
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                placeholder="Describe the experience, how it works and what makes it special..."
                required
              />
            </label>
          </div>
        </section>

        <section className="editor-panel">
          <div className="editor-panel-title">
            <span>02</span>
            <div>
              <h2>Pricing and duration</h2>
              <p>Set how customers see your pricing.</p>
            </div>
          </div>

          <div className="editor-fields">
            <label>
              Pricing type
              <select
                value={pricingType}
                onChange={(event) =>
                  setPricingType(event.target.value as PricingType)
                }
              >
                <option value="fixed">Fixed price</option>
                <option value="starting">Starting from</option>
                <option value="custom">Custom quotation</option>
              </select>
            </label>

            {pricingType !== "custom" && (
              <label>
                Price (₹)
                <input
                  type="number"
                  min="0"
                  value={price}
                  onChange={(event) => setPrice(event.target.value)}
                  placeholder="Enter amount"
                  required
                />
              </label>
            )}

            <label>
              Duration
              <input
                type="text"
                value={duration}
                onChange={(event) => setDuration(event.target.value)}
                placeholder="e.g. 3 hours"
              />
            </label>

            <label>
              Additional hour price (₹)
              <input
                type="number"
                min="0"
                value={extraHourPrice}
                onChange={(event) => setExtraHourPrice(event.target.value)}
                placeholder="Optional"
              />
            </label>
          </div>
        </section>

        <section className="editor-panel">
          <div className="editor-panel-title">
            <span>03</span>
            <div>
              <h2>Features and specifications</h2>
              <p>Explain what the service includes.</p>
            </div>
          </div>

          <div className="editor-dynamic-list">
            <h3>Service features</h3>

            {features.map((feature, index) => (
              <div className="editor-list-row" key={index}>
                <input
                  value={feature}
                  onChange={(event) =>
                    updateItem(setFeatures, index, event.target.value)
                  }
                  placeholder="Enter a service feature"
                />

                <button
                  type="button"
                  onClick={() => removeItem(setFeatures, index)}
                  disabled={features.length === 1}
                  aria-label="Remove feature"
                >
                  <Trash2 size={17} />
                </button>
              </div>
            ))}

            <button
              type="button"
              className="editor-add-row"
              onClick={() => addItem(setFeatures)}
            >
              <Plus size={15} /> Add feature
            </button>
          </div>

          <div className="editor-dynamic-list">
            <h3>Venue requirements</h3>

            {requirements.map((item, index) => (
              <div className="editor-list-row" key={index}>
                <input
                  value={item}
                  onChange={(event) =>
                    updateItem(setRequirements, index, event.target.value)
                  }
                  placeholder="e.g. Requires a 10 × 10 ft space"
                />

                <button
                  type="button"
                  onClick={() => removeItem(setRequirements, index)}
                  disabled={requirements.length === 1}
                  aria-label="Remove requirement"
                >
                  <Trash2 size={17} />
                </button>
              </div>
            ))}

            <button
              type="button"
              className="editor-add-row"
              onClick={() => addItem(setRequirements)}
            >
              <Plus size={15} /> Add requirement
            </button>
          </div>
        </section>

        <section className="editor-panel">
          <div className="editor-panel-title">
            <span>04</span>
            <div>
              <h2>Photos and videos</h2>
              <p>Add the media customers will see on your website.</p>
            </div>
          </div>

          <div className="editor-upload-grid">
            <label
              className="editor-upload"
              onClick={() => photoInputRef.current?.click()}
            >
              <ImagePlus size={27} />
              <strong>Upload photographs</strong>
              <span>Choose multiple images</span>

              <input
                ref={photoInputRef}
                type="file"
                accept="image/*"
                multiple
                onChange={handlePhotoChange}
                hidden
              />
            </label>

            <label
              className="editor-upload"
              onClick={() => videoInputRef.current?.click()}
            >
              <Video size={27} />
              <strong>Upload demonstration video</strong>
              <span>Choose a video file</span>

              <input
                ref={videoInputRef}
                type="file"
                accept="video/*"
                onChange={handleVideoChange}
                hidden
              />
            </label>
          </div>

          {photoPreviews.length > 0 && (
            <div className="editor-media-preview">
              <h3>Selected photographs ({photos.length})</h3>

              <div className="editor-photo-grid">
                {photoPreviews.map((preview, index) => (
                  <div className="editor-photo-item" key={preview}>
                    <img src={preview} alt={`Service photo ${index + 1}`} />

                    <button
                      type="button"
                      onClick={() => removePhoto(index)}
                      aria-label="Remove photograph"
                    >
                      <X size={16} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {videoPreview && (
            <div className="editor-media-preview">
              <h3>Selected demonstration video</h3>

              <div className="editor-video-preview">
                <video src={videoPreview} controls />
                <button type="button" onClick={removeVideo}>
                  <Trash2 size={15} /> Remove video
                </button>
              </div>
            </div>
          )}
        </section>

        <section className="editor-panel">
          <div className="editor-panel-title">
            <span>05</span>
            <div>
              <h2>Publishing settings</h2>
              <p>Control how the service appears on your website.</p>
            </div>
          </div>

          <div className="editor-fields">
            <label>
              Publication status
              <select
                value={status}
                onChange={(event) =>
                  setStatus(event.target.value as PublicationStatus)
                }
              >
                <option value="draft">Save as draft</option>
                <option value="published">Published</option>
                <option value="hidden">Hidden</option>
              </select>
            </label>

            <label>
              Display order
              <input
                type="number"
                min="1"
                value={displayOrder}
                onChange={(event) => setDisplayOrder(event.target.value)}
                placeholder="e.g. 1"
              />
            </label>
          </div>
        </section>

        {message && (
          <div className="editor-message" role="status">
            <CheckCircle2 size={18} />
            <span>{message}</span>
            <button
              type="button"
              onClick={() => setMessage("")}
              aria-label="Dismiss message"
            >
              <X size={16} />
            </button>
          </div>
        )}

        <div className="editor-bottom-actions">
          <Link href="/admin" className="editor-cancel">
            Cancel
          </Link>

          <button type="submit" className="editor-save">    
            <Save size={16} />
            Save Service
          </button>
        </div>

      </form>
    </main>
  );
}
