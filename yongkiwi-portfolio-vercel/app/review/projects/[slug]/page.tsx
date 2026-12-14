import { ProjectDetail } from "@/components/ProjectDetail";
import { projects } from "@/lib/site-data";

export function generateStaticParams() {
  return projects.map(({ slug }) => ({ slug }));
}

export default async function ReviewProjectPage({
  params,
}: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <ProjectDetail slug={slug} review />;
}
