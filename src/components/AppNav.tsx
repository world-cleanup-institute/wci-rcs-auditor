"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ProfileDropdown } from "@/components/ProfileDropdown";
import { WciLogo } from "@/components/WciLogo";

type Props = {
  actions?: React.ReactNode;
};

const NAV = [
  { href: "/evaluate", label: "Evaluator" },
  { href: "/", label: "Chat" },
] as const;

export function AppNav({ actions }: Props) {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-surface/95 backdrop-blur-sm">
      <div className="mx-auto flex h-14 max-w-6xl items-center gap-6 px-4 sm:px-6">
        <Link
          href="/evaluate"
          title="World Cleanup Institute — Responsibility Score Platform"
          className="flex shrink-0 items-center rounded-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          <WciLogo priority />
        </Link>

        <nav className="flex items-center gap-1" aria-label="Main">
          {NAV.map(({ href, label }) => {
            const active =
              href === "/"
                ? pathname === "/"
                : pathname.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? "page" : undefined}
                className={`motion-transition flex min-h-[44px] items-center rounded-lg px-3 text-sm font-medium focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
                  active
                    ? "bg-brand/8 text-brand"
                    : "text-text-muted hover:bg-canvas hover:text-text"
                }`}
              >
                {label}
              </Link>
            );
          })}
        </nav>

        <div className="ml-auto flex items-center gap-2">
          {actions}
          <ProfileDropdown />
        </div>
      </div>
    </header>
  );
}
