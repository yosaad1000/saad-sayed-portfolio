import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getProject, projects } from "@/data/site";
import { ProjectView } from "@/components/ProjectView";

type Params = { slug: string };

export function generateStaticParams() {
  return projects.map((project) => ({ slug: project.slug }));
}

export const dynamicParams = false;

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) return { title: "Work" };
  return { title: project.name, description: project.summary };
}

export default async function WorkPage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) notFound();
  const index = projects.findIndex((item) => item.slug === project.slug);
  const next = projects[(index + 1) % projects.length];

  return (
    <main id="content">
      <ProjectView project={project} index={index} total={projects.length} next={next} />
    </main>
  );
}
