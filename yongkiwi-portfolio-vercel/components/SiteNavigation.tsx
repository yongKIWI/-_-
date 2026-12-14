"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

type NavigationProps = {
  compact?: boolean;
  review?: boolean;
};

const navigation = [
  { id: "projects", label: "성과·프로젝트" },
  { id: "career", label: "경력" },
  { id: "process", label: "일하는 방식" },
  { id: "contact", label: "연락처" },
] as const;

function useActiveSection(enabled: boolean) {
  const [activeSection, setActiveSection] = useState<string | null>(null);

  useEffect(() => {
    if (!enabled) {
      return;
    }

    let frame = 0;

    const updateActiveSection = () => {
      const marker = window.scrollY + 160;
      let current: string | null = null;

      navigation.forEach((item) => {
        const section = document.getElementById(item.id);

        if (section && section.offsetTop <= marker) {
          current = item.id;
        }
      });

      setActiveSection(current);
    };

    const requestUpdate = () => {
      window.cancelAnimationFrame(frame);
      frame = window.requestAnimationFrame(updateActiveSection);
    };

    updateActiveSection();
    const delayedUpdate = window.setTimeout(updateActiveSection, 400);
    window.addEventListener("scroll", requestUpdate, { passive: true });
    window.addEventListener("resize", requestUpdate);
    window.addEventListener("hashchange", requestUpdate);

    return () => {
      window.cancelAnimationFrame(frame);
      window.clearTimeout(delayedUpdate);
      window.removeEventListener("scroll", requestUpdate);
      window.removeEventListener("resize", requestUpdate);
      window.removeEventListener("hashchange", requestUpdate);
    };
  }, [enabled]);

  return activeSection;
}

export function DesktopNav({ compact = false, review = false }: NavigationProps) {
  const activeSection = useActiveSection(!compact);
  const href = (id: string) => (compact ? `${review ? "/review" : "/"}#${id}` : `#${id}`);

  return (
    <nav className="desktop-nav" aria-label="주요 메뉴">
      {navigation.map((item) => {
        const isActive = activeSection === item.id;

        return (
          <Link
            aria-current={isActive ? "location" : undefined}
            className={isActive ? "is-active" : undefined}
            href={href(item.id)}
            key={item.id}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}

export function MobileNav({ compact = false, review = false }: NavigationProps) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const activeSection = useActiveSection(!compact);
  const href = (id: string) => (compact ? `${review ? "/review" : "/"}#${id}` : `#${id}`);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const previousOverflow = document.body.style.overflow;

    document.body.style.overflow = "hidden";

    const closeWithEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setIsOpen(false);
        triggerRef.current?.focus();
      }
    };

    // This is disclosure navigation, not a modal: let Tab continue normally,
    // but remove the scrim before focus moves to content outside the menu.
    const closeWhenFocusLeaves = (event: FocusEvent) => {
      if (event.target instanceof Node && !containerRef.current?.contains(event.target)) {
        setIsOpen(false);
      }
    };
    const desktopViewport = window.matchMedia("(min-width: 721px)");
    const closeOnDesktop = () => {
      if (desktopViewport.matches) {
        setIsOpen(false);
      }
    };

    document.addEventListener("keydown", closeWithEscape);
    document.addEventListener("focusin", closeWhenFocusLeaves);
    desktopViewport.addEventListener("change", closeOnDesktop);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", closeWithEscape);
      document.removeEventListener("focusin", closeWhenFocusLeaves);
      desktopViewport.removeEventListener("change", closeOnDesktop);
    };
  }, [isOpen]);

  return (
    <div className={`mobile-nav${isOpen ? " is-open" : ""}`} ref={containerRef}>
      <button
        aria-controls="mobile-navigation"
        aria-expanded={isOpen}
        className="mobile-nav-trigger"
        onClick={() => setIsOpen((open) => !open)}
        ref={triggerRef}
        type="button"
      >
        {isOpen ? "닫기" : "메뉴"}
      </button>

      {isOpen && typeof document !== "undefined"
        ? createPortal(
            <button
              aria-label="메뉴 닫기"
              className="mobile-nav-backdrop"
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => {
                setIsOpen(false);
                triggerRef.current?.focus();
              }}
              tabIndex={-1}
              type="button"
            />,
            document.body,
          )
        : null}

      {isOpen ? (
        <>
          <nav aria-label="모바일 메뉴" id="mobile-navigation">
            {navigation.map((item) => {
              const isActive = activeSection === item.id;

              return (
                <Link
                  aria-current={isActive ? "location" : undefined}
                  className={isActive ? "is-active" : undefined}
                  href={href(item.id)}
                  key={item.id}
                  onClick={() => setIsOpen(false)}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </>
      ) : null}
    </div>
  );
}
