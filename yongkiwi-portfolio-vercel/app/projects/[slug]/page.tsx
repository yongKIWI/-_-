import type { Metadata } from "next";
import { ProjectDetail } from "@/components/ProjectDetail";
import { clean } from "@/lib/review";
import { projects } from "@/lib/site-data";
import {
  createSocialMetadata,
  type SocialCardKey,
} from "@/lib/site-meta";

type ProjectPageProps = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return projects.map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({
  params,
}: ProjectPageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = projects.find((item) => item.slug === slug);

  if (!project) {
    return {};
  }

  return {
    title: clean(project.shortTitle),
    description: clean(project.summary),
    ...createSocialMetadata({
      title: `${clean(project.shortTitle)} | 이용택 포트폴리오`,
      description: clean(project.summary),
      path: `/projects/${project.slug}`,
      card: project.slug as SocialCardKey,
    }),
  };
}

export default async function ProjectPage({ params }: ProjectPageProps) {
  const { slug } = await params;
  return <ProjectDetail slug={slug} />;
}
