import type { Metadata } from "next";
import { BackHeader } from "@/components/back-header";
import { ProjectList } from "@/components/project-list";
import { SiteFooter } from "@/components/site-footer";
import { projects } from "@/content/projects";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Projects — Laura Beatris",
  description:
    "Things Laura Beatris makes on the side: a Mac app for picture-in-picture subtitles, Fernando Pessoa's poems on loose paper, an Apple Watch app for Slack and an interactive history of email.",
  path: "/projects",
});

export default function ProjectsPage() {
  return (
    <div className="mx-auto flex min-h-svh max-w-[640px] flex-col px-6">
      <BackHeader href="/" label="@lauradotjs" />

      <main className="flex flex-1 flex-col gap-16 py-8">
        <div>
          <h1 className="title-depth text-pretty text-4xl font-semibold tracking-tight sm:text-5xl">
            <span>Projects</span>
          </h1>
          <p className="mt-4 text-pretty text-lg text-muted">
            Things I make on the side, mostly because I wanted them to exist.
          </p>
        </div>

        <ProjectList projects={projects} />
      </main>

      <SiteFooter />
    </div>
  );
}
