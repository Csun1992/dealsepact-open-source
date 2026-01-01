import { useMetadata } from "~/app/_clientside/providers/project-metadata/provider";
import { useSlideTheme } from "../../pptx-editor-utils";
import Slide from "../slide";
import { MetadataKey } from "~/lib/types/project-metadata/types";
import ExportableText from "../slide-content/exportable-text";
import { type SlideLayout } from "~/lib/types/synced/export.types";
import { MIME_TYPES } from "~/lib/utils/mime-types";
import ExportableImage from "../slide-content/exportable-image";

export default function CoverSlideGradient({
  slideScale,
  slideNumber,
  contactInfoString,
}: {
  slideScale: number;
  slideNumber: number;
  contactInfoString: string;
}) {
  const businessName = useMetadata(MetadataKey.BUSINESS_NAME);
  const theme = useSlideTheme();
  const slideLayout: SlideLayout = { slideType: "cover", slideNumber };

  return (
    <Slide slideScale={slideScale}>
      <ExportableImage
        className="absolute inset-0 z-0 h-full w-full"
        slideLayout={slideLayout}
        content={{
          backendConversionType: "convert-app-image",
          imagePath: "background-image-city-scape.jpg",
          mimeType: MIME_TYPES.IMAGE.JPEG,
          width: 1400,
          height: 1050,
          objectFit: "cover",
        }}
        alt={"A background image"}
      />
      <ExportableImage
        className="z-1 absolute inset-0 h-full w-full"
        slideLayout={slideLayout}
        content={{
          backendConversionType: "convert-app-image",
          imagePath: "slide-background-no-image.png",
          mimeType: MIME_TYPES.IMAGE.JPEG,
          width: 2800,
          height: 2100,
          objectFit: "cover",
        }}
        alt={"A background image"}
      />
      <div className="z-10 flex h-full w-full flex-col pb-8 pl-8">
        <div className="flex flex-row justify-end"></div>
        <div className="flex-1" />
        <div className="flex flex-row justify-between">
          <ExportableText
            slideLayout={slideLayout}
            exportData={{
              text: "Confidential Information Memorandum",
              fontSize: 45,
              color: "#ffffff",
              font: theme.fontHeaders,
              fontWeight: "bold",
            }}
            onSourceClicked={() => null}
          />
          <div className="w-[42rem]"></div>
        </div>
        <div className="flex-1" />
        <div className="flex flex-row items-end justify-between">
          <div className="flex-1">
            <ExportableText
              slideLayout={slideLayout}
              exportData={{
                text: contactInfoString,
                fontSize: 12,
                color: "#ffffff",
                font: theme.fontText,
                fontWeight: "normal",
                paragraphSpaceAfter: 12,
              }}
              onSourceClicked={() => null}
            />
          </div>
          <div>
            <div className="mr-4 w-[20rem]">
              <ExportableText
                slideLayout={slideLayout}
                exportData={{
                  text: businessName.value ?? "",
                  fontSize: 22,
                  color: theme.colorPrimary,
                  font: theme.fontHeaders,
                  fontWeight: "bold",
                  backgroundColor: "#ffffff",
                  padding: {
                    top: 24,
                    right: 24,
                    bottom: 48,
                    left: 24,
                  },
                }}
                onSourceClicked={() => null}
              />
            </div>
          </div>
        </div>
      </div>
    </Slide>
  );
}
