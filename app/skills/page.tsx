import type { Metadata } from "next";
import { BackHeader } from "@/components/back-header";
import { CopyCommand } from "@/components/copy-command";
import { SiteFooter } from "@/components/site-footer";
import { installCommand, skills, skillUrl } from "@/content/skills";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Skills — Laura Beatris",
  description:
    "Open source skills for coding agents by Laura Beatris, starting with one that plans, writes, and reviews the emails a product sends.",
  path: "/skills",
});

export default function SkillsPage() {
  return (
    <div className="mx-auto flex min-h-svh max-w-[640px] flex-col px-6">
      <BackHeader href="/" label="@lauradotjs" />

      <main className="flex flex-1 flex-col gap-16 py-8">
        <div>
          <h1 className="title-depth text-pretty text-4xl font-semibold tracking-tight sm:text-5xl">
            <span>Skills</span>
          </h1>
          <p className="mt-4 text-pretty text-lg text-muted">
            Things I&apos;ve taught my coding agent, open source so you can
            teach yours.
          </p>
        </div>

        <ul className="flex flex-col gap-10">
          {skills.map((skill) => (
            <li key={skill.name} className="border-t border-border pt-5">
              <a
                href={skillUrl(skill)}
                target="_blank"
                rel="noopener noreferrer"
                className="group block"
              >
                <span className="flex items-baseline justify-between gap-6">
                  <span
                    translate="no"
                    className="min-w-0 text-lg font-medium underline decoration-transparent decoration-2 underline-offset-4 transition-colors group-hover:decoration-accent group-active:decoration-accent"
                  >
                    {skill.name}
                  </span>
                  <span className="shrink-0 font-mono text-sm text-muted">
                    {skill.topic}
                  </span>
                </span>
                <span className="mt-1 block text-pretty text-muted">
                  {skill.description}
                </span>
              </a>

              <div className="mt-5">
                <CopyCommand
                  command={installCommand(skill)}
                  label={`Copy the command that installs ${skill.name}`}
                />
              </div>

              <h2 className="mt-6 font-mono text-sm text-muted">
                Then ask your agent
              </h2>
              <ul className="mt-2 space-y-1.5">
                {skill.asks.map((ask) => (
                  <li key={ask} className="text-pretty">
                    “{ask}”
                  </li>
                ))}
              </ul>

              {skill.source && (
                <p className="mt-6 text-pretty text-sm text-muted">
                  Adapted from{" "}
                  <a
                    href={skill.source.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-foreground underline decoration-border decoration-2 underline-offset-4 transition-colors hover:decoration-accent active:decoration-accent"
                  >
                    {skill.source.title}
                  </a>{" "}
                  by {skill.source.by}.
                </p>
              )}
            </li>
          ))}
        </ul>
      </main>

      <SiteFooter />
    </div>
  );
}
