"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import {
  AUDITOR_ROLE_LABELS,
  DEMO_AUDITOR,
  getAuditorInitials,
  type AuditorProfile,
} from "@/lib/auditor/demo-auditor";
import { SCHEME_RULES_URL } from "@/lib/sustainability/resolve-weighting-profile";

type Props = {
  auditor?: AuditorProfile;
};

export function ProfileDropdown({ auditor = DEMO_AUDITOR }: Props) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuId = useId();
  const initials = getAuditorInitials(auditor.name);
  const roleLabel = AUDITOR_ROLE_LABELS[auditor.role];

  const close = useCallback(() => setOpen(false), []);

  useEffect(() => {
    if (!open) return;

    function onPointerDown(event: MouseEvent) {
      if (!rootRef.current?.contains(event.target as Node)) {
        close();
      }
    }

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        close();
        buttonRef.current?.focus();
      }
    }

    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open, close]);

  return (
    <div ref={rootRef} className="relative">
      <button
        ref={buttonRef}
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={menuId}
        onClick={() => setOpen((value) => !value)}
        className="motion-transition flex min-h-[44px] max-w-[12rem] items-center gap-2 rounded-xl border border-border bg-canvas px-2 py-1.5 text-left hover:border-brand/20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent sm:max-w-none sm:px-2.5"
      >
        <span
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand text-xs font-semibold text-white"
          aria-hidden
        >
          {initials}
        </span>
        <span className="min-w-0 flex-1 sm:block">
          <span className="block truncate text-sm font-medium text-text">
            {auditor.name}
          </span>
          <span className="hidden truncate text-xs text-text-muted sm:block">
            {roleLabel}
          </span>
        </span>
        <svg
          className={`motion-transition h-4 w-4 shrink-0 text-text-muted ${
            open ? "rotate-180" : ""
          }`}
          viewBox="0 0 20 20"
          fill="currentColor"
          aria-hidden
        >
          <path
            fillRule="evenodd"
            d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.24 4.5a.75.75 0 01-1.08 0l-4.24-4.5a.75.75 0 01.02-1.06z"
            clipRule="evenodd"
          />
        </svg>
      </button>

      {open && (
        <div
          id={menuId}
          role="menu"
          aria-label="Auditor account"
          className="absolute right-0 z-50 mt-2 w-64 rounded-xl border border-border bg-surface py-2 shadow-sm"
        >
          <div className="border-b border-border px-4 pb-3 pt-1">
            <p className="truncate text-sm font-semibold text-text">
              {auditor.name}
            </p>
            <p className="truncate text-xs text-text-muted">{auditor.email}</p>
            <p className="mt-2 text-xs font-medium text-brand">{roleLabel}</p>
            <p className="mt-0.5 text-xs text-text-muted">
              {auditor.organisation}
            </p>
          </div>

          <div className="py-1">
            <MenuLink href={SCHEME_RULES_URL} external>
              Scheme rules
            </MenuLink>
            <MenuButton
              onClick={() => {
                close();
                buttonRef.current?.focus();
              }}
            >
              Sign out
            </MenuButton>
          </div>
        </div>
      )}
    </div>
  );
}

function MenuLink({
  href,
  children,
  external,
}: {
  href: string;
  children: React.ReactNode;
  external?: boolean;
}) {
  return (
    <a
      href={href}
      role="menuitem"
      target={external ? "_blank" : undefined}
      rel={external ? "noopener noreferrer" : undefined}
      className="motion-transition block px-4 py-2 text-sm text-text hover:bg-canvas focus-visible:bg-canvas focus-visible:outline-none"
    >
      {children}
    </a>
  );
}

function MenuButton({
  children,
  onClick,
}: {
  children: React.ReactNode;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      role="menuitem"
      onClick={onClick}
      className="motion-transition block w-full px-4 py-2 text-left text-sm text-text-muted hover:bg-canvas focus-visible:bg-canvas focus-visible:outline-none"
    >
      {children}
    </button>
  );
}
