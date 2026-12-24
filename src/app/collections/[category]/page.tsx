
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { categories } from "../../../data/services";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

type Props = {
  params: Promise<{ category: string }>;
};

function getVideoEmbedUrl(url: string) {
  try {
    const parsed = new URL(url);

    if (parsed.hostname.includes("youtu.be")) {
      const id = parsed.pathname.slice(1);
      return id ? `https://www.youtube.com/embed/${id}` : null;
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
    return null;
  }

  return null;
}

export default async function CollectionPage({ params }: Props) {
  const { category: slug } = await params;

  const category = categories.find((item) => item.id === slug);

  if (!category) notFound();

  const mediaItems = await prisma.media.findMany({
    where: {
      category: slug,
      isActive: true,
    },
    orderBy: [
      { sortOrder: "asc" },
      { createdAt: "desc" },
    ],
  });

  return (
    <main
      style={{
        minHeight: "100vh",
        background: "var(--page-bg)",
        color: "#342421",
      }}
    >
      <header
        style={{
          padding: "25px 7%",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          borderBottom: "1px solid #e7dcd2",
        }}
      >
        <Link
          href="/"
          style={{ textDecoration: "none", color: "#542633" }}
        >
          <strong style={{ display: "block", letterSpacing: "3px" }}>
            MEMORY MAKERS
          </strong>
          <small style={{ letterSpacing: "2px" }}>
            CRAFTING EXPERIENCES
          </small>
        </Link>

        <Link
          href="/"
          style={{
            display: "flex",
            alignItems: "center",
            gap: 8,
            textDecoration: "none",
            color: "#542633",
          }}
        >
          <ArrowLeft size={16} />
          Back to Home
        </Link>
      </header>

      <section
        style={{
          padding: "75px 7% 45px",
          textAlign: "center",
        }}
      >
        <p
          style={{
            color: "#98745f",
            letterSpacing: "4px",
            fontSize: 12,
          }}
        >
          EXPLORE OUR COLLECTION
        </p>

        <h1
          style={{
            fontSize: "clamp(36px, 6vw, 64px)",
            fontWeight: 400,
            margin: "15px 0",
            color: "#542633",
          }}
        >
          {category.title}
        </h1>

        <p
          style={{
            maxWidth: 650,
            margin: "0 auto",
            lineHeight: 1.8,
            color: "#75645c",
          }}
        >
          {category.description}
        </p>
      </section>

      <section
        style={{
          padding: "20px 7% 90px",
          maxWidth: 1500,
          margin: "0 auto",
        }}
      >
        {mediaItems.length > 0 ? (
          <div
            style={{
              display: "grid",
              gridTemplateColumns:
                "repeat(auto-fit, minmax(min(100%, 300px), 1fr))",
              gap: 25,
            }}
          >
            {mediaItems.map((item) => {
              const embedUrl =
                item.type === "video"
                  ? getVideoEmbedUrl(item.url)
                  : null;

              return (
                <article
                  key={item.id}
                  style={{
                    overflow: "hidden",
                    borderRadius: 12,
                    background: "var(--surface-bg)",
                    boxShadow: "0 8px 25px rgba(50,30,25,0.08)",
                  }}
                >
                  <div
                    style={{
                      aspectRatio: "4 / 3",
                      overflow: "hidden",
                      background: "#211816",
                    }}
                  >
                    {item.type === "image" ? (
                      <img
                        src={item.url}
                        alt={item.title}
                        loading="lazy"
                        style={{
                          width: "100%",
                          height: "100%",
                          objectFit: "cover",
                          display: "block",
                        }}
                      />
                    ) : embedUrl ? (
                      <iframe
                        src={embedUrl}
                        title={item.title}
                        width="100%"
                        height="100%"
                        style={{ border: 0 }}
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                        allowFullScreen
                      />
                    ) : (
                      <video
                        src={item.url}
                        controls
                        playsInline
                        preload="metadata"
                        style={{
                          width: "100%",
                          height: "100%",
                          objectFit: "contain",
                        }}
                      />
                    )}
                  </div>

                  <div style={{ padding: "16px 18px" }}>
                    <h2
                      style={{
                        color: "#542633",
                        fontSize: 17,
                        fontWeight: 500,
                        margin: 0,
                      }}
                    >
                      {item.title}
                    </h2>
                    <p
                      style={{
                        color: "#98745f",
                        fontSize: 11,
                        letterSpacing: 1,
                        marginTop: 7,
                        textTransform: "uppercase",
                      }}
                    >
                      {item.type === "image" ? "PHOTOGRAPH" : "VIDEO"}
                    </p>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div
            style={{
              textAlign: "center",
              padding: "65px 20px",
              color: "#75645c",
            }}
          >
            <h2 style={{ color: "#542633", fontWeight: 400 }}>
              Beautiful moments are on the way.
            </h2>
            <p>
              Our collection will be updated with photographs
              and videos soon.
            </p>
          </div>
        )}
      </section>

      <footer
        style={{
          padding: 28,
          textAlign: "center",
          borderTop: "1px solid #e7dcd2",
          color: "#876e64",
          fontSize: 12,
          letterSpacing: 2,
        }}
      >
        © {new Date().getFullYear()} MEMORY MAKERS. ALL RIGHTS RESERVED.
      </footer>
    </main>
  );
}
