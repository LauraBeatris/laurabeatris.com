import { SubscribePage, subscribeMetadata } from "@/components/subscribe-page";

export const metadata = subscribeMetadata("en");

export default function Page() {
  return <SubscribePage lang="en" />;
}
