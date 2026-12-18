import { type Project, projects } from "@/content/projects";

/**
 * The projects that belong to the company, with their descriptions in the
 * company's voice: the ones in content/projects.ts are in mine ("my Slack
 * status"). Everything else about them comes from there.
 */
const descriptions: Record<string, string> = {
  Undertitle:
    "Subtitles that stay with the picture-in-picture video, on a strip of glass.",
  Arca: "Poems by Fernando Pessoa, marked while reading, as loose sheets of paper under a lamp.",
  "Status for Slack":
    "One tap on the Apple Watch sets your Slack status, and it clears itself.",
};

export const companyProducts: Project[] = projects
  .filter((project) => project.name in descriptions)
  .map((project) => ({ ...project, description: descriptions[project.name] }));
