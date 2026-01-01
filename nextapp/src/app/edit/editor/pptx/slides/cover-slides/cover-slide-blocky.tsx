import { useMetadata } from "~/app/_clientside/providers/project-metadata/provider";
import { useSlideTheme } from "../../pptx-editor-utils";
import Slide from "../slide";
import { MetadataKey } from "~/lib/types/project-metadata/types";
import ExportableText from "../slide-content/exportable-text";
import ExportableImage from "../slide-content/exportable-image";
import { type SlideLayout } from "~/lib/types/synced/export.types";
import { MIME_TYPES } from "~/lib/utils/mime-types";
import { ExportableParallelogram } from "../slide-content/parallelogram";
import SellerLogoUpload from "../slide-content/logo-view";
import { assertUnreachable } from "~/lib/utils/utils";
import { cn } from "~/app/_clientside/utils/style-util";

export default function CoverSlideBlocky({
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

  let sideImageWidth;
  if (theme.layout === "4x3") {
    sideImageWidth = "w-[26rem]";
  } else if (theme.layout === "a4") {
    sideImageWidth = "w-[12rem]";
  } else {
    assertUnreachable(theme.layout);
  }

  const businessNameBox = (
    <ExportableText
      slideLayout={slideLayout}
      exportData={{
        text: businessName.value ?? "",
        fontSize: 22,
        color: "#ffffff",
        font: theme.fontHeaders,
        fontWeight: "bold",
        backgroundColor: theme.colorSecondary,
        padding: {
          top: 24,
          right: 24,
          bottom: 24,
          left: 24,
        },
      }}
      onSourceClicked={() => null}
    />
  );

  return (
    <Slide slideScale={slideScale}>
      <div className="z-10 flex h-full w-full flex-col">
        <div className="flex flex-1 flex-row">
          <div className="flex flex-1 flex-col pl-8 pt-4">
            <SellerLogoUpload
              className="max-h-[6rem] max-w-[20rem]"
              slideLayout={slideLayout}
            />
            <div className="flex-1" />
            <div>
              <ExportableText
                slideLayout={slideLayout}
                exportData={{
                  text: "Confidential",
                  fontSize: 45,
                  color: theme.colorSecondary,
                  font: theme.fontHeaders,
                  fontWeight: "bold",
                  paragraphSpaceAfter: 0,
                }}
                onSourceClicked={() => null}
              />
              <ExportableText
                slideLayout={slideLayout}
                exportData={{
                  text: "Business",
                  fontSize: 45,
                  color: theme.colorPrimary,
                  font: theme.fontHeaders,
                  fontWeight: "bold",
                  paragraphSpaceAfter: 0,
                }}
                onSourceClicked={() => null}
              />
              <ExportableText
                slideLayout={slideLayout}
                exportData={{
                  text: "Overview",
                  fontSize: 45,
                  color: theme.colorPrimary,
                  font: theme.fontHeaders,
                  fontWeight: "bold",
                  paragraphSpaceAfter: 0,
                }}
                onSourceClicked={() => null}
              />
            </div>
            <div className="flex-1" />
            {theme.layout === "a4" && (
              <div className="w-[20rem] pb-8">{businessNameBox}</div>
            )}
          </div>
          <div className={cn("relative h-full", sideImageWidth)}>
            <ExportableImage
              className="h-full"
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
            <ExportableParallelogram
              exportRefClassname="absolute inset-0"
              className="h-full w-full"
              color="#00000088"
              slideLayout={slideLayout}
              skew={0}
              left={false}
              right={false}
            />
            {theme.layout === "4x3" && (
              <div className="relative bottom-0 left-0 right-0 z-10 w-full">
                <div className="absolute left-0 right-0 top-0 -translate-y-1/2 transform px-12">
                  {businessNameBox}
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="relative flex flex-row items-end justify-between">
          <ExportableParallelogram
            exportRefClassname="absolute inset-0 z-0"
            className="h-full w-full"
            color="#3B3A35"
            slideLayout={slideLayout}
            skew={0}
            left={false}
            right={false}
          />
          <div className="z-10 flex-1 pb-4 pl-8 pt-6">
            <ExportableText
              slideLayout={slideLayout}
              exportData={{
                text: contactInfoString,
                fontSize: 12,
                color: "#ffffff",
                font: theme.fontText,
                fontWeight: "normal",
                paragraphSpaceAfter: 8,
              }}
              onSourceClicked={() => null}
            />
          </div>
        </div>
      </div>
    </Slide>
  );
}
