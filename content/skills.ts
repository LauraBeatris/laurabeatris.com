export type Skill = {
  /** The folder's name in skills/, which is also what installs it. */
  name: string;
  /** One line, in my words. Shown under the name. */
  description: string;
  /** What it's about, shown on the right: "Email"… */
  topic: string;
  /** Things to ask an agent once it's installed, one per way of using it. */
  asks: string[];
  /** What it was adapted from, credited under it. */
  source?: { title: string; by: string; url: string };
};

const REPOSITORY = "LauraBeatris/laurabeatris.com";

export const skillUrl = ({ name }: Skill) =>
  `https://github.com/${REPOSITORY}/tree/master/skills/${name}`;

export const installCommand = ({ name }: Skill) =>
  `npx skills add ${REPOSITORY} --skill ${name}`;

export const skills: Skill[] = [
  {
    name: "product-emails",
    description:
      "Plans, writes, and reviews the emails a product sends: onboarding, usage alerts, and launches.",
    topic: "Email",
    asks: [
      "Which emails should my product send?",
      "Write one for people who sign up and never finish setup.",
      "Review the emails we send today.",
    ],
    source: {
      title: "Every product needs email",
      by: "Ian Vanagas at PostHog",
      url: "https://newsletter.posthog.com/p/every-product-needs-email",
    },
  },
];
