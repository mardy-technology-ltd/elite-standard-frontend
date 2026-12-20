"use client";

import React, { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  FaTachometerAlt,
  FaBoxes,
  FaProjectDiagram,
  FaEnvelopeOpenText,
  FaNewspaper,
  FaExternalLinkAlt,
  FaSignOutAlt,
  FaBars,
  FaTimes,
  FaUserShield,
  FaDatabase,
  FaBell,
  FaSearch,
  FaCogs,
  FaBriefcase,
  FaMailBulk,
  FaHandshake,
  FaIndustry,
  FaChevronDown,
  FaSnowflake,
  FaBolt,
  FaWater,
  FaShieldAlt,
} from "react-icons/fa";

function AdminDashboardLayoutContent({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const currentCategory = searchParams.get("category");
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [adminUser, setAdminUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [pendingInquiriesCount, setPendingInquiriesCount] = useState<number>(0);

  const fetchInquiriesCount = async () => {
    try {
      const res = await fetch("/api/admin/inquiries?status=PENDING");
      if (res.ok) {
        const data = await res.json();
        setPendingInquiriesCount(data.pendingCount ?? (data.inquiries?.length || 0));
      }
    } catch (e) {
      // non-blocking
    }
  };

  useEffect(() => {
    fetch("/api/admin/me")
      .then((res) => {
        if (!res.ok) {
          router.push("/admin/login");
          return null;
        }
        return res.json();
      })
      .then((data) => {
        if (data?.user) {
          setAdminUser(data.user);
          fetchInquiriesCount();
        }
      })
      .catch(() => router.push("/admin/login"))
      .finally(() => setLoading(false));

    // Poll periodically every 25 seconds for new live incoming inquiries/leads
    const interval = setInterval(fetchInquiriesCount, 25000);
    return () => clearInterval(interval);
  }, [router, pathname]);

  const handleLogout = async () => {
    try {
      await fetch("/api/admin/logout", { method: "POST" });
      router.push("/admin/login");
      router.refresh();
    } catch (e) {
      router.push("/admin/login");
    }
  };

  const [manageServicesOpen, setManageServicesOpen] = useState<boolean>(true);

  const navItems = [
    {
      label: "Overview",
      href: "/admin",
      icon: FaTachometerAlt,
      exact: true,
    },
    {
      label: "Manage Solutions",
      href: "/admin/manage-solusions",
      icon: FaCogs,
      badge: "3",
    },
    {
      label: "Services & Solutions",
      href: "/admin/services",
      icon: FaIndustry,
      badge: "Disabled",
      disabled: true,
    },
    {
      label: "Products Catalog",
      href: "/admin/products",
      icon: FaBoxes,
      badge: "Catalog",
    },
    {
      label: "Case Studies / Projects",
      href: "/admin/projects",
      icon: FaProjectDiagram,
      badge: "Portfolio",
    },
    {
      label: "Sectors & Industries",
      href: "/admin/sectors",
      icon: FaIndustry,
      badge: "Solutions",
    },
    {
      label: "Inquiries & Leads",
      href: "/admin/inquiries",
      icon: FaEnvelopeOpenText,
      count: pendingInquiriesCount,
      badge: pendingInquiriesCount > 0 ? `${pendingInquiriesCount} New` : "Active",
    },
    {
      label: "Careers & Jobs",
      href: "/admin/careers",
      icon: FaBriefcase,
      badge: "Hiring",
    },
    {
      label: "Newsletter & Subscribers",
      href: "/admin/newsletter",
      icon: FaMailBulk,
      badge: "Audience",
    },
    {
      label: "Clients & Partners",
      href: "/admin/clients",
      icon: FaHandshake,
      badge: "Corporate",
    },
    {
      label: "Privacy & Terms",
      href: "/admin/legal",
      icon: FaShieldAlt,
      badge: "Legal",
    },
  ];

  if (loading) {
    return <AdminShellSkeleton />;
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex font-sans antialiased">
      {/* Mobile Sidebar Backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar Navigation */}
      <aside
        className={`fixed top-0 bottom-0 left-0 z-50 w-72 bg-slate-900 border-r border-slate-800 flex flex-col transition-transform duration-300 ease-in-out lg:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Brand Header */}
        <div className="p-4 border-b border-slate-800 flex items-center justify-between">
          <Link href="/admin" className="flex items-center gap-3">
            <div className="bg-white/95 p-1.5 rounded-xl shadow-md border border-slate-700/50 flex items-center justify-center shrink-0">
              <Image
                src="/assets/logo.svg"
                alt="Elite Standard Limited"
                width={36}
                height={36}
                className="object-contain"
                priority
              />
            </div>
            <div className="flex flex-col">
              <span className="font-heading font-black text-sm text-white tracking-wide leading-tight">
                ELITE STANDARD
              </span>
              <span className="text-[10px] font-bold text-amber-400 uppercase tracking-widest">
                Admin Portal
              </span>
            </div>
          </Link>
          <button
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden text-slate-400 hover:text-white p-2"
          >
            <FaTimes />
          </button>
        </div>

        {/* Database & System Status Tag */}
        <div className="px-5 py-3 bg-slate-950/60 border-b border-slate-800/80 flex items-center justify-between text-xs">
          <div className="flex items-center gap-2">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            <span className="text-slate-300 font-medium">Supabase Postgres</span>
          </div>
          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-blue-500/20 text-blue-400 border border-blue-500/30">
            PROD
          </span>
        </div>

        {/* Navigation Items */}
        <div className="flex-1 overflow-y-auto px-4 py-5 space-y-1.5">
          <p className="px-3 text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2">
            Administration
          </p>
          {navItems.map((item) => {
            const isActive = item.exact
              ? pathname === item.href
              : pathname.startsWith(item.href);

            const Icon = item.icon;

            if (item.disabled) {
              return (
                <div
                  key={item.href}
                  className="flex items-center justify-between px-3.5 py-3 rounded-xl text-sm font-semibold opacity-40 cursor-not-allowed text-slate-500 bg-slate-950/40 border border-dashed border-slate-800 select-none"
                  title="Services & Solutions is temporarily disabled"
                >
                  <div className="flex items-center gap-3">
                    <Icon className="text-base text-slate-600" />
                    <span>{item.label}</span>
                  </div>
                  <span className="text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-slate-800 text-slate-500 border border-slate-700/50">
                    Disabled
                  </span>
                </div>
              );
            }

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center justify-between px-3.5 py-3 rounded-xl text-sm font-semibold transition-all ${
                  isActive
                    ? "bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg shadow-blue-600/20"
                    : "text-slate-300 hover:text-white hover:bg-slate-800/60"
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon className={`text-base ${isActive ? "text-white" : "text-slate-400"}`} />
                  <span>{item.label}</span>
                </div>
                {item.href === "/admin/inquiries" && pendingInquiriesCount > 0 ? (
                  <span
                    className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full flex items-center gap-1 shadow-md transition-all ${
                      isActive
                        ? "bg-amber-400 text-slate-950 font-black animate-pulse"
                        : "bg-red-500 text-white animate-pulse shadow-red-500/30"
                    }`}
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-white inline-block animate-ping" />
                    <span>{pendingInquiriesCount} New</span>
                  </span>
                ) : (
                  item.badge && !isActive && (
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 border border-slate-700">
                      {item.badge}
                    </span>
                  )
                )}
              </Link>
            );
          })}

          <div className="pt-6">
            <p className="px-3 text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2">
              Quick Shortcuts
            </p>
            <Link
              href="/products"
              target="_blank"
              className="flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm text-slate-400 hover:text-white hover:bg-slate-800/40 transition-colors"
            >
              <span>Live Products Page</span>
              <FaExternalLinkAlt className="text-xs text-slate-400" />
            </Link>
            <Link
              href="/projects"
              target="_blank"
              className="flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm text-slate-400 hover:text-white hover:bg-slate-800/40 transition-colors"
            >
              <span>Live Projects Page</span>
              <FaExternalLinkAlt className="text-xs text-slate-400" />
            </Link>
          </div>
        </div>

        {/* Current Admin User & Logout */}
        <div className="p-4 border-t border-slate-800 bg-slate-950/40">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 to-cyan-500 flex items-center justify-center text-white font-bold text-sm shadow">
              <FaUserShield className="text-lg" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-bold text-white truncate">
                {adminUser?.name || "Admin"}
              </p>
              <p className="text-xs text-slate-400 truncate">
                {adminUser?.email || "admin@elitestandard.com"}
              </p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-lg bg-slate-800/80 hover:bg-red-500/20 text-slate-300 hover:text-red-400 border border-slate-700/60 hover:border-red-500/30 text-xs font-semibold transition-all"
          >
            <FaSignOutAlt />
            <span>Sign Out Session</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 lg:pl-72">
        {/* Top Header Bar */}
        <header className="h-16 border-b border-slate-800 bg-slate-900/60 backdrop-blur-xl sticky top-0 z-30 flex items-center justify-between px-4 sm:px-8">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden text-slate-400 hover:text-white p-2 rounded-lg bg-slate-800/60"
            >
              <FaBars />
            </button>
            <div className="hidden sm:block">
              <span className="text-xs font-medium text-slate-400">Elite Standard Management /</span>
              <h1 className="text-base font-bold text-white tracking-tight capitalize">
                {pathname === "/admin"
                  ? "Dashboard Overview"
                  : pathname.replace("/admin/", "").replace("-", " ")}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {!pathname.startsWith("/admin/sectors") && (
              <>
                <Link
                  href="/admin/inquiries"
                  className="relative p-2 rounded-lg bg-slate-800/80 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700 transition-colors"
                  title={pendingInquiriesCount > 0 ? `${pendingInquiriesCount} new pending inquiries` : "Inquiries & Leads"}
                >
                  <FaBell className="text-sm" />
                  {pendingInquiriesCount > 0 && (
                    <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-red-500 text-white text-[10px] font-black flex items-center justify-center animate-pulse shadow-md shadow-red-500/50">
                      {pendingInquiriesCount}
                    </span>
                  )}
                </Link>

                <Link
                  href="/"
                  target="_blank"
                  className="hidden sm:inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-slate-800/80 hover:bg-slate-700 text-xs font-semibold text-slate-200 border border-slate-700 transition-colors"
                >
                  <FaExternalLinkAlt className="text-xs text-blue-400" />
                  <span>View Live Website</span>
                </Link>
              </>
            )}

            <button
              onClick={handleLogout}
              className="sm:hidden text-slate-400 hover:text-red-400 p-2"
              title="Sign Out"
            >
              <FaSignOutAlt />
            </button>
          </div>
        </header>

        {/* Page Body */}
        <main className="flex-1 p-4 sm:p-6 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  );
}

function AdminShellSkeleton() {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex font-sans antialiased animate-pulse">
      {/* Sidebar Skeleton */}
      <aside className="hidden lg:flex fixed top-0 bottom-0 left-0 w-72 bg-slate-900 border-r border-slate-800 flex-col">
        <div className="p-4 border-b border-slate-800 flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-slate-800" />
          <div className="space-y-1.5">
            <div className="h-3.5 w-28 rounded bg-slate-800" />
            <div className="h-2.5 w-20 rounded bg-slate-800/70" />
          </div>
        </div>
        <div className="px-5 py-3 border-b border-slate-800/80 flex items-center justify-between">
          <div className="h-3 w-32 rounded bg-slate-800" />
          <div className="h-4 w-10 rounded bg-blue-500/20" />
        </div>
        <div className="flex-1 px-4 py-5 space-y-2.5">
          {Array.from({ length: 8 }).map((_, idx) => (
            <div key={idx} className="h-10 w-full rounded-xl bg-slate-800/60" />
          ))}
        </div>
      </aside>

      {/* Main Content Skeleton */}
      <div className="flex-1 flex flex-col min-w-0 lg:pl-72">
        <header className="h-16 border-b border-slate-800 bg-slate-900/60 flex items-center justify-between px-4 sm:px-8">
          <div className="space-y-1.5">
            <div className="h-2.5 w-36 rounded bg-slate-800" />
            <div className="h-4 w-40 rounded bg-slate-800" />
          </div>
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-slate-800" />
            <div className="h-8 w-36 rounded-lg bg-slate-800 hidden sm:block" />
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6">
          <div className="space-y-8 max-w-7xl mx-auto">
            <div className="h-36 rounded-2xl bg-slate-900/90 border border-slate-800" />
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {Array.from({ length: 8 }).map((_, idx) => (
                <div key={idx} className="h-44 rounded-2xl bg-slate-900/90 border border-slate-800" />
              ))}
            </div>
            <div className="h-64 rounded-2xl bg-slate-900/90 border border-slate-800" />
          </div>
        </main>
      </div>
    </div>
  );
}

export default function AdminDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense fallback={<AdminShellSkeleton />}>
      <AdminDashboardLayoutContent>{children}</AdminDashboardLayoutContent>
    </Suspense>
  );
}
