
"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import {
  LayoutDashboard,
  Package,
  MessageSquare,
  Image,
  Settings,
  LogOut,
  ArrowUpRight,
  Bell,
  Clock3,
  Loader2,
  UserRound,
  RefreshCw,
} from "lucide-react";

const menuItems = [
  { label: "Overview", icon: LayoutDashboard, href: "/admin" },
  { label: "Enquiries", icon: MessageSquare, href: "/admin/enquiries" },
  { label: "Media Library", icon: Image, href: "/admin/media" },
  { label: "Settings", icon: Settings, href: "/admin/settings" },
  { label: "Services", icon: Package, href: "/admin/services" },
];

type NotificationItem = {
  id: string;
  name: string;
  eventType: string | null;
  createdAt: string;
  status: string;
};

type AdminProfile = {
  id: string;
  name: string;
  email: string;
};

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();

  // Notification states
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [notificationCount, setNotificationCount] = useState(0);
  const [notificationOpen, setNotificationOpen] = useState(false);
  const [notificationLoading, setNotificationLoading] = useState(false);
  const [notificationError, setNotificationError] = useState("");

  // Admin profile states
  const [profile, setProfile] = useState<AdminProfile | null>(null);
  const [profileOpen, setProfileOpen] = useState(false);
  const [profileLoading, setProfileLoading] = useState(false);
  const [profileError, setProfileError] = useState("");

  // Load notifications
  const loadNotifications = useCallback(async () => {
    try {
      setNotificationLoading(true);
      setNotificationError("");

      const response = await fetch("/api/admin/notifications", {
        cache: "no-store",
      });

      if (!response.ok) {
        throw new Error("Unable to load notifications.");
      }

      const data = await response.json();

      setNotifications(data.enquiries || []);
      setNotificationCount(data.count || 0);
    } catch (error) {
      console.error("Notification loading error:", error);
      setNotificationError("Unable to load notifications.");
    } finally {
      setNotificationLoading(false);
    }
  }, []);

  useEffect(() => {
    if (pathname === "/admin/login") return;

    void loadNotifications();
  }, [loadNotifications, pathname]);

  // Load administrator profile
  async function handleProfileClick() {
    const opening = !profileOpen;

    setProfileOpen(opening);

    if (!opening || profile) return;

    try {
      setProfileLoading(true);
      setProfileError("");

      const response = await fetch("/api/admin/profile", {
        cache: "no-store",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Unable to load administrator profile."
        );
      }

      setProfile(data);
    } catch (error) {
      setProfileError(
        error instanceof Error
          ? error.message
          : "Unable to load profile."
      );
    } finally {
      setProfileLoading(false);
    }
  }

  async function handleLogout() {
    try {
      const response = await fetch("/api/admin/logout", {
        method: "POST",
      });

      if (response.ok) {
        router.push("/admin/login");
        router.refresh();
      }
    } catch (error) {
      console.error("Logout error:", error);
    }
  }

  if (pathname === "/admin/login") {
    return <>{children}</>;
  }

  const pageTitle =
    menuItems.find((item) => item.href === pathname)?.label ||
    (pathname.startsWith("/admin/services")
      ? "Services"
      : pathname.startsWith("/admin/settings")
        ? "Settings"
        : pathname.startsWith("/admin/media")
          ? "Media Library"
          : "Administration");

  function handleNotificationClick() {
    const opening = !notificationOpen;

    setNotificationOpen(opening);
    setProfileOpen(false);

    if (opening) {
      void loadNotifications();
    }
  }

  return (
    <main className="admin-layout">
      <style jsx>{`
        /* BREADCRUMB */

        .admin-breadcrumb {
          display: flex;
          align-items: center;
          gap: 9px;
        }

        .admin-breadcrumb a {
          color: inherit;
          text-decoration: none;
          cursor: pointer;
          transition: color .3s ease;
        }

        .admin-breadcrumb a:hover {
          color: #a97880;
        }

        .admin-breadcrumb span {
          opacity: .5;
        }

        /* HEADER ACTIONS */

        .notification-wrapper,
        .profile-wrapper {
          position: relative;
        }

        .notification-button {
          position: relative;
          display: grid;
          place-items: center;
        }

        .notification-count {
          position: absolute;
          top: -6px;
          right: -7px;
          min-width: 17px;
          height: 17px;
          padding: 0 4px;
          display: grid;
          place-items: center;
          background: #9b4351;
          color: white;
          border: 2px solid #f7f2eb;
          border-radius: 20px;
          font-size: 9px;
          font-weight: 600;
        }

        /* NOTIFICATION DROPDOWN */

        .notification-panel {
          position: absolute;
          z-index: 1000;
          top: calc(100% + 17px);
          right: -65px;
          width: 340px;
          max-width: calc(100vw - 30px);
          background: #fffdfa;
          border: 1px solid #eadfd5;
          border-radius: 12px;
          box-shadow: 0 15px 45px rgba(38, 19, 25, .18);
          overflow: hidden;
          color: #392723;
        }

        .notification-heading {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 19px;
          border-bottom: 1px solid #eee5dc;
        }

        .notification-heading h3 {
          margin: 0;
          color: #542633;
          font-family: Georgia, serif;
          font-weight: 400;
          font-size: 19px;
        }

        .notification-heading span {
          display: block;
          color: #947f73;
          font-size: 10px;
          margin-top: 5px;
        }

        .notification-refresh {
          border: none;
          background: #f4ece6;
          color: #754553;
          border-radius: 7px;
          padding: 8px;
          cursor: pointer;
        }

        .notification-item {
          display: flex;
          gap: 12px;
          padding: 15px 18px;
          border-bottom: 1px solid #f0e9e3;
          text-decoration: none;
          color: inherit;
          transition: background .2s;
        }

        .notification-item:hover {
          background: #f8f1eb;
        }

        .notification-icon {
          width: 36px;
          height: 36px;
          flex-shrink: 0;
          display: grid;
          place-items: center;
          background: #f2e7df;
          color: #754553;
          border-radius: 50%;
        }

        .notification-details {
          min-width: 0;
          flex: 1;
        }

        .notification-details strong {
          display: block;
          color: #542633;
          font-size: 12px;
          margin-bottom: 5px;
          overflow-wrap: anywhere;
        }

        .notification-details p {
          color: #86756b;
          font-size: 10px;
          margin: 0 0 7px;
        }

        .notification-details small {
          display: flex;
          align-items: center;
          gap: 5px;
          color: #a28c7e;
          font-size: 9px;
        }

        .notification-empty {
          padding: 35px 20px;
          text-align: center;
          color: #927d72;
        }

        .notification-empty h4 {
          color: #542633;
          font-family: Georgia, serif;
          font-weight: 400;
          font-size: 17px;
          margin: 12px 0 6px;
        }

        .notification-empty p {
          font-size: 10px;
          margin: 0;
          line-height: 1.7;
        }

        .notification-footer {
          padding: 14px;
          text-align: center;
          background: #f8f3ee;
        }

        .notification-footer a {
          color: #754553;
          font-size: 11px;
          font-weight: 600;
          text-decoration: none;
        }

        .notification-footer a:hover {
          text-decoration: underline;
        }

        .notification-error {
          padding: 20px;
          color: #a33b30;
          font-size: 11px;
          text-align: center;
        }

        .notification-error button {
          border: none;
          background: transparent;
          color: #754553;
          cursor: pointer;
          margin-top: 10px;
        }

        /* ADMIN PROFILE */

        .profile-trigger {
          border: none;
          cursor: pointer;
          transition: transform .25s ease, box-shadow .25s ease;
        }

        .profile-trigger:hover {
          transform: translateY(-2px);
          box-shadow: 0 0 15px rgba(169, 120, 128, .35);
        }

        .profile-dropdown {
          position: absolute;
          top: calc(100% + 15px);
          right: 0;
          width: 285px;
          max-width: calc(100vw - 30px);
          background: #fffdfa;
          border: 1px solid #eadfd5;
          border-radius: 12px;
          box-shadow: 0 15px 45px rgba(38, 19, 25, .18);
          z-index: 2000;
          padding: 12px;
          color: #542633;
        }

        .profile-dropdown-heading {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 13px 8px 18px;
          border-bottom: 1px solid #eee5dc;
          margin-bottom: 10px;
        }

        .profile-large-avatar {
          width: 45px;
          height: 45px;
          flex-shrink: 0;
          border-radius: 50%;
          background: #542633;
          color: #fff;
          display: grid;
          place-items: center;
          font-family: Georgia, serif;
          font-size: 17px;
        }

        .profile-dropdown-heading strong,
        .profile-dropdown-heading small {
          display: block;
          overflow-wrap: anywhere;
        }

        .profile-dropdown-heading strong {
          font-size: 12px;
          margin-bottom: 5px;
        }

        .profile-dropdown-heading small {
          color: #927d72;
          font-size: 10px;
        }

        .profile-dropdown-link,
        .profile-dropdown-logout {
          width: 100%;
          box-sizing: border-box;
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 12px;
          border: none;
          border-radius: 7px;
          background: transparent;
          color: #64434b;
          text-decoration: none;
          font-family: inherit;
          font-size: 12px;
          text-align: left;
          cursor: pointer;
        }

        .profile-dropdown-link:hover,
        .profile-dropdown-logout:hover {
          background: #f5eee8;
        }

        .profile-dropdown-logout {
          color: #a04444;
        }

        .profile-error {
          color: #a04444;
          font-size: 11px;
          padding: 8px;
          line-height: 1.6;
        }

        .profile-loading {
          padding: 15px 8px;
          color: #927d72;
          font-size: 11px;
          display: flex;
          align-items: center;
          gap: 8px;
        }

        @media (max-width: 480px) {
          .notification-panel {
            position: fixed;
            top: 75px;
            right: 12px;
            width: 340px;
          }

          .profile-dropdown {
            position: fixed;
            top: 75px;
            right: 12px;
          }
        }
      `}</style>

      {/* SIDEBAR */}

      <aside className="admin-sidebar">
        <Link href="/admin" className="admin-brand">
          <span>MM</span>
          <div>
            <strong>MEMORY MAKERS</strong>
            <small>ADMINISTRATION</small>
          </div>
        </Link>

        <p className="admin-menu-label">WORKSPACE</p>

        <nav className="admin-menu">
          {menuItems.map((item) => {
            const Icon = item.icon;

            const active =
              pathname === item.href ||
              (item.href !== "/admin" &&
                pathname.startsWith(item.href + "/"));

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`admin-menu-item ${active ? "active" : ""}`}
              >
                <Icon size={18} />
                <span>{item.label}</span>
                <ArrowUpRight size={13} />
              </Link>
            );
          })}
        </nav>

        <button
          className="admin-logout"
          type="button"
          onClick={handleLogout}
        >
          <LogOut size={17} />
          Sign Out
        </button>
      </aside>

      {/* MAIN CONTENT */}

      <section className="admin-main">
        <header className="admin-topbar">
          <div>
            <p className="admin-breadcrumb">
              <Link href="/">MEMORY MAKERS</Link>
              <span>/</span>
              <Link href="/admin">ADMIN</Link>
            </p>

            <h1>{pageTitle}</h1>
          </div>

          <div className="admin-top-actions">

            {/* NOTIFICATIONS */}

            <div className="notification-wrapper">
              <button
                type="button"
                className="notification-button"
                aria-label="Notifications"
                aria-expanded={notificationOpen}
                onClick={handleNotificationClick}
              >
                <Bell size={19} />

                {notificationCount > 0 && (
                  <span className="notification-count">
                    {notificationCount > 99 ? "99+" : notificationCount}
                  </span>
                )}
              </button>

              {notificationOpen && (
                <div className="notification-panel">
                  <div className="notification-heading">
                    <div>
                      <h3>Notifications</h3>
                      <span>
                        {notificationCount} pending enquiry(s)
                      </span>
                    </div>

                    <button
                      type="button"
                      className="notification-refresh"
                      aria-label="Refresh notifications"
                      onClick={() => void loadNotifications()}
                    >
                      <RefreshCw
                        size={15}
                        className={
                          notificationLoading ? "animate-spin" : ""
                        }
                      />
                    </button>
                  </div>

                  {notificationLoading ? (
                    <div className="notification-empty">
                      <Loader2 size={23} />
                      <p>Loading notifications...</p>
                    </div>
                  ) : notificationError ? (
                    <div className="notification-error">
                      {notificationError}

                      <button
                        type="button"
                        onClick={() => void loadNotifications()}
                      >
                        Try again
                      </button>
                    </div>
                  ) : notifications.length === 0 ? (
                    <div className="notification-empty">
                      <Bell size={27} />
                      <h4>All caught up!</h4>
                      <p>You don't have any pending enquiries.</p>
                    </div>
                  ) : (
                    notifications.map((item) => (
                      <Link
                        key={item.id}
                        href="/admin/enquiries"
                        className="notification-item"
                        onClick={() => setNotificationOpen(false)}
                      >
                        <div className="notification-icon">
                          <MessageSquare size={17} />
                        </div>

                        <div className="notification-details">
                          <strong>{item.name}</strong>

                          <p>
                            New enquiry
                            {item.eventType
                              ? ` · ${item.eventType}`
                              : ""}
                          </p>

                          <small>
                            <Clock3 size={11} />
                            {new Date(item.createdAt).toLocaleDateString(
                              "en-IN",
                              {
                                day: "numeric",
                                month: "short",
                                year: "numeric",
                              }
                            )}
                          </small>
                        </div>
                      </Link>
                    ))
                  )}

                  <div className="notification-footer">
                    <Link
                      href="/admin/enquiries"
                      onClick={() => setNotificationOpen(false)}
                    >
                      View All Enquiries →
                    </Link>
                  </div>
                </div>
              )}
            </div>

            {/* ADMIN PROFILE */}

            <div className="profile-wrapper">
              <button
                type="button"
                className="admin-avatar profile-trigger"
                onClick={() => {
                  setNotificationOpen(false);
                  void handleProfileClick();
                }}
                aria-label="Admin profile"
                aria-expanded={profileOpen}
              >
                MM
              </button>

              {profileOpen && (
                <div className="profile-dropdown">
                  <div className="profile-dropdown-heading">
                    <div className="profile-large-avatar">
                      MM
                    </div>

                    <div>
                      <strong>
                        {profileLoading
                          ? "Loading..."
                          : profile?.name || "Administrator"}
                      </strong>

                      <small>
                        {profile?.email || "Admin account"}
                      </small>
                    </div>
                  </div>

                  {profileLoading && (
                    <div className="profile-loading">
                      <Loader2 size={15} />
                      Loading administrator profile...
                    </div>
                  )}

                  {profileError && (
                    <div className="profile-error">
                      {profileError}
                      <button
                        type="button"
                        onClick={() => {
                          setProfile(null);
                          void handleProfileClick();
                        }}
                        className="profile-dropdown-link"
                      >
                        Try again
                      </button>
                    </div>
                  )}

                  <Link
                    href="/admin/settings"
                    className="profile-dropdown-link"
                    onClick={() => setProfileOpen(false)}
                  >
                    <UserRound size={16} />
                    My Settings
                  </Link>

                  <button
                    type="button"
                    className="profile-dropdown-logout"
                    onClick={handleLogout}
                  >
                    <LogOut size={16} />
                    Sign Out
                  </button>
                </div>
              )}
            </div>

          </div>
        </header>

        {children}
      </section>
    </main>
  );
}
