export type Project = {
  name: string;
  /** One line, in my words. Shown under the name. */
  description: string;
  /** What it is, shown on the right: "Mac app", "Website"… */
  kind: string;
  url: string;
  /**
   * The project's own share card, shown next to the cursor on hover. Left out
   * when the project doesn't have one: its row simply shows no preview.
   */
  preview?: string;
};

/** Newest or most loved first: the list is drawn in this order. */
export const projects: Project[] = [
  {
    name: "Undertitle",
    description:
      "Subtitles that stay with the picture-in-picture video, on a strip of glass.",
    kind: "Mac app",
    url: "https://undertitle.app",
    preview: "https://undertitle.app/opengraph-image?c15c45d9e89a4eca",
  },
  {
    name: "Arca",
    description:
      "The Fernando Pessoa poems I marked, as loose sheets of paper under a lamp.",
    kind: "Website",
    url: "https://arcadepessoa.com",
    preview: "https://www.arcadepessoa.com/og/pt/home.jpg",
  },
  {
    name: "Status for Slack",
    description:
      "One tap on the Apple Watch sets my Slack status, and it clears itself.",
    kind: "Watch app",
    url: "https://wriststatus.com",
    preview: "https://www.wriststatus.com/og.png",
  },
  {
    name: "Windlass House",
    description:
      "A little pixel art cottage to walk around, held up by five patchwork balloons.",
    kind: "Diorama",
    url: "https://windlass-house.vercel.app",
    preview: "https://windlass-house.vercel.app/og.png",
  },
  {
    name: "History of Mail",
    description:
      "An interactive history of email, from CTSS in 1965 to agents in the inbox.",
    kind: "Exhibit",
    url: "https://historyofmail.org",
    preview: "https://www.historyofmail.org/opengraph-image.png",
  },
  {
    name: "Resend Cube",
    description:
      "A pixel art cube that reacts to email events. Click it to send one.",
    kind: "Toy",
    url: "https://resend-cube.vercel.app",
    preview: "https://resend-cube.vercel.app/og/resend-cube.png",
  },
];
