import {
  type BackendConvertableProjectImage,
  type BackendConvertableAppImage,
  type SlideLayout,
} from "~/lib/types/synced/export.types";
import { useExportRef } from "../../export-provider";
import { type z } from "zod";
import { cn } from "~/app/_clientside/utils/style-util";

type ImageType =
  | z.infer<typeof BackendConvertableProjectImage>
  | z.infer<typeof BackendConvertableAppImage>;

type ExportableImageProps = {
  slideLayout: SlideLayout;
  content: ImageType;
  alt: string;
  className?: string;
};

function getImageProps(content: ImageType) {
  if (content.backendConversionType === "convert-project-image") {
    return {
      src: `/api/image?id=${content.imageId}`,
    };
  }
  return {
    src: `/static/image/${encodeURIComponent(content.imagePath)}`,
  };
}

export default function ExportableImage({
  slideLayout,
  content,
  alt,
  className,
}: ExportableImageProps) {
  const exportRef = useExportRef<HTMLImageElement>({
    slideLayout,
    content,
  });

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      className={cn(
        content.objectFit === "contain" ? "object-contain" : "object-cover",
        className,
      )}
      {...getImageProps(content)}
      alt={alt}
      ref={exportRef}
    />
  );
}
