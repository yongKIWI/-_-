import { copyFor } from "@/lib/review";
import Link from "next/link";
import {
  DesktopNav,
  MobileNav,
} from "@/components/SiteNavigation";

type SiteHeaderProps = {
  compact?: boolean;
  review?: boolean;
};

export function SiteHeader({ compact = false, review = false }: SiteHeaderProps) {
  const t = copyFor(review);
  return (
    <>
      <a className="skip-link" href="#main-content">
        본문으로 건너뛰기
      </a>
      <header className="site-header">
        <div className="header-inner">
          <Link className="wordmark" href={review ? "/review" : "/"}>
            <svg className="brand-seed" viewBox="0 0 32 32" aria-hidden="true">
              <circle cx="16" cy="16" r="15" fill="var(--kiwi)" />
              {Array.from({ length: 12 }, (_, index) => (
                <ellipse key={index} cx="16" cy="8.5" rx="1.05" ry="2.4" fill="currentColor" transform={`rotate(${index * 30} 16 16)`} />
              ))}
            </svg>
            <b>이용택</b>
            <span>{t("마케팅 AE 포트폴리오 (수정필요 1)")}</span>
          </Link>

          <DesktopNav compact={compact} review={review} />
          <MobileNav compact={compact} review={review} />
        </div>
      </header>
    </>
  );
}
