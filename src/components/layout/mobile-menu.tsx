"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { signOut } from "next-auth/react";
import type { Session } from "next-auth";
import { ThemeToggleWrapper } from "@/components/ui/theme-toggle-wrapper";

interface MobileMenuProps {
  session: Session | null;
  status: "authenticated" | "loading" | "unauthenticated";
}

export function MobileMenu({ session, status }: MobileMenuProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [adminChecked, setAdminChecked] = useState(false);

  const toggleMenu = () => setIsOpen(!isOpen);
  const closeMenu = () => setIsOpen(false);

  // Check admin status only when menu is opened and hasn't been checked yet
  useEffect(() => {
    const checkAdminStatus = async () => {
      if (!isOpen || adminChecked || !session?.user?.email) {
        return;
      }

      try {
        const response = await fetch('/api/admin/check');
        if (response.ok) {
          const data = await response.json();
          setIsAdmin(data.isAdmin);
          setAdminChecked(true);
        }
      } catch (error) {
        console.error('Failed to check admin status:', error);
        setIsAdmin(false);
        setAdminChecked(true);
      }
    };

    checkAdminStatus();
  }, [isOpen, adminChecked, session?.user?.email]);

  const navigationLinks = [
    { href: "/updates", label: "News" },
    { href: "/about", label: "About" },
    { href: "/members", label: "Members" },
    { href: "/impact", label: "Impact" },
    { href: "/communities", label: "Communities" },
    { href: "/events", label: "Events" },
    { href: "/summit", label: "Summits" },
  ];

  return (
    <>
      {/* Menu Button */}
      <button
        onClick={toggleMenu}
        className="flex h-11 w-11 items-center justify-center rounded-full bg-muted text-foreground transition hover:bg-secondary"
        aria-label={isOpen ? "Close menu" : "Open menu"}
        aria-expanded={isOpen}
      >
        {session?.user ? (
          // Profile icon
          <div className="relative h-8 w-8 overflow-hidden rounded-full border-2 border-border">
            {session.user.image ? (
              <Image
                src={session.user.image}
                alt={session.user.name || "User"}
                fill
                className="object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center bg-primary text-xs font-bold text-primary-foreground">
                {session.user.name?.charAt(0) || session.user.email?.charAt(0) || "U"}
              </div>
            )}
          </div>
        ) : (
          // Hamburger icon
          <svg
            className="h-[1.125rem] w-[1.125rem] text-foreground"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d={isOpen ? "M6 18L18 6M6 6l12 12" : "M5 7h14M5 12h14M5 17h14"}
            />
          </svg>
        )}
      </button>

      {/* Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 z-[1090] bg-foreground/15 backdrop-blur-sm"
          onClick={closeMenu}
        />
      )}

      {/* Menu Panel - Only render on mobile, slide from right */}
      {isOpen && (
        <div
          className="fixed right-0 top-0 z-[1100] min-h-screen w-80 max-w-[90vw] animate-in slide-in-from-right border-l border-border bg-background shadow-soft md:hidden"
        >
        <div className="flex flex-col bg-background">
          {/* Header */}
          <div className="flex items-center justify-between border-b border-border p-6 bg-background">
            <div className="flex items-center gap-3">
              <div className="relative h-7 w-7 overflow-hidden">
                <Image
                  src="/react-logo.svg"
                  alt="React Foundation"
                  fill
                  className="object-contain brightness-0 dark:invert"
                />
              </div>
              <span className="text-sm font-semibold text-foreground">The React Foundation</span>
            </div>
            <button
              onClick={closeMenu}
              className="flex h-11 w-11 items-center justify-center rounded-full transition hover:bg-muted"
              aria-label="Close navigation"
            >
              <svg
                className="h-6 w-6 text-muted-foreground"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
          </div>

          {/* User Info (if logged in) */}
          {session?.user && (
            <Link
              href="/profile"
              onClick={closeMenu}
              className="block border-b border-border p-6 transition hover:bg-muted"
            >
              <div className="flex items-center gap-3">
                <div className="relative h-12 w-12 overflow-hidden rounded-full border-2 border-border">
                  {session.user.image ? (
                    <Image
                      src={session.user.image}
                      alt={session.user.name || "User"}
                      fill
                      className="object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-primary text-lg font-bold text-primary-foreground">
                      {session.user.name?.charAt(0) || "U"}
                    </div>
                  )}
                </div>
                <div>
                  <p className="font-semibold text-foreground">{session.user.name}</p>
                  <p className="text-xs text-muted-foreground">{session.user.email}</p>
                  <p className="mt-1 text-xs text-primary">View Profile →</p>
                </div>
              </div>
            </Link>
          )}

          {/* Navigation Links */}
          <nav aria-label="Mobile navigation" className="p-6">
            <div className="space-y-2">
              {navigationLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={closeMenu}
                  className="block rounded-field px-4 py-3 text-base font-medium text-muted-foreground transition hover:bg-muted hover:text-foreground"
                >
                  {link.label}
                </Link>
              ))}
            </div>

            {/* Divider */}
            <div className="my-6 border-t border-border" />

            {/* Theme Toggle */}
            <div className="mb-4">
              <ThemeToggleWrapper withLabel />
            </div>

            {/* Additional Links */}
            <div className="space-y-2">
              {isAdmin && session?.user && (
                <Link
                  href="/admin/users"
                  onClick={closeMenu}
                  className="block rounded-field border border-border bg-surface-subtle px-4 py-3 text-base font-medium text-foreground transition hover:border-border-strong hover:bg-muted"
                >
                  👑 Admin Panel
                </Link>
              )}
              {session?.user && (
                <button
                  onClick={() => {
                    closeMenu();
                    signOut({ callbackUrl: "/" });
                  }}
                  className="w-full rounded-field px-4 py-3 text-left text-base font-medium text-muted-foreground transition hover:bg-muted hover:text-foreground"
                >
                  Sign Out
                </button>
              )}
              {status === "unauthenticated" && (
                <Link
                  href="/auth/signin"
                  onClick={closeMenu}
                  className="block rounded-control bg-primary px-4 py-3 text-center text-base font-semibold text-primary-foreground transition hover:bg-primary/88"
                >
                  Sign in with GitHub
                </Link>
              )}
            </div>
          </nav>

          {/* Footer */}
          <div className="border-t border-border p-6">
            <p className="text-xs text-muted-foreground">
              © {new Date().getFullYear()} React Foundation
            </p>
          </div>
        </div>
        </div>
      )}
    </>
  );
}
