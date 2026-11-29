
"use client";

import Link from "next/link";
import {
  LayoutDashboard,
  Package,
  MessageSquare,
  Image,
  Settings,
  ArrowUpRight,
  Plus,
  Eye,
  Clock,
  CalendarDays,
  ChevronRight
} from "lucide-react";

const stats = [
  { label: "Total Services", value: "17", icon: Package },
  { label: "New Enquiries", value: "08", icon: MessageSquare },
  { label: "Published Services", value: "14", icon: Eye },
  { label: "Gallery Items", value: "—", icon: Image }
];

const quickLinks = [
  {
    title: "Manage Services",
    description: "Add, edit and organise your experiences.",
    href: "/admin/services",
    icon: Package
  },
  {
    title: "Manage Enquiries",
    description: "Review customer enquiries.",
    href: "/admin/enquiries",
    icon: MessageSquare
  },
  {
    title: "Media Library",
    description: "Manage photographs and videos.",
    href: "/admin/media",
    icon: Image
  },
  {
    title: "Website Settings",
    description: "Manage website content and preferences.",
    href: "/admin/settings",
    icon: Settings
  }
];

export default function AdminDashboard() {
  return (
    <main className="admin-dashboard">

      <aside className="admin-sidebar">

        <Link href="/" className="admin-brand">
          <span>MM</span>
          <div>
            <strong>MEMORY MAKERS</strong>
            <small>ADMINISTRATION</small>
          </div>
        </Link>

        <p className="admin-sidebar-label">WORKSPACE</p>

        <nav className="admin-sidebar-nav">

          <Link href="/admin" className="active">
            <LayoutDashboard size={17} />
            Dashboard
          </Link>

          <Link href="/admin/services">
            <Package size={17} />
            Services
          </Link>

          <Link href="/admin/enquiries">
            <MessageSquare size={17} />
            Enquiries
          </Link>

          <Link href="/admin/media">
            <Image size={17} />
            Media Library
          </Link>

        </nav>

        <p className="admin-sidebar-label">CONFIGURATION</p>

        <nav className="admin-sidebar-nav">
          <Link href="/admin/settings">
            <Settings size={17} />
            Website Settings
          </Link>
        </nav>

        <div className="admin-sidebar-bottom">
          <Link href="/">
            <ArrowUpRight size={16} />
            View Website
          </Link>
          <span>MEMORY MAKERS © 2026</span>
        </div>

      </aside>

      <section className="admin-main">

        <header className="admin-topbar">
          <div>
            <span>WORKSPACE / OVERVIEW</span>
            <h2>Dashboard</h2>
          </div>

          <div className="admin-topbar-right">
            <span className="admin-online-dot" />
            <span>Admin workspace</span>
          </div>
        </header>

        <div className="admin-dashboard-content">

          <section className="admin-welcome">
            <div>
              <p className="admin-eyebrow">
                YOUR CREATIVE WORKSPACE
              </p>

              <h1>Welcome to Memory Makers.</h1>

              <p>
                Manage your experiences, enquiries and
                everything that makes your events memorable.
              </p>
            </div>

            <Link
              href="/admin/services/new"
              className="admin-add-service"
            >
              <Plus size={17} />
              Add New Service
            </Link>
          </section>

          <section className="admin-stats-grid">

            {stats.map((stat) => {
              const Icon = stat.icon;

              return (
                <article className="admin-dashboard-stat" key={stat.label}>
                  <div className="admin-stat-top">
                    <span>{stat.label}</span>
                    <Icon size={19} />
                  </div>

                  <strong>{stat.value}</strong>
                </article>
              );
            })}

          </section>

          <section className="admin-dashboard-section">

            <div className="admin-section-heading">
              <div>
                <p className="admin-eyebrow">CONTROL CENTRE</p>
                <h2>Manage your website.</h2>
              </div>
            </div>

            <div className="admin-quick-grid">

              {quickLinks.map((item) => {
                const Icon = item.icon;

                return (
                  <Link
                    href={item.href}
                    className="admin-quick-card"
                    key={item.title}
                  >
                    <div className="admin-quick-icon">
                      <Icon size={21} />
                    </div>

                    <h3>{item.title}</h3>

                    <p>{item.description}</p>

                    <span>
                      Open section <ChevronRight size={15} />
                    </span>
                  </Link>
                );
              })}

            </div>

          </section>

          <section className="admin-dashboard-bottom">

            <div className="admin-dashboard-info">
              <div className="admin-info-icon">
                <CalendarDays size={20} />
              </div>

              <div>
                <p className="admin-eyebrow">EVENT MANAGEMENT</p>
                <h3>Keep every experience organised.</h3>
                <p>
                  Your service catalogue is the starting point
                  for managing your event offerings.
                </p>

                <Link href="/admin/services">
                  Explore services <ArrowUpRight size={15} />
                </Link>
              </div>
            </div>

            <div className="admin-dashboard-info">
              <div className="admin-info-icon">
                <Clock size={20} />
              </div>

              <div>
                <p className="admin-eyebrow">CUSTOMER ENQUIRIES</p>
                <h3>Stay connected with your customers.</h3>
                <p>
                  Review incoming requests and prepare
                  personalised quotations.
                </p>

                <Link href="/admin/enquiries">
                  View enquiries <ArrowUpRight size={15} />
                </Link>
              </div>
            </div>

          </section>

          <footer className="admin-dashboard-footer">
            MEMORY MAKERS · ADMINISTRATION PANEL
          </footer>

        </div>

      </section>

    </main>
  );
}
