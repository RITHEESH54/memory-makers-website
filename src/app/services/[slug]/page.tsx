import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import { categories } from "../../../data/services";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

type Props = {
  params: Promise<{ slug: string }>;
};

function createSlug(name: string) {
  return name
    .toLowerCase()
    .replace(/°/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function getVideoEmbedUrl(url: string) {
  try {
    const parsed = new URL(url);

    if (parsed.hostname.includes("youtu.be")) {
      const videoId = parsed.pathname.slice(1);

      return videoId
        ? `https://www.youtube.com/embed/${videoId}`
        : null;
    }

    if (parsed.hostname.includes("youtube.com")) {
      const videoId = parsed.searchParams.get("v");

      if (videoId) {
        return `https://www.youtube.com/embed/${videoId}`;
      }

      if (parsed.pathname.startsWith("/embed/")) {
        return url;
      }
    }

    if (parsed.hostname.includes("vimeo.com")) {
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
    where: { isActive: true },
    orderBy: { sortOrder: "asc" },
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

  const galleryImages = service.galleryImages || [];
  const videoUrl = service.videoUrl || "";

  const videoEmbedUrl = videoUrl
    ? getVideoEmbedUrl(videoUrl)
    : null;

  const formattedPrice =
    service.price !== null
      ? new Intl.NumberFormat("en-IN", {
          style: "currency",
          currency: "INR",
          minimumFractionDigits: 0,
          maximumFractionDigits: 2,
        }).format(service.price)
      : null;

  return (
    <main className="mm-service-page">
      <style>{pageStyles}</style>

      {/* HEADER */}

      <header className="mm-service-header">
        <div className="mm-service-container mm-service-nav">
          <Link href="/" className="brand">
            <span className="brand-name">
              MEMORY MAKERS
            </span>

            <span className="brand-caption">
              Crafting Experiences
            </span>
          </Link>

          <Link
            href={`/categories/${service.category}`}
            className="mm-service-back"
          >
            <ArrowLeft size={17} />
            Back to {category.title}
          </Link>
        </div>
      </header>

      {/* CINEMATIC HERO */}

      <section
        className={`mm-service-hero ${
          service.image ? "" : "mm-service-no-image"
        }`}
      >
        {service.image && (
          <div className="mm-service-visual">
            <img
              src={service.image}
              alt={service.name}
            />
          </div>
        )}

        <div className="mm-service-container">
          <div className="mm-service-hero-text">
            <p className="mm-service-label">
              {category.title} Collection
            </p>

            <h1>{service.name}</h1>

            <div className="mm-service-divider" />

            {service.description && (
              <p className="mm-service-description">
                {service.description}
              </p>
            )}

            <Link
              href="/enquiry"
              className="mm-service-button"
            >
              Enquire About This Service
              <ArrowRight size={18} />
            </Link>
          </div>
        </div>
      </section>

      {/* SERVICE DETAILS AND GALLERY */}

      <div className="mm-service-container mm-service-content">

        <section
          className={`mm-service-details ${
            galleryImages.length === 0
              ? "mm-service-details-full"
              : ""
          }`}
        >
          <div className="mm-service-info">

            <h2>Experience details</h2>

            {/* PRICE */}

            <div className="mm-service-price">
              <span className="mm-service-price-label">
                Price
              </span>

              <strong>
                {formattedPrice || "Enquire for pricing"}
              </strong>
            </div>

            {/* FEATURES */}

            {service.features.length > 0 && (
              <div className="mm-service-features">
                <h3>Experience Features</h3>

                <ul>
                  {service.features.map((feature, index) => (
                    <li key={`${feature}-${index}`}>
                      <span className="mm-service-check">
                        <Check size={15} />
                      </span>

                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* GALLERY */}

          {galleryImages.length > 0 && (
            <div className="mm-service-gallery-section">

              <h2>Gallery</h2>

              <div
                className={`mm-service-gallery ${
                  galleryImages.length === 1
                    ? "mm-service-gallery-single"
                    : ""
                }`}
              >
                {galleryImages.map((image, index) => (
                  <div
                    className="mm-service-gallery-image"
                    key={`${image}-${index}`}
                  >
                    <img
                      src={image}
                      alt={`${service.name} gallery ${index + 1}`}
                      loading="lazy"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>

        {/* VIDEO SECTION */}

        {videoUrl && (
          <section className="mm-service-video">
            <div className="mm-service-video-heading">
              <p className="mm-service-label">
                See It In Action
              </p>

              <h2>Experience the moment.</h2>
            </div>

            <div className="mm-service-video-player">
              {videoEmbedUrl ? (
                <iframe
                  src={videoEmbedUrl}
                  title={`${service.name} demo video`}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowFullScreen
                  loading="lazy"
                />
              ) : (
                <video
                  src={videoUrl}
                  controls
                  playsInline
                  preload="metadata"
                >
                  Your browser does not support video playback.
                </video>
              )}
            </div>
          </section>
        )}

        {/* FINAL ENQUIRY SECTION */}

        <section className="mm-service-enquiry">
          <div className="mm-service-enquiry-text">
            <h2>
              Bring this experience
              <br />
              to your event.
            </h2>

            <p>
              Enquire about availability and pricing for your
              upcoming celebration.
            </p>
          </div>

          <Link
            href="/enquiry"
            className="mm-service-button"
          >
            Make An Enquiry
            <ArrowRight size={18} />
          </Link>
        </section>
      </div>

      {/* FOOTER */}

      <footer className="collection-footer">
        © {new Date().getFullYear()} MEMORY MAKERS.
        ALL RIGHTS RESERVED.
      </footer>
    </main>
  );
}

const pageStyles = `

/* ==============================
   SERVICE PAGE
============================== */

.mm-service-page {
  min-height: 100vh;
  background: #ddd0bb;
  color: #302329;
}

.mm-service-container {
  width: min(1200px, calc(100% - 80px));
  margin: 0 auto;
}

.mm-service-page h1,
.mm-service-page h2 {
  font-family: "Playfair Display", serif;
  font-weight: 500;
  overflow-wrap: anywhere;
}


/* ==============================
   HEADER
============================== */

.mm-service-header {
  background: #ddd0bb;
  border-bottom: 1px solid rgba(72, 27, 43, 0.1);
}

.mm-service-nav {
  min-height: 85px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 24px;
}

.mm-service-back {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  color: #481b2b;
  font-size: 13px;
  font-weight: 500;
  transition: transform 0.3s ease;
}

.mm-service-back:hover {
  transform: translateX(-5px);
}


/* ==============================
   CINEMATIC HERO
============================== */

.mm-service-hero {
  position: relative;
  min-height: 510px;
  display: flex;
  align-items: center;
  padding: 75px 0;
  background: #29111c;
  color: #f1e6d5;
  isolation: isolate;
  overflow: hidden;
}


/* LARGE IMAGE WITH NO CIRCULAR FRAME */

.mm-service-visual {
  position: absolute;
  top: 0;
  right: 0;
  bottom: 0;
  width: 70%;
  z-index: -1;
  overflow: hidden;
  pointer-events: none;
}

.mm-service-visual img {
  width: 100%;
  height: 100%;
  display: block;
  object-fit: cover;
  object-position: center;
  opacity: 0.92;
}


/* SEAMLESS BURGUNDY FADE */

.mm-service-visual::after {
  content: "";
  position: absolute;
  inset: 0;

  background:
    linear-gradient(
      90deg,
      #29111c 0%,
      rgba(41,17,28,0.98) 10%,
      rgba(41,17,28,0.78) 30%,
      rgba(41,17,28,0.25) 55%,
      rgba(41,17,28,0.04) 85%
    ),

    linear-gradient(
      0deg,
      #29111c 0%,
      rgba(41,17,28,0.25) 20%,
      transparent 50%
    ),

    linear-gradient(
      180deg,
      rgba(41,17,28,0.55),
      transparent 28%
    );
}


/* HERO TEXT */

.mm-service-hero-text {
  position: relative;
  z-index: 2;
  width: 52%;
  max-width: 610px;
}

.mm-service-label {
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 3px;
  text-transform: uppercase;
}

.mm-service-hero .mm-service-label {
  color: #d8b69a;
  margin-bottom: 22px;
}

.mm-service-hero h1 {
  font-size: clamp(42px, 5.2vw, 76px);
  line-height: 1.13;
  letter-spacing: -1.5px;
  color: #f1e6d5;
}

.mm-service-divider {
  width: 65px;
  height: 2px;
  margin: 24px 0;
  background: #c5a180;
}

.mm-service-description {
  max-width: 470px;
  color: #e1ceca;
  font-size: 15px;
  line-height: 1.85;
  white-space: pre-line;
  overflow-wrap: anywhere;
}

.mm-service-no-image {
  background:
    radial-gradient(
      ellipse at 80% 40%,
      #633044,
      transparent 55%
    ),
    #29111c;
}

.mm-service-no-image .mm-service-hero-text {
  width: 100%;
}


/* ==============================
   ENQUIRY BUTTON
============================== */

.mm-service-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 18px;
  padding: 17px 25px;
  border: 1px solid transparent;
  border-radius: 7px;
  background: #e8dcc7;
  color: #481b2b;
  font-size: 13px;
  font-weight: 700;
  transition:
    background 0.3s ease,
    transform 0.3s ease,
    box-shadow 0.3s ease;
}

.mm-service-hero .mm-service-button {
  margin-top: 30px;
}

.mm-service-button:hover {
  background: #f5e9d5;
  transform: translateY(-3px);
  box-shadow: 0 8px 24px rgba(0,0,0,0.12);
}

.mm-service-button:focus-visible,
.mm-service-back:focus-visible {
  outline: 2px solid #b88d65;
  outline-offset: 5px;
}


/* ==============================
   MAIN CONTENT
============================== */

.mm-service-content {
  padding: 65px 0 75px;
}

.mm-service-details {
  display: grid;
  grid-template-columns: minmax(300px, 0.85fr) minmax(0, 1.15fr);
  align-items: start;
  gap: 25px;
}

.mm-service-details-full {
  grid-template-columns: 1fr;
  max-width: 780px;
  margin: 0 auto;
}

.mm-service-info,
.mm-service-gallery-section {
  padding: 32px;
  border: 1px solid rgba(72,27,43,0.12);
  border-radius: 16px;
  background: #ece0cd;
  box-shadow: 0 8px 30px rgba(72,27,43,0.045);
}

.mm-service-info h2,
.mm-service-gallery-section h2 {
  color: #481b2b;
  font-size: clamp(26px, 3vw, 36px);
  line-height: 1.3;
  margin-bottom: 25px;
}


/* ==============================
   PRICE
============================== */

.mm-service-price {
  display: flex;
  flex-direction: column;
  gap: 9px;
  padding: 22px;
  border: 1px solid rgba(72,27,43,0.12);
  border-radius: 10px;
  background: #e1cfb7;
}

.mm-service-price-label {
  color: #795560;
  font-size: 11px;
  text-transform: uppercase;
  letter-spacing: 2px;
  font-weight: 600;
}

.mm-service-price strong {
  color: #481b2b;
  font-family: "Playfair Display", serif;
  font-size: clamp(25px, 3vw, 34px);
  font-weight: 600;
  overflow-wrap: anywhere;
}


/* ==============================
   SERVICE FEATURES
============================== */

.mm-service-features {
  margin-top: 30px;
}

.mm-service-features h3 {
  font-size: 16px;
  color: #481b2b;
  font-weight: 600;
  margin-bottom: 18px;
}

.mm-service-features ul {
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 11px;
  padding: 0;
  margin: 0;
}

.mm-service-features li {
  display: flex;
  align-items: flex-start;
  gap: 13px;
  padding: 14px;
  background: #f1e6d6;
  border: 1px solid rgba(72,27,43,0.08);
  border-radius: 8px;
  font-size: 14px;
  line-height: 1.6;
  overflow-wrap: anywhere;
}

.mm-service-check {
  width: 23px;
  height: 23px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  border-radius: 50%;
  background: #481b2b;
  color: #e8dcc7;
}


/* ==============================
   IMAGE GALLERY
============================== */

.mm-service-gallery {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px;
}

.mm-service-gallery-single {
  grid-template-columns: 1fr;
}

.mm-service-gallery-image {
  position: relative;
  aspect-ratio: 4 / 3;
  overflow: hidden;
  border-radius: 10px;
  background: #d7c7b1;
}

.mm-service-gallery-single .mm-service-gallery-image {
  aspect-ratio: 16 / 11;
}

.mm-service-gallery-image img {
  width: 100%;
  height: 100%;
  display: block;
  object-fit: cover;
  transition: transform 0.7s ease;
}

.mm-service-gallery-image:hover img {
  transform: scale(1.045);
}


/* ==============================
   VIDEO SECTION
============================== */

.mm-service-video {
  margin: 75px auto 0;
  max-width: 960px;
}

.mm-service-video-heading {
  text-align: center;
  margin-bottom: 28px;
}

.mm-service-video-heading .mm-service-label {
  color: #795560;
  margin-bottom: 12px;
}

.mm-service-video h2 {
  font-size: clamp(30px, 4vw, 46px);
  color: #481b2b;
}

.mm-service-video-player {
  overflow: hidden;
  border-radius: 14px;
  border: 5px solid #e8dcc7;
  background: #29111c;
  box-shadow: 0 12px 35px rgba(41,17,28,0.16);
}

.mm-service-video-player iframe,
.mm-service-video-player video {
  display: block;
  width: 100%;
  aspect-ratio: 16 / 9;
  border: 0;
  object-fit: contain;
}


/* ==============================
   FINAL ENQUIRY SECTION
============================== */

.mm-service-enquiry {
  margin-top: 75px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 35px;
  padding: 45px;
  overflow: hidden;
  border-radius: 16px;
  background: linear-gradient(
    115deg,
    #29111c,
    #481b2b,
    #633044
  );
  color: #e8dcc7;
}

.mm-service-enquiry h2 {
  color: #f1e6d5;
  font-size: clamp(29px, 4vw, 43px);
  line-height: 1.25;
}

.mm-service-enquiry p {
  max-width: 470px;
  margin-top: 14px;
  color: #dac4c1;
  font-size: 14px;
  line-height: 1.7;
}

.mm-service-enquiry .mm-service-button {
  flex-shrink: 0;
}


/* ==============================
   TABLET RESPONSIVE
============================== */

@media (max-width: 900px) {
  .mm-service-container {
    width: calc(100% - 48px);
  }

  .mm-service-details {
    grid-template-columns: 1fr;
  }

  .mm-service-hero-text {
    width: 60%;
  }

  .mm-service-enquiry {
    flex-direction: column;
    text-align: center;
  }
}


/* ==============================
   MOBILE RESPONSIVE
============================== */

@media (max-width: 650px) {
  .mm-service-container {
    width: calc(100% - 36px);
  }

  .mm-service-nav {
    min-height: 75px;
    gap: 12px;
  }

  .mm-service-nav .brand-name {
    font-size: 15px;
    letter-spacing: 2px;
  }

  .mm-service-nav .brand-caption {
    font-size: 8px;
    letter-spacing: 1px;
  }

  .mm-service-back {
    font-size: 11px;
  }

  .mm-service-hero {
    min-height: auto;
    padding: 280px 0 45px;
    align-items: flex-end;
  }

  .mm-service-visual {
    width: 100%;
    height: 340px;
    top: 0;
    bottom: auto;
  }

  .mm-service-visual::after {
    background: linear-gradient(
      0deg,
      #29111c 0%,
      rgba(41,17,28,0.8) 20%,
      rgba(41,17,28,0.1) 65%,
      transparent 100%
    );
  }

  .mm-service-hero-text {
    width: 100%;
    text-align: center;
    margin: 0 auto;
  }

  .mm-service-divider {
    margin: 20px auto;
  }

  .mm-service-description {
    margin: 0 auto;
    font-size: 14px;
  }

  .mm-service-no-image {
    padding: 65px 0;
  }

  .mm-service-content {
    padding: 30px 0 40px;
  }

  .mm-service-info,
  .mm-service-gallery-section {
    padding: 20px;
  }

  .mm-service-video {
    margin-top: 40px;
  }

  .mm-service-enquiry {
    margin-top: 40px;
    padding: 35px 20px;
  }

  .mm-service-button {
    padding: 15px 20px;
    font-size: 12px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .mm-service-page * {
    transition: none !important;
  }
}

`;