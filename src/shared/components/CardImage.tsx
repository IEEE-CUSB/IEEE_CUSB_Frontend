interface CardImageProps {
  src: string;
  alt: string;
}

/**
 * Shows the whole image without cropping it. A blurred copy
 * fills whatever space is left when the image has another shape.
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
      className="relative w-full h-full object-contain"
    />
  </>
);
