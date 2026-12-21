import { SubscribePage, subscribeMetadata } from "@/components/subscribe-page";

export const metadata = subscribeMetadata("pt-br");

export default function Page() {
  return <SubscribePage lang="pt-br" />;
}
