import Image from "next/image";

type FigureProps = {
  src: string;
  alt: string;
  caption?: string;
  width?: number;
  height?: number;
  /** Load straight away. Use for the first image on a page. */
  priority?: boolean;
};

export function Figure({ src, alt, caption, width = 1600, height = 1000, priority }: FigureProps) {
  return (
    <figure className="breakout">
      <div className="overflow-hidden rounded-lg bg-paper-raised">
        <Image
          src={src}
          alt={alt}
          width={width}
          height={height}
          priority={priority}
          sizes="(min-width: 64rem) 64rem, 100vw"
          unoptimized={src.endsWith(".svg")}
          className="h-auto w-full"
        />
      </div>
      {caption && (
        <figcaption className="mt-3 max-w-read text-meta text-graphite">{caption}</figcaption>
      )}
    </figure>
  );
}
