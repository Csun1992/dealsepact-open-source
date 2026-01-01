import { useSession } from "next-auth/react";
import Slide from "../slide";
import ExportableImage from "../slide-content/exportable-image";
import { type SlideLayout } from "~/lib/types/synced/export.types";
import { MIME_TYPES } from "~/lib/utils/mime-types";
import ExportableText from "../slide-content/exportable-text";
import { useSlideTheme } from "../../pptx-editor-utils";
import { getUserContactInformationString } from "../cover-slide";

export default function ContactSlideGradient({
  slideScale,
  slideNumber,
}: {
  slideScale: number;
  slideNumber: number;
}) {
  const theme = useSlideTheme();
  const session = useSession();
  const slideLayout: SlideLayout = { slideType: "cover", slideNumber };

  return (
    <Slide slideScale={slideScale}>
      <ExportableImage
        className="absolute inset-0 h-full w-full"
        slideLayout={slideLayout}
        content={{
          backendConversionType: "convert-app-image",
          imagePath: "slide-background-gradient-full.png",
          mimeType: MIME_TYPES.IMAGE.PNG,
          width: 2800,
          height: 2100,
          objectFit: "cover",
        }}
        alt={"A background image"}
      />
      <div className="absolute inset-0 flex h-full w-full flex-col justify-between px-8 py-8">
        <ExportableText
          slideLayout={slideLayout}
          exportData={{
            text: "Contact",
            fontSize: 45,
            color: "#ffffff",
            font: theme.fontHeaders,
            fontWeight: "bold",
          }}
          onSourceClicked={() => null}
        />
        <ExportableText
          slideLayout={slideLayout}
          exportData={{
            text: "Thank you for reading this confidential information memorandum",
            fontSize: 24,
            color: "#ffffff",
            font: theme.fontHeaders,
            fontWeight: "normal",
          }}
          onSourceClicked={() => null}
        />
        <ExportableText
          slideLayout={slideLayout}
          exportData={{
            text: "Should you have any further questions or would like to move forward with this opportunity, please do not hesitate to contact us. We look forward to working with you and helping you acheive your investment goals.",
            fontSize: 14,
            color: "#ffffff",
            font: theme.fontText,
            fontWeight: "normal",
          }}
          onSourceClicked={() => null}
        />
        <ExportableText
          slideLayout={slideLayout}
          exportData={{
            text: getUserContactInformationString(session.data?.user),
            fontSize: 14,
            color: "#ffffff",
            font: theme.fontText,
            fontWeight: "normal",
            paragraphSpaceAfter: 12,
          }}
          onSourceClicked={() => null}
        />
      </div>
    </Slide>
  );
}
