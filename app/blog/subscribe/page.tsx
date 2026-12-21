import type { Metadata } from "next";
import { BackHeader } from "@/components/back-header";
import { ConfirmSubscription } from "@/components/confirm-subscription";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = {
  ...pageMetadata({
    title: "Subscribe — Laura Beatris",
    description: "Get an email when Laura Beatris publishes a new post.",
    path: "/blog/subscribe",
  }),
  robots: { index: false },
};

/** Where the link in the confirmation email lands. */
export default function SubscribePage() {
  return (
    <>
      <BackHeader href="/blog" label="Blog" />
      <main className="flex-1 pb-16 pt-8">
        <ConfirmSubscription />
      </main>
    </>
  );
}
