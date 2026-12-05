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

type RowPhoto = { src: string; alt: string };

/**
 * Two or more photos side by side. Each is cropped to the same shape (`aspect`,
 * width / height) so the row lines up, whatever shape the originals are.
 */
export function PhotoRow({
  photos,
  caption,
  aspect = "3 / 4",
}: {
  photos: RowPhoto[];
  caption?: string;
  aspect?: string;
}) {
  return (
    <figure className="my-8">
      <div
        className="grid gap-3"
        style={{ gridTemplateColumns: `repeat(${photos.length}, minmax(0, 1fr))` }}
      >
        {photos.map((photo) => (
          <div
            key={photo.src}
            className="relative overflow-hidden rounded-xl border border-border bg-border/40"
            style={{ aspectRatio: aspect }}
          >
            <Image
              src={photo.src}
              alt={photo.alt}
              fill
              sizes={`(min-width: 768px) ${Math.round(672 / photos.length)}px, ${Math.round(100 / photos.length)}vw`}
              className="object-cover"
            />
          </div>
        ))}
      </div>
      {caption ? (
        <figcaption className="mt-3 text-pretty text-sm text-muted">{caption}</figcaption>
      ) : null}
    </figure>
  );
}
