import { type SlideLayout } from "~/lib/types/synced/export.types";
import Slide, { getSlideDimensions } from "./slide";
import ExportableText from "./slide-content/exportable-text";
import { SectionHeader } from "./slide-content/headers";
import { useSlideTheme } from "../pptx-editor-utils";
import { SlideHeaderAndFooterWrapper } from "./slide-header-footer-wrapper";
import Clickable from "~/app/_clientside/components/design-system/clickable";
import {
  useUpdateUserSetting,
  useUserSetting,
} from "~/app/_clientside/providers/user-setting/provider";
import { UserSettingKey } from "~/lib/types/user-setting/types";
import { useEffect, useRef, useState } from "react";
import Modal from "~/app/_clientside/components/design-system/modal";
import Textarea from "~/app/_clientside/components/design-system/text-area";
import Button from "~/app/_clientside/components/design-system/button";
import useMeasure from "~/app/_clientside/hooks/use-measure";

function DisclaimerTemplateUpdateModal({
  initialDisclaimerTemplateValue,
  onClose,
}: {
  initialDisclaimerTemplateValue: string;
  onClose: () => void;
}) {
  const updateUserSetting = useUpdateUserSetting();
  const [text, setText] = useState(initialDisclaimerTemplateValue);
  return (
    <Modal title="Disclaimer Template" onClose={onClose} size="max">
      <div className="flex h-full w-full flex-col">
        <p className="pb-4 text-gray-500">
          Updating the disclaimer template will apply to this CIM and all future
          CIMs. To update for only this CIM export the CIM and update the
          exported document.
        </p>
        <div className="flex-1">
          <Textarea
            className="h-full w-full"
            value={text}
            onChange={(ev) => setText(ev.currentTarget.value)}
            placeholder="Enter your disclaimer template"
          ></Textarea>
        </div>
        <div className="flex flex-row items-center justify-center gap-4 pt-8">
          <Button onClick={onClose} size="xl">
            Cancel
          </Button>
          <Button
            size="xl"
            variant={
              text !== initialDisclaimerTemplateValue ? "default" : "disabled"
            }
            managedLoading
            onClick={async () => {
              await updateUserSetting({
                key: UserSettingKey.DISCLAIMER_TEMPLATE,
                value: text,
              });
              onClose();
            }}
          >
            Save Changes
          </Button>
        </div>
      </div>
    </Modal>
  );
}

export async function findPerfectFontSize(params: {
  measure: (fontSize: number) => Promise<{ height: number; width: number }>;
  minFontSize: number;
  maxFontSize: number;
  maxHeight: number;
}): Promise<number> {
  const { measure, minFontSize, maxFontSize, maxHeight } = params;
  let low = minFontSize;
  let high = maxFontSize;
  let bestFontSize = minFontSize;

  while (low <= high) {
    if (high - low < 0.01) {
      break;
    }
    const mid = (low + high) / 2;
    const { height } = await measure(mid);
    if (height > maxHeight) {
      high = mid - 0.01;
    } else {
      bestFontSize = mid;
      low = mid + 0.01;
    }
  }

  return bestFontSize;
}

export default function DisclaimerSlide(props: {
  slideScale: number;
  slideNumber: number;
}) {
  const { measure, MeasurementContainer } = useMeasure();
  const disclaimerTemplate = useUserSetting(UserSettingKey.DISCLAIMER_TEMPLATE);
  const [fontSizePtMap, setFontSizePtMap] = useState(new Map<string, number>());
  const theme = useSlideTheme();
  const slideDimensions = getSlideDimensions(theme.layout);
  const measuredValues = useRef(new Set());

  useEffect(() => {
    if (disclaimerTemplate.value == null) {
      return;
    }
    const text = disclaimerTemplate.value;
    if (measuredValues.current.has(text)) {
      return;
    }
    measuredValues.current.add(text);

    void (async () => {
      const perfectFontSizePt = await findPerfectFontSize({
        measure: async (fontSizePt) =>
          measure(
            () => <DisclaimerSlideContent {...props} fontSizePt={fontSizePt} />,
            slideDimensions.contentWidth,
          ),
        minFontSize: 6,
        maxFontSize: 14,
        maxHeight: slideDimensions.contentHeight,
      });
      setFontSizePtMap((oldMap) => {
        const newMap = new Map(oldMap);
        newMap.set(text, perfectFontSizePt);
        return newMap;
      });
    })();
  }, [slideDimensions, disclaimerTemplate.value, measure, props]);

  const fontSizePt =
    disclaimerTemplate.value == null
      ? null
      : fontSizePtMap.get(disclaimerTemplate.value);
  return (
    <Slide slideScale={props.slideScale}>
      <SlideHeaderAndFooterWrapper
        slideNumber={props.slideNumber}
        showLogo={false}
      >
        {!disclaimerTemplate.isLoading && (
          <DisclaimerSlideContent {...props} fontSizePt={fontSizePt ?? 14} />
        )}
      </SlideHeaderAndFooterWrapper>
      <MeasurementContainer />
    </Slide>
  );
}

function DisclaimerSlideContent({
  fontSizePt,
  slideNumber,
}: {
  fontSizePt: number;
  slideScale: number;
  slideNumber: number;
}) {
  const theme = useSlideTheme();
  const disclaimerTemplate = useUserSetting(UserSettingKey.DISCLAIMER_TEMPLATE);
  const [isUpdateDisclaimerModalOpen, setIsUpdateDisclaimerModalOpen] =
    useState(false);
  const slideLayout: SlideLayout = { slideNumber, slideType: "disclaimer" };
  let textToDisplay = "";
  let className = "block";
  if (!disclaimerTemplate.isLoading) {
    if (disclaimerTemplate.value == null || disclaimerTemplate.value === "") {
      textToDisplay = "Click to add disclaimer.";
      className = "block h-full";
    } else {
      textToDisplay = disclaimerTemplate.value;
    }
  }
  return (
    <>
      <SectionHeader text="Disclaimer" slideLayout={slideLayout} />
      <Clickable
        className={className}
        onClick={() => {
          setIsUpdateDisclaimerModalOpen(true);
        }}
      >
        <ExportableText
          slideLayout={slideLayout}
          exportData={{
            text: textToDisplay.replace(/\n+/g, "\n\n"),
            fontSize: fontSizePt,
            color: "#000000",
            font: theme.fontText,
            fontWeight: "normal",
          }}
          onSourceClicked={() => null}
        />
      </Clickable>
      {isUpdateDisclaimerModalOpen && !disclaimerTemplate.isLoading && (
        <DisclaimerTemplateUpdateModal
          initialDisclaimerTemplateValue={disclaimerTemplate.value ?? ""}
          onClose={() => setIsUpdateDisclaimerModalOpen(false)}
        />
      )}
    </>
  );
}
