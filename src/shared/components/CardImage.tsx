interface CardImageProps {
  src: string;
  alt: string;
}

/**
 * Shows the whole image without cropping it. On phones the box takes the
 * image's own shape; on wider screens the parent sets the shape, and a blurred
 * copy fills whatever space is left.
 */
export const CardImage = ({ src, alt }: CardImageProps) => (
  <>
    <img
      src={src}
      alt=""
      aria-hidden="true"
      className="absolute inset-0 w-full h-full object-cover scale-110 blur-xl opacity-60"
    />
    <img
      src={src}
      alt={alt}
      className="relative w-full h-auto max-h-[28rem] object-contain sm:h-full sm:max-h-none"
    />
  </>
);
