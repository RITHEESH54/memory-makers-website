
import Link from "next/link";
import {
  Gamepad2,
  Camera,
  Gift,
  IndianRupee,
  Image,
  MessageSquare,
  Plus,
  Search,
} from "lucide-react";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const [
    totalServices,
    activeServices,
    totalEnquiries,
    pendingEnquiries,
    gamesCount,
    photosCount,
    giftsCount,
  ] = await Promise.all([
    prisma.service.count(),
    prisma.service.count({ where: { isActive: true } }),
    prisma.enquiry.count(),
    prisma.enquiry.count({ where: { status: "PENDING" } }),
    prisma.service.count({ where: { category: "games" } }),
    prisma.service.count({ where: { category: "photos" } }),
    prisma.service.count({ where: { category: "gifts" } }),
  ]);

  const stats = [
    {
      label: "Total Services",
      value: totalServices,
      note: "Across all categories",
    },
    {
      label: "Total Enquiries",
      value: totalEnquiries,
      note: "Customer requests received",
    },
    {
      label: "Published Services",
      value: activeServices,
      note: "Currently listed",
    },
    {
      label: "Pending Enquiries",
      value: pendingEnquiries,
      note: "Require attention",
    },
  ];

  return (
    <>
      <section className="admin-welcome">
        <div>
          <p className="admin-eyebrow">YOUR BUSINESS AT A GLANCE</p>
          <h2>Welcome back.</h2>
          <p>
            Manage your experiences and keep every
            celebration running smoothly.
          </p>
        </div>

        <Link href="/admin/services/new" className="admin-add-button">
          <Plus size={17} />
          Add New Service
        </Link>
      </section>

      <section className="admin-stats">
        {stats.map((stat) => (
          <article className="admin-stat-card" key={stat.label}>
            <p>{stat.label}</p>
            <h3>{stat.value}</h3>
            <span>{stat.note}</span>
          </article>
        ))}
      </section>

      <section className="admin-content-grid">
        <div className="admin-panel">
          <div className="admin-panel-heading">
            <div>
              <p className="admin-eyebrow">YOUR COLLECTIONS</p>
              <h2>Service categories</h2>
            </div>
          </div>

          <div className="admin-category-list">
            <div>
              <Gamepad2 size={22} />
              <span>
                <strong>Games</strong>
                <small>{gamesCount} experiences</small>
              </span>
              <Link href="/admin/games">View</Link>
            </div>

            <div>
              <Camera size={22} />
              <span>
                <strong>Photos</strong>
                <small>{photosCount} experiences</small>
              </span>
              <Link href="/admin/photos">View</Link>
            </div>

            <div>
              <Gift size={22} />
              <span>
                <strong>Gifts</strong>
                <small>{giftsCount} experiences</small>
              </span>
              <Link href="/admin/gifts">View</Link>
            </div>
          </div>
        </div>

        <div className="admin-panel">
          <div className="admin-panel-heading">
            <div>
              <p className="admin-eyebrow">QUICK ACCESS</p>
              <h2>Management tools</h2>
            </div>
          </div>

          <div className="admin-quick-links">
            <Link href="/admin/services/new" className="admin-quick-link">
              <Plus size={17} />
              Create a service
            </Link>

            <Link href="/admin/pricing" className="admin-quick-link">
              <IndianRupee size={17} />
              Update pricing
            </Link>

            <Link href="/admin/media" className="admin-quick-link">
              <Image size={17} />
              Manage photographs
            </Link>

            <Link href="/admin/enquiries" className="admin-quick-link">
              <MessageSquare size={17} />
              View enquiries
            </Link>
          </div>
        </div>
      </section>

      <section className="admin-panel admin-enquiries">
        <div className="admin-panel-heading">
          <div>
            <p className="admin-eyebrow">CUSTOMER ACTIVITY</p>
            <h2>Recent enquiries</h2>
          </div>
          <Link href="/admin/enquiries" aria-label="View enquiries">
            <Search size={18} />
          </Link>
        </div>

        <div className="admin-empty-state">
          <MessageSquare size={28} />
          <h3>View your enquiries</h3>
          <p>
            Open your enquiries page to review customer requests
            and manage their celebration journey.
          </p>
          <Link href="/admin/enquiries">View All Enquiries</Link>
        </div>
      </section>

      <footer className="admin-footer">
        MEMORY MAKERS ADMINISTRATION
        <span>CRAFTING EXPERIENCES.</span>
      </footer>
    </>
  );
}
