
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { categories } from "../../../data/services";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

type Props = {
  params: Promise<{ slug: string }>;
};

// Safely convert Prisma JSON values into string arrays.
function getStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) {
    return [];
  }

  return value.filter(
    (item): item is string => typeof item === "string"
  );
}

function createSlug(name: string) {
  return name
    .toLowerCase()
    .replace(/°/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function getVideoEmbedUrl(url: string): string | null {
  try {
    const parsed = new URL(url);

    if (
      parsed.hostname === "youtu.be" ||
      parsed.hostname.endsWith(".youtu.be")
    ) {
      const videoId = parsed.pathname.slice(1);

      return videoId
        ? `https://www.youtube.com/embed/${videoId}`
        : null;
    }

    if (
      parsed.hostname === "youtube.com" ||
      parsed.hostname.endsWith(".youtube.com")
    ) {
      const videoId = parsed.searchParams.get("v");

      if (videoId) {
        return `https://www.youtube.com/embed/${videoId}`;
      }

      if (parsed.pathname.startsWith("/embed/")) {
        return url;
      }
    }

    if (
      parsed.hostname === "vimeo.com" ||
      parsed.hostname.endsWith(".vimeo.com")
    ) {
      const videoId = parsed.pathname
        .split("/")
        .filter(Boolean)
        .pop();

      if (videoId && /^\d+$/.test(videoId)) {
        return `https://player.vimeo.com/video/${videoId}`;
      }
    }
  } catch {
    return null;
  }

  return null;
}

export default async function ServicePage({ params }: Props) {
  const { slug } = await params;

  const services = await prisma.service.findMany({
    where: {
      isActive: true,
    },
    orderBy: {
      sortOrder: "asc",
    },
  });

  const service = services.find(
    (item) => createSlug(item.name) === slug
  );

  if (!service) {
    notFound();
  }

  const category = categories.find(
    (item) => item.id === service.category
  );

  if (!category) {
    notFound();
  }

  // MySQL stores these fields as JSON.
  // Validate them before using array methods.
  const galleryImages = getStringArray(service.galleryImages);
  const features = getStringArray(service.features);

  const videoUrl = service.videoUrl || "";

  const videoEmbedUrl = videoUrl
    ? getVideoEmbedUrl(videoUrl)
    : null;

  return (
    <main className="service-detail-page">
      <header className="collection-header">
        <Link href="/" className="brand">
          <span className="brand-name">MEMORY MAKERS</span>
          <span className="brand-caption">
            Crafting Experiences
          </span>
        </Link>

        <Link
          href={`/categories/${service.category}`}
          className="back-link"
        >
          <ArrowLeft size={15} />
          Back to {category.title}
        </Link>
      </header>

      {/* SERVICE HERO */}
      <section className="service-detail-hero">
        <p className="eyebrow">
          {category.title} COLLECTION
        </p>

        <h1>{service.name}</h1>

        <p>
          {service.description ||
            `Discover an unforgettable experience with Memory Makers. Make your celebration special with our ${service.name} experience.`}
        </p>

        <Link href="/enquiry" className="primary-button">
          Enquire About This Service
          <ArrowRight size={16} />
        </Link>

        {service.image ? (
          <div
            className="service-detail-art"
            style={{
              backgroundImage: `url("${service.image}")`,
              backgroundSize: "cover",
              backgroundPosition: "center",
              backgroundRepeat: "no-repeat",
            }}
          />
        ) : (
          <div className="service-detail-art" />
        )}
      </section>

      {/* SERVICE INFORMATION */}
      <section className="service-detail-content">
        <div className="service-detail-heading">
          <p className="eyebrow">THE EXPERIENCE</p>

          <h2>Made for moments that matter.</h2>

          <p>
            {service.description ||
              `Explore our ${service.name} experience, created to make your celebration memorable.`}
          </p>

          {service.price !== null && (
            <p
              style={{
                marginTop: 16,
                fontWeight: 600,
              }}
            >
              Price: ₹{service.price}
            </p>
          )}

          {/* EXPERIENCE FEATURES */}
          {features.length > 0 && (
            <div style={{ marginTop: 20 }}>
              <h3>Experience Features</h3>

              <ul>
                {features.map((feature, index) => (
                  <li key={`${feature}-${index}`}>
                    {feature}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* IMAGE GALLERY */}
        {galleryImages.length > 0 && (
          <div className="service-gallery">
            {galleryImages.map((image, index) => (
              <div
                className="gallery-placeholder"
                key={`${image}-${index}`}
                style={{
                  backgroundImage: `url("${image}")`,
                  backgroundSize: "cover",
                  backgroundPosition: "center",
                  backgroundRepeat: "no-repeat",
                  minHeight: 220,
                }}
              >
                <span>
                  IMAGE {String(index + 1).padStart(2, "0")}
                </span>
              </div>
            ))}
          </div>
        )}

        {/* VIDEO SECTION */}
        {videoUrl && (
          <div className="service-video">
            <p className="eyebrow">SEE IT IN ACTION</p>

            <h2>Experience the moment.</h2>

            <div
              className="video-placeholder"
              style={{
                width: "100%",
                overflow: "hidden",
                borderRadius: 12,
                background: "#211816",
              }}
            >
              {videoEmbedUrl ? (
                <iframe
                  src={videoEmbedUrl}
                  title={`${service.name} demo video`}
                  width="100%"
                  style={{
                    display: "block",
                    aspectRatio: "16 / 9",
                    border: 0,
                  }}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowFullScreen
                />
              ) : (
                <video
                  src={videoUrl}
                  controls
                  playsInline
                  preload="metadata"
                  style={{
                    display: "block",
                    width: "100%",
                    aspectRatio: "16 / 9",
                    objectFit: "contain",
                  }}
                >
                  Your browser does not support video playback.
                </video>
              )}
            </div>
          </div>
        )}

        {/* EMPTY MEDIA MESSAGE */}
        {!service.image &&
          galleryImages.length === 0 &&
          !videoUrl && (
            <div className="service-video">
              <p className="eyebrow">MORE TO DISCOVER</p>

              <h2>New memories are on the way.</h2>
            </div>
          )}

        {/* ENQUIRY SECTION */}
        <div className="service-enquiry">
          <p className="eyebrow">
            READY TO MAKE MEMORIES?
          </p>

          <h2>Bring this experience to your event.</h2>

          <Link href="/enquiry" className="primary-button">
            Make An Enquiry
            <ArrowRight size={16} />
          </Link>
        </div>
      </section>

      <footer className="collection-footer">
        © {new Date().getFullYear()} MEMORY MAKERS.
        ALL RIGHTS RESERVED.
      </footer>
    </main>
  );
}
