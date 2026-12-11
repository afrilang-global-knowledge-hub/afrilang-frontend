"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import {
  FiHome,
  FiUsers,
  FiShield,
  FiFileText,
  FiBookOpen,
  FiLayers,
  FiPlayCircle,
  FiTrendingUp,
  FiCreditCard,
  FiRepeat,
  FiAward,
  FiBell,
  FiStar,
  FiBarChart2,
  FiSettings,
  FiLogOut,
  FiX,
} from "react-icons/fi";
import { cn } from "../../../lib/cn";
import { useAuth } from "../../../contexts/AuthContext";

interface NavItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }> | string;
}

interface NavSection {
  title?: string;
  items: NavItem[];
}

interface SidebarProps {
  mobileOpen?: boolean;
  onCloseMobileMenu?: () => void;
}

const PLACEHOLDER_LOGO_IMAGE = "/sidebar/afrilanglogo.svg";

const TOP_NAV_ITEMS: NavItem[] = [
  {
    label: "Overview",
    href: "/home",
    icon: "/sidebar/overview.svg",
  },
];

const NAV_SECTIONS: NavSection[] = [
  {
    title: "USER",
    items: [
      { label: "Users", href: "/users", icon: "/sidebar/users.svg" },
      { label: "Roles & Admin", href: "/roles-admin", icon: "/sidebar/ra.svg" },
      { label: "Enrollment", href: "/enrollment", icon: "/sidebar/enrollment.svg" },
    ],
  },
  {
    title: "LEARNING",
    items: [
      { label: "Course", href: "/course", icon: "/sidebar/course.svg" },
      { label: "Level & Unit", href: "/level-unit", icon: "/sidebar/levelunit.svg" },
      { label: "Audio / Media", href: "/audio-media", icon: "/sidebar/audiomedia.svg" },
      {
        label: "Learning Progress",
        href: "/learning-progress",
        icon: "/sidebar/learningprogress.svg",
      },
    ],
  },
  {
    title: "FINANCE & REWARDS",
    items: [
      { label: "Payment", href: "/payment", icon: "/sidebar/payment.svg" },
      {
        label: "Subscription Plan",
        href: "/subscription-plan",
        icon: "/sidebar/subscriptionplan.svg",
      },
      { label: "Reward", href: "/reward", icon: "/sidebar/reward.svg" },
    ],
  },
  {
    title: "ENGAGEMENT & INSIGHTS",
    items: [
      {
        label: "Notifications",
        href: "/notifications",
        icon: "/sidebar/notifications.svg",
      },
      {
        label: "Rating, Feedback & Support",
        href: "/rating-feedback-support",
        icon: "/sidebar/rating.svg",
      },
      {
        label: "Analytics & Reporting",
        href: "/analytics-reporting",
        icon: "/sidebar/analyticsreporting.svg",
      },
    ],
  },
];

const SidebarContent: React.FC<{ onNavigate?: () => void }> = ({ onNavigate }) => {
  const pathname = usePathname() || "/";
  const { logout } = useAuth();

  const isActiveRoute = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <div className="flex h-full w-64 flex-col justify-between border-r border-[#E5E0D8] bg-white">
      <div className="flex-1 overflow-y-auto px-4 pt-5 pb-4">
        <div className="mb-6 flex items-center px-1">
          <Link href="/" onClick={onNavigate} className="inline-flex items-center">
            <Image
              src={PLACEHOLDER_LOGO_IMAGE}
              alt="Afrilang"
              width={136}
              height={36}
              priority
              className="h-9 w-auto object-contain"
            />
          </Link>
        </div>

        <div className="mb-5">
          {TOP_NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = isActiveRoute(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onNavigate}
                className={cn(
                  "flex items-center gap-3 rounded-[10px] px-3.5 py-2.5 font-inter text-sm transition-colors",
                  active
                    ? "bg-[#4F3480] text-white"
                    : "text-[#17141D] hover:bg-[#F5F2FA] hover:text-[#1E152E]",
                )}
              >
                {typeof item.icon === "string" ? (
                  <Image
                    src={item.icon}
                    alt=""
                    width={16}
                    height={16}
                    className={cn(
                      "h-4 w-4 shrink-0 self-center",
                      active ? "brightness-0 invert" : "opacity-60 brightness-0",
                    )}
                  />
                ) : (
                  <item.icon
                    className={cn(
                      "h-4 w-4 shrink-0",
                      active ? "text-white" : "text-[#17141D]",
                    )}
                  />
                )}
                <span className="leading-none">{item.label}</span>
              </Link>
            );
          })}
        </div>

        <nav className="space-y-5" aria-label="Main navigation">
          {NAV_SECTIONS.map((section) => (
            <div key={section.title || "section"}>
              {section.title && (
                <p className="mb-2 px-3 font-inter text-[12px] tracking-[0.08em] text-[#9A94A8] uppercase">
                  {section.title}
                </p>
              )}

              <ul className="space-y-1">
                {section.items.map((item) => {
                  const Icon = item.icon;
                  const active = isActiveRoute(item.href);

                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        onClick={onNavigate}
                        className={cn(
                          "flex items-center gap-3 rounded-[10px] px-3.5 py-2 font-inter text-[13px] transition-colors",
                          active
                            ? "bg-[#4F3480] text-white"
                            : "text-[#17141D] hover:bg-[#F5F2FA] hover:text-[#1E152E]",
                        )}
                      >
                        {typeof item.icon === "string" ? (
                          <Image
                            src={item.icon}
                            alt=""
                            width={16}
                            height={16}
                            className={cn(
                              "h-4 w-4 shrink-0 self-center text-[#17141D]",
                              active ? "brightness-0 invert" : "opacity-60 brightness-0",
                            )}
                          />
                        ) : (
                          <item.icon
                            className={cn(
                              "h-4 w-4 shrink-0 self-center",
                              active ? "text-white" : "text-[#17141D]",
                            )}
                          />
                        )}

                        <span className="truncate leading-none">{item.label}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>
      </div>

      <div className="solid px-4 py-4 before:mb-3 before:block before:h-[0.667px] before:w-full before:bg-[#91764C]">
        <div className="space-y-1">
          <Link
            href="/settings"
            onClick={onNavigate}
            className={cn(
              "flex items-center gap-3 rounded-[10px] px-3.5 py-2 text-[13px] font-medium transition-colors",
              isActiveRoute("/settings")
                ? "bg-[#4F3480] text-white"
                : "text-[#4B5563] hover:bg-[#F5F2FA] hover:text-[#1E152E]",
            )}
          >
            <FiSettings className="h-4 w-4 shrink-0 text-[#6B7280]" />
            <span>Settings</span>
          </Link>

          <button
            type="button"
            onClick={() => {
              onNavigate?.();
              logout();
            }}
            className="flex w-full cursor-pointer items-center gap-3 rounded-[10px] px-3.5 py-2 text-[13px] font-medium text-[#4B5563] transition-colors hover:bg-[#F5F2FA] hover:text-[#1E152E]"
          >
            <FiLogOut className="h-4 w-4 shrink-0 text-[#6B7280]" />
            <span>Log out</span>
          </button>
        </div>
      </div>
    </div>
  );
};

const Sidebar: React.FC<SidebarProps> = ({ mobileOpen = false, onCloseMobileMenu }) => {
  return (
    <>
      <aside className="hidden shrink-0 lg:block">
        <div className="sticky top-0 h-screen">
          <SidebarContent />
        </div>
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/40"
            onClick={onCloseMobileMenu}
            aria-hidden="true"
          />
          <div className="relative z-10 flex h-full">
            <SidebarContent onNavigate={onCloseMobileMenu} />
            <button
              type="button"
              onClick={onCloseMobileMenu}
              aria-label="Close navigation menu"
              className="mt-4 ml-2 flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg bg-white text-[#1E152E] shadow"
            >
              <FiX className="h-5 w-5" />
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export default Sidebar;
