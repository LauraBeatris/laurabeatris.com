import { getPosts } from "@/lib/blog";
import { getVisitors } from "@/lib/visitors";

// Reading a post's count. The store bills for every command and anyone can
// call this, so it's cached like a page: however many people ask, and whatever
// they add to the address, each post's count is fetched at most once a minute.
// It stays cacheable only while this file has no other method and GET never
// looks at the request. Adding a visitor lives one folder up for that reason.
// `next build` lists each post under this route when the caching is in place.
export const dynamic = "force-static";
export const revalidate = 60;

// Only the posts that are out have a count. Any other address is a 404 before
// the handler runs, so a made-up slug never reaches the store.
export const dynamicParams = false;

export async function generateStaticParams() {
  const posts = await getPosts();

  return posts.map(({ slug }) => ({ slug }));
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  const { slug } = await params;

  return Response.json({ count: await getVisitors(slug) });
}
