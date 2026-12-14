import { copyFor } from "@/lib/review";

export function SiteFooter({ review = false }: { review?: boolean }) {
  const t = copyFor(review);
  return (
    <footer>
      <div className="container">
        <div className="footer-identity">
          <b>이용택</b>
          <span>{t("마케팅 AE 포트폴리오 (수정필요 230)")}</span>
        </div>
        <div className="footer-meta">
          <p>{t("© 2026 이용택. 콘텐츠 기획·운영 포트폴리오. (수정필요 231)")}</p>
        </div>
      </div>
    </footer>
  );
}
