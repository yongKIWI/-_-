import { clean, copyFor, titleParts } from "@/lib/review";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ContentDisclosure } from "@/components/ContentDisclosure";
import { DisclosureNavigation } from "@/components/DisclosureNavigation";
import { JsonLd } from "@/components/JsonLd";
import { ProjectToc } from "@/components/ProjectToc";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { projects, type Project } from "@/lib/site-data";
import { siteUrl } from "@/lib/site-url";

function ProjectProofCard({
  proof,
  review,
  featured = false,
}: {
  proof: Project["proofs"][number];
  review: boolean;
  featured?: boolean;
}) {
  const t = copyFor(review);
  return (
    <article
      className={`project-proof-card${proof.image ? " has-image" : " is-placeholder"}${featured ? " is-featured" : ""}`}
    >
      {proof.image ? (
        <a
          aria-label={`${clean(proof.title)} 원본 크기로 보기`}
          className="project-proof-image"
          href={proof.image.src}
          rel="noreferrer"
          target="_blank"
        >
          <Image
            alt={clean(proof.image.alt)}
            height={proof.image.height}
            sizes={featured
              ? "(max-width: 720px) calc(100vw - 60px), (max-width: 1100px) 55vw, 520px"
              : "(max-width: 720px) calc(100vw - 60px), 390px"}
            src={proof.image.src}
            width={proof.image.width}
          />
          <span>원본 크기로 보기 ↗</span>
        </a>
      ) : (
        <div className="project-proof-placeholder">
          <span aria-hidden="true">＋</span>
          <b>CAPTURE TO ADD</b>
        </div>
      )}
      <div className="project-proof-copy">
        <h4>{t(proof.title)}</h4>
        <p>{t(proof.description)}</p>
        {proof.image ? (
          <small>{t(proof.image.caption)}</small>
        ) : (
          <small><b>촬영 안내</b>{t(proof.captureGuide)}</small>
        )}
      </div>
    </article>
  );
}

export function ProjectDetail({ slug, review = false }: { slug: string; review?: boolean }) {
  const t = copyFor(review);
  const root = review ? "/review" : "";
  const projectIndex = projects.findIndex((item) => item.slug === slug);
  const project = projects[projectIndex];

  if (!project) {
    notFound();
  }

  const nextProject = projects[(projectIndex + 1) % projects.length];
  const featuredProof = project.featuredProofIndex !== undefined
    ? project.proofs[project.featuredProofIndex]
    : undefined;
  const supportingProofs = project.proofs.filter(
    (_, index) => index !== project.featuredProofIndex,
  );
  const trackingMax = project.performanceTracking
    ? Math.max(...project.performanceTracking.trend.map((item) => item.topSeven))
    : 1;
  const trackingFlowMax = project.performanceTracking
    ? Math.max(
        ...project.performanceTracking.trend.flatMap((item) => [
          item.newEntries,
          item.dropouts,
        ]),
      )
    : 1;
  const projectJsonLd = {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    name: clean(project.shortTitle),
    headline: clean(project.title),
    description: clean(project.summary),
    url: new URL(`/projects/${project.slug}`, siteUrl).toString(),
    creator: {
      "@type": "Person",
      name: "이용택",
    },
    keywords: project.tags,
  };

  return (
    <>
      <DisclosureNavigation />
      <JsonLd data={projectJsonLd} />
      <SiteHeader compact review={review} />
      <main className="project-page" id="main-content">
        <section className="project-hero">
          <div className="container">
            <Link className="back-link" href={`${root || "/"}#projects`}>
              ← 대표 프로젝트
            </Link>
            <p className="eyebrow">{t(project.category)}</p>
            <h1>{titleParts(project.title, review)}</h1>
            <p className="project-lead">{t(project.summary)}</p>
            {project.scopeNote ? <p className="project-scope-note">{t(project.scopeNote)}</p> : null}
            {project.slug === "keyword-performance" ? (
              <div className="seo-results-overview">
                <div className="seo-primary-metric">
                  <p>{t(project.metrics[0].label)}</p>
                  <strong>{t(project.metrics[0].value)}</strong>
                  <a href="#experiments">실험 결과와 채택·롤백 보기 ↓</a>
                </div>
                <dl className="seo-supporting-metrics" aria-label="운영 규모 보조 지표">
                  {project.metrics.slice(1).map((metric) => (
                    <div key={metric.label}>
                      <dt>{t(metric.label)}</dt>
                      <dd>{t(metric.value)}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            ) : (
            <div className="project-metric-row">
              {project.metrics.map((metric) => (
                <div className="project-metric" key={metric.label}>
                  <strong>{t(metric.value)}</strong>
                  <span>{t(metric.label)}</span>
                </div>
              ))}
            </div>
            )}
          </div>
        </section>

        <div className="container project-layout">
          <dl className="project-brief-meta">
            <div>
              <dt>소속</dt>
              <dd>웨이팅리스트</dd>
            </div>
            <div>
              <dt>역할</dt>
              <dd>{t(project.role)}</dd>
            </div>
            <div>
              <dt>기여 범위</dt>
              <dd>{t(project.contribution)}</dd>
            </div>
            <div>
              <dt>운영 기간</dt>
              <dd>{t(project.operationPeriod)}</dd>
            </div>
            <div>
              <dt>사용 도구</dt>
              <dd>{t(project.tools.join(" · "))}</dd>
            </div>
          </dl>

          <aside className="project-aside">
            <div>
              <span>소속</span>
              <strong>웨이팅리스트</strong>
            </div>
            <div>
              <span>역할</span>
              <strong>{t(project.role)}</strong>
            </div>
            <div>
              <span>기여 범위</span>
              <strong>{t(project.contribution)}</strong>
            </div>
            <div>
              <span>운영 기간</span>
              <strong>{t(project.operationPeriod)}</strong>
            </div>
            <ContentDisclosure title="사용 도구">
              <p>{t(project.tools.join(" · "))}</p>
            </ContentDisclosure>
            <ProjectToc review={review} className="project-toc" hasExperiments={Boolean(project.experiments?.length)} />
          </aside>

          <ProjectToc review={review} className="project-mobile-toc" hasExperiments={Boolean(project.experiments?.length)} />

          <article className="project-article">
              {project.experiments ? (
                <section className="experiment-log" id="experiments">
                  <div className="experiment-log-heading">
                    <p className="section-index">{t("A/B 테스트 사례 (수정필요 221)")}</p>
                    <h2>
                      {t("채택한 안과 되돌린 안 (수정필요 222)")}
                    </h2>
                    <p>
                      {t("다른 조건을 고정하고 변수 하나씩 비교한 후속 개선 실험 중 세 사례입니다. 공통 4주간 주 1회 확인한 누적 진입률로, 전체 운영 진입률과 구분합니다. (수정필요 223)")}
                    </p>
                  </div>
                  <div className="experiment-log-list">
                    {project.experiments.map((experiment, experimentIndex) => (
                      <article className="experiment-case" key={experiment.title}>
                        <header className="experiment-case-heading">
                          <p>{String(experimentIndex + 1).padStart(2, "0")} · {t(experiment.period)}</p>
                          <h3>{t(experiment.title)}<span className={experiment.status === "채택" ? "experiment-status is-adopted" : "experiment-status is-rolled-back"}>{t(experiment.status)}</span></h3>
                        </header>
                        <div className={`experiment-comparison${experiment.status === "채택" ? " adopted" : ""}`} aria-label={`${clean(experiment.title)} 비교 결과`}>
                          {experiment.variants.map((variant) => (
                            <div key={variant.label}>
                              <span>{t(variant.label)}안 · {t(variant.description)}</span>
                              <strong>{t(variant.rate)}</strong>
                              <small>{variant.topSevenCount} / {variant.sampleSize}</small>
                            </div>
                          ))}
                        </div>
                        <p className="experiment-decision-line"><strong>{t(experiment.difference)}</strong> {t(experiment.decision)}</p>
                        <div className="experiment-context">
                          <div>
                            <b>변화 감지</b>
                            <p>{t(experiment.signal)}</p>
                          </div>
                          <div>
                            <b>가설</b>
                            <p>{t(experiment.hypothesis)}</p>
                          </div>
                        </div>
                        <p className="experiment-control">
                          <b>통제 조건</b>
                          {t(experiment.control)}
                        </p>
                      </article>
                    ))}
                  </div>
                  {project.experimentProtocol ? (
                    <ContentDisclosure title="공통 실험 조건과 측정 방식">
                    <div className="experiment-protocol">
                      {project.experimentProtocol.map((item) => (
                        <div key={item.label}>
                          <span>{t(item.label)}</span>
                          <strong>{t(item.value)}</strong>
                        </div>
                      ))}
                    </div>
                    </ContentDisclosure>
                  ) : null}
                </section>
              ) : null}

            <section id="problem">
              <p className="section-index">{t("문제 정의 (수정필요 210)")}</p>
              <h2>문제 상황</h2>
              <ul className="article-list">
                {project.problem.map((item) => (
                  <li key={item}>{t(item)}</li>
                ))}
              </ul>
            </section>

            <blockquote>{t(project.judgment)}</blockquote>

            <section id="decision">
              <h2>{t("분석과 실행 (수정필요 211)")}</h2>
              {project.clientExample ? (
                <div className="decision-case">
                  <div className="decision-case-heading">
                    <p className="section-index">업체 제안 사례</p>
                    <h3>{t(project.clientExample.title)}</h3>
                    <p>{t(project.clientExample.context)}</p>
                    <p>{t(project.clientExample.action)}</p>
                    <p>{t(project.clientExample.outcome)}</p>
                  </div>
                </div>
              ) : null}
              {project.automationCases ? (
                <div className="automation-case-list">
                  {project.automationCases.map((item, index) => (
                    <article className="automation-case" key={item.title}>
                      <span className="automation-case-number" aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
                      <div>
                        <h3>{t(item.title)}</h3>
                        <p>{t(item.description)}</p>
                      </div>
                    </article>
                  ))}
                </div>
              ) : null}
              {project.improvementMethods && project.execution.length > 0 ? (
                <ContentDisclosure title="도구 기획·구현 과정">
                  <ol className="process-list">
                    {project.execution.map((item, index) => (
                      <li key={item}><span>{String(index + 1).padStart(2, "0")}</span><p>{t(item)}</p></li>
                    ))}
                  </ol>
                </ContentDisclosure>
              ) : project.clientExample && project.execution.length > 0 ? (
                <ContentDisclosure title="키워드 선별·실험·추적 과정" preview={t(project.cardSummary)}>
                  <ol className="process-list">
                    {project.execution.map((item, index) => (
                      <li key={item}><span>{String(index + 1).padStart(2, "0")}</span><p>{t(item)}</p></li>
                    ))}
                  </ol>
                </ContentDisclosure>
              ) : project.execution.length > 0 ? (
                <>
                  <ol className="process-list">
                    {project.execution.slice(0, 3).map((item, index) => (
                      <li key={item}><span>{String(index + 1).padStart(2, "0")}</span><p>{t(item)}</p></li>
                    ))}
                  </ol>
                  {project.execution.length > 3 ? (
                    <ContentDisclosure title="구현·운영 과정 더 보기">
                      <ol className="process-list" start={4}>
                        {project.execution.slice(3).map((item, index) => (
                          <li key={item}><span>{String(index + 4).padStart(2, "0")}</span><p>{t(item)}</p></li>
                        ))}
                      </ol>
                    </ContentDisclosure>
                  ) : null}
                </>
              ) : null}
              {project.improvementMethods ? (
                <ContentDisclosure className="maintenance-detail" title={t("기술적 유지보수 (수정필요 212)")} preview="비대상 URL 혼입·장시간 실행 중단 대응">
                  <div className="improvement-methods is-case-led">
                    <div className="improvement-method-grid">
                      {project.improvementMethods.map((method) => (
                        <article className="improvement-method-card" key={method.title}>
                          <p className="method-case-label">{t(method.label)}</p>
                          <h3>{t(method.title)}</h3>
                          <div className="method-case-list">
                            {method.cases.map((item) => (
                              <div key={item.title}>
                                <h4>{t(item.title)}</h4>
                                <p>{t(item.description)}</p>
                              </div>
                            ))}
                          </div>
                          <ContentDisclosure title="점검·수정 절차">
                            <ol className="method-checklist">
                              {method.steps.map((step) => <li key={step}>{t(step)}</li>)}
                            </ol>
                          </ContentDisclosure>
                        </article>
                      ))}
                    </div>
                  </div>
                </ContentDisclosure>
              ) : null}
              {project.decisionCase ? (
                <div className={`decision-case${project.execution.length === 0 ? " is-primary" : ""}`}>
                  <div className="decision-case-heading">
                    <p className="section-index">{t(project.decisionCase.label)}</p>
                    <h3>{t(project.decisionCase.title)}</h3>
                    {project.decisionCase.description ? <p>{t(project.decisionCase.description)}</p> : null}
                  </div>
                  <ol className="decision-step-list">
                    {project.decisionCase.steps.map((step) => (
                      <li key={step.label}>
                        <p className="decision-step-label">{t(step.label)}</p>
                        <h4>{t(step.title)}</h4>
                        <p>{t(step.description)}</p>
                      </li>
                    ))}
                  </ol>
                  {project.decisionCase.disclosure ? (
                    <p className="decision-case-disclosure">
                      {t(project.decisionCase.disclosure)}
                    </p>
                  ) : null}
                </div>
              ) : null}
            </section>

            <section id="result">
              <h2>{t("성과 (수정필요 214)")}</h2>
              <ul className="result-list">
                {project.results.map((item) => (
                  <li key={item}>{t(item)}</li>
                ))}
              </ul>

            {featuredProof ? (
              <div className="project-featured-proof">
                <ProjectProofCard review={review} proof={featuredProof} featured />
              </div>
            ) : null}


              <ContentDisclosure id="change" className="result-detail" title={t("전후 비교와 운영 기준 (수정필요 213)")}>
                <div className="evidence-grid">
                  {project.evidence.map((item) => (
                    <div key={item.label}>
                      <span>{t(item.label)}</span>
                      <strong>{t(item.before)}</strong>
                      <b>→</b>
                      <strong>{t(item.after)}</strong>
                    </div>
                  ))}
                </div>
                <div className="result-learning" id="learning">
                  <h3>{t("실무에 남긴 기준 (수정필요 227)")}</h3>
                  <p>{t(project.learning)}</p>
                </div>
              </ContentDisclosure>

              {project.performanceTracking ? (
                <div className="performance-tracking">
                  <div className="performance-tracking-heading">
                    <p className="section-index">{t("주간 성과 추적 (수정필요 215)")}</p>
                    <h3>{t(project.performanceTracking.title)}</h3>
                    <p>{t(project.performanceTracking.description)}</p>
                  </div>

                  <div className="performance-chart-grid">
                    <article className="performance-chart-card performance-volume-chart">
                      <div className="performance-chart-heading">
                        <div>
                          <span>{t("상위 노출 추이 (수정필요 216)")}</span>
                          <h4>{t("주간 TOP 7 키워드 수 (수정필요 217)")}</h4>
                        </div>
                        <b>{t("전체 업체 합산 (수정필요 218)")}</b>
                      </div>
                      <div className="performance-column-chart">
                        {project.performanceTracking.trend.map((item) => (
                          <div
                            aria-label={`${item.label} SERP TOP 7 진입 키워드 ${item.topSeven.toLocaleString("ko-KR")}개${item.status ? `, ${item.status}` : ""}`}
                            className={`performance-column${
                              item.status ? " has-status" : ""
                            }`}
                            key={item.label}
                          >
                            <strong>{item.topSeven.toLocaleString("ko-KR")}</strong>
                            <div className="performance-column-track">
                              <span
                                style={{
                                  height: `${Math.max(
                                    12,
                                    (item.topSeven / trackingMax) * 100,
                                  )}%`,
                                }}
                              />
                            </div>
                            <small>{t(item.label)}</small>
                          </div>
                        ))}
                      </div>
                      <div className="performance-milestones">
                        {project.performanceTracking.trend
                          .filter((item) => item.status)
                          .map((item) => (
                            <span key={`${item.label}-${item.status}`}>
                              <b>{t(item.label)}</b>
                              {t(item.status)}
                            </span>
                          ))}
                      </div>
                    </article>

                    <ContentDisclosure title={t("TOP 7 신규 진입·이탈 수 (수정필요 220)")} eyebrow={t("주간 변동 (수정필요 219)")}>
                    <article className="performance-chart-card performance-flow-chart">
                      <div className="performance-chart-heading">
                        <div>
                          <h4>주별 신규 진입과 이탈 비교</h4>
                        </div>
                        <div className="performance-flow-legend">
                          <span>신규</span>
                          <span>이탈</span>
                        </div>
                      </div>
                      <div className="performance-flow-list">
                        {project.performanceTracking.trend.map((item) => (
                          <div className="performance-flow-row" key={item.label}>
                            <small>{t(item.label)}</small>
                            <div>
                              <div className="performance-flow-series">
                                <span className="performance-flow-track" aria-hidden="true">
                                  <span
                                    className="is-new"
                                    style={{
                                      width: `${Math.max(
                                        4,
                                        (item.newEntries / trackingFlowMax) * 100,
                                      )}%`,
                                    }}
                                  />
                                </span>
                                <strong className="performance-flow-value">
                                  <span className="sr-only">신규 </span>
                                  {item.newEntries.toLocaleString("ko-KR")}
                                </strong>
                              </div>
                              <div className="performance-flow-series">
                                <span className="performance-flow-track" aria-hidden="true">
                                  <span
                                    className="is-dropped"
                                    style={{
                                      width: `${Math.max(
                                        4,
                                        (item.dropouts / trackingFlowMax) * 100,
                                      )}%`,
                                    }}
                                  />
                                </span>
                                <strong className="performance-flow-value">
                                  <span className="sr-only">이탈 </span>
                                  {item.dropouts.toLocaleString("ko-KR")}
                                </strong>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </article>
                    </ContentDisclosure>
                  </div>

                  <ContentDisclosure title="추적 지표와 관측 기준">
                  <div className="performance-tracking-metrics">
                    {project.performanceTracking.metrics.map((metric) => (
                      <div key={metric.label}>
                        <span>{t(metric.label)}</span>
                        <strong>{t(metric.value)}</strong>
                      </div>
                    ))}
                  </div>

                  <div className="performance-dimension-grid">
                    {project.performanceTracking.dimensions.map((dimension) => (
                      <article key={dimension.label}>
                        <span>{t(dimension.label)}</span>
                        <h4>{t(dimension.title)}</h4>
                        <p>{t(dimension.description)}</p>
                      </article>
                    ))}
                  </div>

                  <p className="performance-tracking-note">
                    {t(project.performanceTracking.note)}
                  </p>
                  </ContentDisclosure>
                </div>
              ) : null}

              <ContentDisclosure className="project-proof" eyebrow={t("업무 자료 (수정필요 224)")} title={t("사용한 도구와 결과물 (수정필요 225)")} preview={`추가 자료 ${supportingProofs.length}건`}>

                <div
                  className={`project-proof-grid proof-count-${supportingProofs.length}`}
                >
                  {supportingProofs.map((proof) => (
                    <ProjectProofCard review={review} key={proof.title} proof={proof} />
                  ))}
                </div>
              </ContentDisclosure>
            </section>

            <ContentDisclosure id="measurement" className="proof-note" eyebrow={t("측정 기준 (수정필요 226)")} title="성과 측정 기준" preview="집계 대상·기간·수치 해석">
              <p>{t(project.measurement)}</p>
            </ContentDisclosure>

          </article>
        </div>

        <section className="next-project">
          <Link
            className="next-project-link"
            href={`${root}/projects/${nextProject.slug}`}
          >
            <div className="container">
              <p className="eyebrow">{t("다음 프로젝트 (수정필요 228)")}</p>
              <div className="next-project-row">
                <span>{t(nextProject.shortTitle)}</span>
                <b aria-hidden="true">→</b>
              </div>
            </div>
          </Link>
        </section>
      </main>
      <SiteFooter review={review} />
    </>
  );
}
