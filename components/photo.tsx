import Image from "next/image";

type PhotoProps = {
  /** A file in /public, e.g. "/blog-photos/surf.jpg". Leave it out to show an empty slot. */
  src?: string;
  alt: string;
  caption?: string;
  width?: number;
  height?: number;
};

/**
 * A picture between paragraphs, with an optional caption. Without `src` it
 * draws an empty slot that says which picture goes there, so a post can be
 * written before the photos are picked.
 */
export function Photo({ src, alt, caption, width = 1600, height = 1067 }: PhotoProps) {
  return (
    <figure className="my-8">
      {src ? (
        <Image
          src={src}
          alt={alt}
          width={width}
          height={height}
          sizes="(min-width: 768px) 672px, 100vw"
          className="h-auto w-full rounded-xl border border-border"
        />
      ) : (
        <div
          role="img"
          aria-label={alt}
          className="flex aspect-[3/2] items-center justify-center rounded-xl border border-dashed border-border p-6 text-center text-sm text-muted"
        >
          Photo: {alt}
        </div>
      )}
      {caption ? (
        <figcaption className="mt-3 text-pretty text-sm text-muted">{caption}</figcaption>
      ) : null}
    </figure>
  );
}
