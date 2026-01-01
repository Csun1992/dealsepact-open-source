import { assertUnreachable } from "~/lib/utils/utils";
import { useSlideTheme } from "../pptx-editor-utils";
import SellerLogoUpload from "./slide-content/logo-view";
import Parallelogram from "./slide-content/parallelogram";
import { cn } from "~/app/_clientside/utils/style-util";

export function SlideHeaderAndFooterWrapper({
  slideNumber,
  children,
  showLogo = true,
}: {
  slideNumber: number;
  children: React.ReactNode;
  showLogo?: boolean;
}) {
  const theme = useSlideTheme();
  let topHeight;
  if (theme.layout === "4x3") {
    topHeight = "h-6";
  } else if (theme.layout === "a4") {
    topHeight = "h-12";
  } else {
    assertUnreachable(theme.layout);
  }
  return (
    <>
      <div className={cn("flex flex-row-reverse", topHeight)}>
        <div className="relative h-full">
          <Parallelogram
            skew={-20}
            className="absolute right-0 h-full w-56"
            left={true}
            right={false}
            color={theme.colorSecondary}
          />
        </div>
        <Parallelogram
          className="h-full w-48"
          skew={-20}
          left={true}
          right={false}
          color={theme.colorPrimary}
        />
      </div>
      <div className="relative w-full flex-1">
        <div className="absolute inset-0">
          <div className="h-full w-full px-8 py-2">{children}</div>
        </div>
      </div>
      <div className="relative flex h-12 flex-row items-center justify-between">
        <Parallelogram
          className="h-full"
          skew={20}
          left={false}
          right={true}
          style={{
            width: "calc(50% + 20px)",
          }}
          color={theme.colorPrimary}
        />
        <div className="absolute bottom-0 left-0 right-0 flex h-8 w-full items-center justify-center">
          <Parallelogram
            className="h-full"
            skew={20}
            left={true}
            right={true}
            style={{ width: 120 }}
            color={theme.colorSecondary}
          />
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="font-bold text-white">{slideNumber}</div>
          </div>
        </div>

        {showLogo && (
          <SellerLogoUpload
            className="z-10 mr-8 h-[2.25rem] max-w-[12rem] leading-[2.25rem]"
            slideLayout={{ slideNumber, slideType: "content" }}
          />
        )}
      </div>
    </>
  );
}
