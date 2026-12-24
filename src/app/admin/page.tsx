import Link from "next/link";
import {
  Gamepad2,
  Camera,
  Gift,
  MessageSquare,
  ArrowUpRight,
} from "lucide-react";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const [
    totalServices,
    activeServices,
    enquiryGroups,
    gamesCount,
    photosCount,
    giftsCount,
  ] = await Promise.all([
    prisma.service.count(),
    prisma.service.count({
      where: { isActive: true },
    }),
    prisma.enquiry.groupBy({
      by: ["status"],
      _count: { _all: true },
    }),
    prisma.service.count({
      where: { category: "games" },
    }),
    prisma.service.count({
      where: { category: "photos" },
    }),
    prisma.service.count({
      where: { category: "gifts" },
    }),
  ]);

  const statusCounts = new Map(
    enquiryGroups.map((item) => [
      item.status,
      item._count._all,
    ])
  );

  const getCount = (status: string) =>
    statusCounts.get(status) || 0;

  const totalEnquiries = enquiryGroups.reduce(
    (sum, item) => sum + item._count._all,
    0
  );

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
      value: getCount("PENDING"),
      note: "Require attention",
    },
  ];

  const statuses = [
    {
      label: "Completed",
      count: getCount("COMPLETED"),
      color: "#528165",
    },
    {
      label: "Pending",
      count: getCount("PENDING"),
      color: "#C49442",
    },
    {
      label: "Confirmed",
      count: getCount("CONFIRMED"),
      color: "#803D54",
    },
    {
      label: "Contacted",
      count: getCount("CONTACTED"),
      color: "#648BA5",
    },
    {
      label: "Cancelled",
      count: getCount("CANCELLED"),
      color: "#A39A93",
    },
  ];

  const otherCount =
    totalEnquiries -
    statuses.reduce((sum, item) => sum + item.count, 0);

  if (otherCount > 0) {
    statuses.push({
      label: "Other",
      count: otherCount,
      color: "#80756E",
    });
  }

  const collections = [
    {
      title: "Games",
      count: gamesCount,
      icon: Gamepad2,
    },
    {
      title: "Photos",
      count: photosCount,
      icon: Camera,
    },
    {
      title: "Gifts",
      count: giftsCount,
      icon: Gift,
    },
  ];

  let percentage = 0;

  const gradientStops = statuses
    .filter((item) => item.count > 0)
    .map((item) => {
      const start = percentage;

      percentage +=
        (item.count / totalEnquiries) * 100;

      return `${item.color} ${start}% ${percentage}%`;
    });

  const chartBackground =
    totalEnquiries > 0
      ? `conic-gradient(${gradientStops.join(",")})`
      : "#cdbda6";

  return (
    <div className="overview-dashboard">

      {/* WELCOME */}

      <section className="admin-welcome">
        <div>
          <p className="admin-eyebrow">
            YOUR BUSINESS AT A GLANCE
          </p>

          <h2>Welcome back.</h2>

          <p>
            Manage your experiences and monitor
            your customer enquiries.
          </p>
        </div>
      </section>

      {/* FOUR STATISTICS CARDS */}

      <section className="admin-stats">
        {stats.map((stat) => (
          <article
            className="admin-stat-card"
            key={stat.label}
          >
            <p>{stat.label}</p>
            <h3>{stat.value}</h3>
            <span>{stat.note}</span>
          </article>
        ))}
      </section>

      <div className="overview-grid">

        {/* ENQUIRY CIRCULAR CHART */}

        <section className="overview-card overview-analytics">
          <div className="overview-heading">
            <h2>Enquiry Overview</h2>
            <p>Track the progress of customer enquiries.</p>
          </div>

          <div
            className="overview-donut"
            style={{ background: chartBackground }}
            aria-hidden="true"
          >
            <div className="overview-donut-center">
              <strong>{totalEnquiries}</strong>
              <span>Total Enquiries</span>
            </div>
          </div>

          <div className="overview-status-list">
            {statuses.map((item) => (
              <div
                className="overview-status-row"
                key={item.label}
              >
                <span
                  className="overview-status-dot"
                  style={{ background: item.color }}
                />

                <span>{item.label}</span>

                <strong>{item.count}</strong>
              </div>
            ))}
          </div>
        </section>

        {/* YOUR COLLECTIONS */}

        <section className="overview-card overview-collections">
          <div className="overview-heading">
            <p className="admin-eyebrow">
              YOUR COLLECTIONS
            </p>

            <h2>Service categories</h2>
          </div>

          <div className="overview-collection-list">
            {collections.map((item) => {
              const Icon = item.icon;

              return (
                <div
                  className="overview-collection-row"
                  key={item.title}
                >
                  <div className="overview-category-icon">
                    <Icon size={20} />
                  </div>

                  <div className="overview-collection-info">
                    <strong>{item.title}</strong>

                    <span>
                      {item.count} experiences
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          <Link
            href="/admin/services"
            className="overview-text-link"
          >
            Manage Services
            <ArrowUpRight size={16} />
          </Link>
        </section>

        {/* CUSTOMER ACTIVITY */}

        <section className="overview-card overview-activity">
          <div className="overview-heading">
            <p className="admin-eyebrow">
              CUSTOMER ACTIVITY
            </p>

            <h2>Recent enquiries</h2>
          </div>

          <div className="overview-activity-content">
            <MessageSquare size={30} />

            <h3>View your enquiries</h3>

            <p>
              Review customer requests and manage
              their celebration journey.
            </p>

            <Link
              href="/admin/enquiries"
              className="overview-action-button"
            >
              View All Enquiries
              <ArrowUpRight size={15} />
            </Link>
          </div>
        </section>

      </div>

      <footer className="admin-footer">
        MEMORY MAKERS ADMINISTRATION
        <span>CRAFTING EXPERIENCES.</span>
      </footer>
    </div>
  );
}