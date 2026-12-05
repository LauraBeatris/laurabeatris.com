import type { Metadata } from "next";
import { PostPage, postMetadata } from "@/components/post-page";
import { DEFAULT_LANGUAGE, getPosts } from "@/lib/blog";

type PostPageProps = {
  params: Promise<{ slug: string }>;
};

export const dynamicParams = false;

export async function generateStaticParams() {
  const posts = await getPosts();

  return posts.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({
  params,
}: PostPageProps): Promise<Metadata> {
  const { slug } = await params;

  return postMetadata(slug, DEFAULT_LANGUAGE);
}

export default async function Page({ params }: PostPageProps) {
  const { slug } = await params;

  return <PostPage slug={slug} lang={DEFAULT_LANGUAGE} />;
}
