import Image from "next/image";
type Props = {
  src: string;
  alt: string;
  sizes?: string;
  width?: number;
  height?: number;
  priority?: boolean;
  loading?: "eager" | "lazy";
  className?: string;
};
export default function NewsImage({
  src,
  alt,
  sizes = "(max-width: 760px) 50vw, 320px",
  width = 900,
  height = 600,
  priority = false,
  loading,
  className,
}: Props) {
  const remote = !src.startsWith("/"),
    cloud =
      src.startsWith("https://res.cloudinary.com/") &&
      src.includes("/image/upload/");
  return (
    <Image
      src={
        cloud
          ? src.replace(
              "/image/upload/",
              "/image/upload/f_auto,q_auto,w_" + width + "/",
            )
          : src
      }
      alt={alt}
      width={width}
      height={height}
      sizes={sizes}
      loading={priority ? "eager" : loading || "lazy"}
      fetchPriority={priority ? "high" : "auto"}
      unoptimized={remote}
      className={className}
    />
  );
}
