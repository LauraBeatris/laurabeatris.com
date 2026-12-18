import { ImageResponse } from "next/og";
import { COMPANY_DESCRIPTION, COMPANY_HOST, COMPANY_NAME } from "@/lib/company";
import { loadOgFonts, OG_SIZE, ogCard, signatureSvg } from "@/lib/og-card";

export const alt = COMPANY_NAME;
export const size = OG_SIZE;
export const contentType = "image/png";

const card = {
  title: COMPANY_NAME,
  // Keeps "apps." from sitting alone on the second line
  description: COMPANY_DESCRIPTION.replace("and develops apps", "and\u00a0develops\u00a0apps"),
  site: COMPANY_HOST,
};

export default async function Image() {
  return new ImageResponse(ogCard({ ...card, signature: signatureSvg() }), {
    ...size,
    fonts: await loadOgFonts(card),
  });
}
