// ─── Presentation Layer: Admin Sidebar ───
// Side navigation menu untuk dashboard admin dengan support sub-menu

"use client";

import { useState, useEffect } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import {
  LayoutDashboard,
  Home,
  FolderOpen,
  PenLine,
  Users,
  Wrench,
  Inbox,
  Handshake,
  MessageSquare,
  FolderKanban,
  CheckSquare,
  CalendarDays,
  TrendingUp,
  Receipt,
  UserCog,
  Settings,
  X,
  ChevronDown,
  Layers,
  Cpu,
  Star,
  List,
  Tag,
  FileEdit,
  Briefcase,
  Building2,
  Building,
  Sparkles,
  UserCheck,
  MessageSquareQuote,
  MonitorPlay,
  HelpCircle,
} from "lucide-react";

type SidebarProps = {
  isOpen: boolean;
  onClose: () => void;
};

/** Sub-menu item */
type SubMenuItem = {
  label: string;
  href: string;
};

/** Menu item (bisa punya sub-menu) */
type MenuItem = {
  label: string;
  href: string;
  icon: React.ReactNode;
  subItems?: SubMenuItem[];
};

type MenuGroup = {
  title: string;
  items: MenuItem[];
};

const menuGroups: MenuGroup[] = [
  {
    title: "",
    items: [
      {
        label: "Dashboard",
        href: "/admin/dashboard",
        icon: <LayoutDashboard size={20} />,
      },
    ],
  },
  {
    title: "WEBSITE",
    items: [
      {
        label: "Home",
        href: "/admin/home",
        icon: <Home size={20} />,
        subItems: [
          { label: "Overview", href: "/admin/home" },
          { label: "Hero Section", href: "/admin/home/hero" },
          { label: "About Section", href: "/admin/home/about" },
          { label: "Portfolio Section", href: "/admin/home/portfolio" },
          { label: "Clients Section", href: "/admin/home/clients" },
          { label: "Services Section", href: "/admin/home/services" },
          { label: "Contact CTA", href: "/admin/home/contact" },
          { label: "Preview", href: "/admin/home/preview" },
        ],
      },
      {
        label: "Portfolio",
        href: "/admin/portfolio",
        icon: <FolderOpen size={20} />,
        subItems: [
          { label: "All Projects", href: "/admin/portfolio" },
          { label: "Categories", href: "/admin/portfolio/categories" },
          { label: "Technologies", href: "/admin/portfolio/technologies" },
          { label: "Featured Projects", href: "/admin/portfolio/featured" },
        ],
      },
      {
        label: "Blog",
        href: "/admin/blog",
        icon: <PenLine size={20} />,
        subItems: [
          { label: "All Posts", href: "/admin/blog" },
          { label: "Categories", href: "/admin/blog/categories" },
          { label: "Tags", href: "/admin/blog/tags" },
          { label: "Drafts", href: "/admin/blog/drafts" },
        ],
      },
      {
        label: "Clients",
        href: "/admin/clients",
        icon: <Users size={20} />,
        subItems: [
          { label: "Client List", href: "/admin/clients" },
          { label: "Testimonials", href: "/admin/clients/testimonials" },
          { label: "Industries", href: "/admin/clients/industries" },
        ],
      },
      {
        label: "Services",
        href: "/admin/services",
        icon: <Wrench size={20} />,
        subItems: [
          { label: "All Services", href: "/admin/services" },
          { label: "Categories", href: "/admin/services/categories" },
          { label: "FAQs", href: "/admin/services/faqs" },
          { label: "Pricing / Packages", href: "/admin/services/packages" },
        ],
      },
    ],
  },
  {
    title: "BUSINESS",
    items: [
      {
        label: "Service Requests",
        href: "/admin/service-requests",
        icon: <Inbox size={20} />,
      },
      {
        label: "Customers",
        href: "/admin/customers",
        icon: <Handshake size={20} />,
      },
      {
        label: "Messages",
        href: "/admin/messages",
        icon: <MessageSquare size={20} />,
      },
    ],
  },
  {
    title: "PROJECTS",
    items: [
      {
        label: "Projects",
        href: "/admin/projects",
        icon: <FolderKanban size={20} />,
      },
      {
        label: "Tasks",
        href: "/admin/tasks",
        icon: <CheckSquare size={20} />,
      },
      {
        label: "Timeline",
        href: "/admin/timeline",
        icon: <CalendarDays size={20} />,
      },
      {
        label: "Progress",
        href: "/admin/progress",
        icon: <TrendingUp size={20} />,
      },
      {
        label: "Invoices",
        href: "/admin/invoices",
        icon: <Receipt size={20} />,
      },
    ],
  },
  {
    title: "SYSTEM",
    items: [
      { label: "Users", href: "/admin/users", icon: <UserCog size={20} /> },
      {
        label: "Settings",
        href: "/admin/settings",
        icon: <Settings size={20} />,
      },
    ],
  },
];

/** Icon kecil untuk sub-menu items */
const subMenuIcons: Record<string, React.ReactNode> = {
  // Home Section Submenus
  "Overview": <LayoutDashboard size={16} />,
  "Hero Section": <Star size={16} />,
  "About Section": <Building2 size={16} />,
  "Portfolio Section": <FolderOpen size={16} />,
  "Clients Section": <Users size={16} />,
  "Services Section": <Wrench size={16} />,
  "Contact CTA": <Inbox size={16} />,
  "Preview": <MonitorPlay size={16} />,

  // Portfolio Submenus
  "All Projects": <List size={16} />,
  "Categories": <Layers size={16} />,
  "Technologies": <Cpu size={16} />,
  "Featured Projects": <Star size={16} />,

  // Blog Submenus
  "All Posts": <List size={16} />,
  "Tags": <Tag size={16} />,
  "Drafts": <FileEdit size={16} />,

  // Clients Submenus
  "Client List": <UserCheck size={16} />,
  "Testimonials": <MessageSquareQuote size={16} />,
  "Industries": <Building size={16} />,

  // Services Submenus
  "All Services": <List size={16} />,
  "FAQs": <HelpCircle size={16} />,
  "Pricing / Packages": <Tag size={16} />,
};

export function AdminSidebar({ isOpen, onClose }: SidebarProps) {
  const pathname = usePathname();

  // Cek apakah salah satu sub-menu sedang aktif untuk auto-expand
  const getInitialExpanded = (): Record<string, boolean> => {
    const expanded: Record<string, boolean> = {};
    for (const group of menuGroups) {
      for (const item of group.items) {
        if (item.subItems) {
          const isSubActive = item.subItems.some((sub) => pathname === sub.href);
          if (isSubActive) {
            expanded[item.label] = true;
          }
        }
      }
    }
    return expanded;
  };

  const [expandedMenus, setExpandedMenus] = useState<Record<string, boolean>>(
    getInitialExpanded,
  );

  // Auto-expand menu ketika pathname berubah ke salah satu sub-item
  useEffect(() => {
    for (const group of menuGroups) {
      for (const item of group.items) {
        if (item.subItems) {
          const isSubActive = item.subItems.some(
            (sub) => pathname === sub.href || (sub.href !== "/admin/home" && pathname.startsWith(sub.href))
          );
          if (isSubActive) {
            setExpandedMenus((prev) => ({ ...prev, [item.label]: true }));
          }
        }
      }
    }
  }, [pathname]);

  const toggleMenu = (label: string) => {
    setExpandedMenus((prev) => ({ ...prev, [label]: !prev[label] }));
  };

  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar */}
      <aside
        id="admin-sidebar"
        className={`fixed left-0 top-0 z-50 flex h-screen w-[280px] flex-col border-r border-gray-200 bg-white transition-transform duration-300 ease-in-out lg:static lg:translate-x-0 ${isOpen ? "translate-x-0" : "-translate-x-full"
          }`}
      >
        {/* Sidebar Header */}
        <div className="flex items-center justify-between border-b border-gray-200 px-6 py-5">
          <Link
            href="/admin/dashboard"
            className="flex items-center gap-2.5"
          >
            <img
              src="/images/logo-2.png"
              alt="Rinel Tech Logo"
              className="h-9 w-9 rounded-lg object-cover border border-gray-200"
            />
            <div>
              <div className="flex items-center tracking-tight font-black text-sm font-sans">
                <span className="text-[#1D4ED8] font-black">RINEL TECH</span>
                <span className="text-[#84CC16] font-black ml-1">NUSANTARA</span>
              </div>
              <p className="text-[10px] font-semibold uppercase tracking-wider text-gray-600">Admin Dashboard</p>
            </div>
          </Link>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-600 lg:hidden"
            aria-label="Close sidebar"
          >
            <X size={20} />
          </button>
        </div>

        {/* Navigation Menu */}
        <nav className="custom-scrollbar flex-1 overflow-y-auto px-4 py-5">
          <div className="space-y-6">
            {menuGroups.map((group, groupIndex) => (
              <div key={groupIndex}>
                {/* Group Title */}
                {group.title && (
                  <h3 className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-widest text-gray-400">
                    {group.title}
                  </h3>
                )}

                {/* Menu Items */}
                <ul className="space-y-1">
                  {group.items.map((item) => {
                    const hasSubItems = item.subItems && item.subItems.length > 0;
                    const isExpanded = expandedMenus[item.label] ?? false;
                    const isActive = hasSubItems
                      ? item.subItems!.some((sub) => pathname === sub.href)
                      : pathname === item.href;

                    return (
                      <li key={item.label}>
                        {/* Menu Item (parent) */}
                        {hasSubItems ? (
                          <button
                            onClick={() => toggleMenu(item.label)}
                            className={`group flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-200 ${isActive
                              ? "bg-brand-50 text-brand-600"
                              : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                              }`}
                          >
                            <span
                              className={`flex-shrink-0 transition-colors duration-200 ${isActive
                                ? "text-brand-500"
                                : "text-gray-400 group-hover:text-gray-600"
                                }`}
                            >
                              {item.icon}
                            </span>
                            <span className="flex-1 text-left">{item.label}</span>
                            <ChevronDown
                              size={16}
                              className={`text-gray-400 transition-transform duration-200 ${isExpanded ? "rotate-180" : ""
                                }`}
                            />
                          </button>
                        ) : (
                          <Link
                            href={item.href}
                            onClick={onClose}
                            className={`group flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-200 ${isActive
                              ? "bg-brand-50 text-brand-600 shadow-sm"
                              : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                              }`}
                          >
                            <span
                              className={`flex-shrink-0 transition-colors duration-200 ${isActive
                                ? "text-brand-500"
                                : "text-gray-400 group-hover:text-gray-600"
                                }`}
                            >
                              {item.icon}
                            </span>
                            <span>{item.label}</span>
                            {isActive && (
                              <span className="ml-auto h-1.5 w-1.5 rounded-full bg-brand-500" />
                            )}
                          </Link>
                        )}

                        {/* Sub-menu Items */}
                        {hasSubItems && (
                          <div
                            className={`overflow-hidden transition-all duration-200 ease-in-out ${isExpanded
                              ? "mt-1 max-h-[500px] opacity-100"
                              : "max-h-0 opacity-0"
                              }`}
                          >
                            <ul className="ml-4 space-y-0.5 border-l-2 border-gray-100 pl-3">
                              {item.subItems!.map((subItem) => {
                                const isSubActive = pathname === subItem.href;
                                return (
                                  <li key={subItem.href}>
                                    <Link
                                      href={subItem.href}
                                      onClick={onClose}
                                      className={`group flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13px] font-medium transition-all duration-200 ${isSubActive
                                        ? "bg-brand-50 text-brand-600"
                                        : "text-gray-500 hover:bg-gray-50 hover:text-gray-800"
                                        }`}
                                    >
                                      <span
                                        className={`flex-shrink-0 transition-colors duration-200 ${isSubActive
                                          ? "text-brand-500"
                                          : "text-gray-400 group-hover:text-gray-500"
                                          }`}
                                      >
                                        {subMenuIcons[subItem.label] ?? (
                                          <Sparkles size={16} />
                                        )}
                                      </span>
                                      <span>{subItem.label}</span>
                                    </Link>
                                  </li>
                                );
                              })}
                            </ul>
                          </div>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </div>
        </nav>

        {/* Sidebar Footer */}
        <div className="border-t border-gray-200 px-4 py-4">
          <div className="rounded-lg bg-gray-50 px-4 py-3">
            <p className="text-[10px] font-medium uppercase tracking-wider text-gray-400">
              Rinel Tech Nusantara
            </p>
            <p className="mt-0.5 text-[11px] text-gray-400">
              © 2026 All rights reserved
            </p>
          </div>
        </div>
      </aside>
    </>
  );
}
