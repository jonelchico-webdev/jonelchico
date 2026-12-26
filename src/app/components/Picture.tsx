import type { StaticImageData } from "next/image";
import type { ComponentProps } from "react";

const WIDTHS = [256, 384, 640, 750, 828, 1080, 1200, 1920, 2048, 3840];

type PictureProps = Omit<ComponentProps<"img">, "src" | "srcSet"> & {
  src: StaticImageData;
  alt: string;
  sizes: string;
};

/** A picture in the sizes Next makes of it. next/image does this too, but ships 5 KB of browser code with it. */
export function Picture({ src, alt, ...rest }: PictureProps) {
  const resized = (width: number) => `/_next/image?url=${encodeURIComponent(src.src)}&w=${width}&q=75`;
  return (
    // The addresses come last, because Safari starts fetching as soon as it sees one.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      alt={alt}
      width={src.width}
      height={src.height}
      loading="lazy"
      decoding="async"
      {...rest}
      srcSet={WIDTHS.map((width) => `${resized(width)} ${width}w`).join(", ")}
      src={resized(1920)}
    />
  );
}
