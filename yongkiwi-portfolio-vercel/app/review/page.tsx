import { PortfolioPage } from "@/components/PortfolioPage";
import { ContentDisclosure } from "@/components/ContentDisclosure";
import { copyFor } from "@/lib/review";
import { projects } from "@/lib/site-data";
import { socialAuthor, socialCards } from "@/lib/site-meta";

export default function ReviewPage() {
  const t = copyFor(true);
  const extra = projects.find(({ slug }) => slug === "system-ownership");
  return (
    <>
      <PortfolioPage review />
      <div className="container">
        <ContentDisclosure title="공유 이미지와 보조 지표 문구 검토">
          {extra && <p>{t(extra.cardMetric.label)}: {extra.cardMetric.value}</p>}
          <p>{t(socialAuthor)}</p>
          {Array.from(new Set(Object.values(socialCards))).map((card) => (
            <section key={card.title}>
              <h3>{t(card.title)}</h3>
              <p>{t(card.eyebrow)}</p>
              <p>{t(card.label)} · {card.before} → {card.after}</p>
              {card.note && <p>{t(card.note)}</p>}
            </section>
          ))}
        </ContentDisclosure>
      </div>
    </>
  );
}
