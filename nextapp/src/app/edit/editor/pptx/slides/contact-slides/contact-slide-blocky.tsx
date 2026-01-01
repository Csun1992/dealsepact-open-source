import { useSession } from "next-auth/react";
import Slide from "../slide";
import { type SlideLayout } from "~/lib/types/synced/export.types";
import ExportableText from "../slide-content/exportable-text";
import { useSlideTheme } from "../../pptx-editor-utils";
import { getUserContactInformationString } from "../cover-slide";
import { ExportableParallelogram } from "../slide-content/parallelogram";
import {
  useUpdateUserSetting,
  useUserSetting,
} from "~/app/_clientside/providers/user-setting/provider";
import { useState } from "react";
import Modal from "~/app/_clientside/components/design-system/modal";
import Textarea from "~/app/_clientside/components/design-system/text-area";
import Button from "~/app/_clientside/components/design-system/button";
import { UserSettingKey } from "~/lib/types/user-setting/types";
import Clickable from "~/app/_clientside/components/design-system/clickable";
import { SectionHeader } from "../slide-content/headers";

function ContactInstrutionsUpdateModal({
  initialContactInstructionsValue,
  onClose,
}: {
  initialContactInstructionsValue: string;
  onClose: () => void;
}) {
  const updateUserSetting = useUpdateUserSetting();
  const [text, setText] = useState(initialContactInstructionsValue);
  return (
    <Modal title="Contact Slide Instructions" onClose={onClose} size="max">
      <div className="flex h-full w-full flex-col">
        <p className="pb-4 text-gray-500">
          Updating the contact slide instructions will apply to this CIM and all
          future CIMs. To update for only this CIM export the CIM and update the
          exported document.
        </p>
        <div className="flex-1">
          <Textarea
            className="h-full w-full"
            value={text}
            onChange={(ev) => setText(ev.currentTarget.value)}
            placeholder="Tell buyers how to contact you if they are interested in purchasing the business."
          ></Textarea>
        </div>
        <div className="flex flex-row items-center justify-center gap-4 pt-8">
          <Button onClick={onClose} size="xl">
            Cancel
          </Button>
          <Button
            size="xl"
            variant={
              text !== initialContactInstructionsValue ? "default" : "disabled"
            }
            managedLoading
            onClick={async () => {
              await updateUserSetting({
                key: UserSettingKey.CONTACT_INSTRUCTIONS,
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

export default function ContactSlideBlocky({
  slideScale,
  slideNumber,
}: {
  slideScale: number;
  slideNumber: number;
}) {
  const theme = useSlideTheme();
  const session = useSession();
  const slideLayout: SlideLayout = { slideType: "cover", slideNumber };
  const contactInstructionsUserSettings = useUserSetting(
    UserSettingKey.CONTACT_INSTRUCTIONS,
  );
  const [
    isUpdateContactInstructionsModalOpen,
    setIsUpdateContactInstructionsModalOpen,
  ] = useState(false);

  return (
    <Slide slideScale={slideScale}>
      <div className="flex h-full w-full flex-col gap-12 px-8 py-8">
        <SectionHeader text="Response Protocol" slideLayout={slideLayout} />
        <Clickable
          onClick={() => setIsUpdateContactInstructionsModalOpen(true)}
        >
          <ExportableText
            slideLayout={slideLayout}
            exportData={{
              text: (
                contactInstructionsUserSettings.value ??
                "Click here to update contact instructions"
              ).replace(/\n+/g, "\n\n"),
              fontSize: 14,
              color: "#000000",
              font: theme.fontHeaders,
              fontWeight: "normal",
              paragraphSpaceAfter: 12,
            }}
            onSourceClicked={() => null}
          />
        </Clickable>
      </div>
      <div />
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
              text: getUserContactInformationString(session.data?.user),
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
      {isUpdateContactInstructionsModalOpen &&
        !contactInstructionsUserSettings.isLoading && (
          <ContactInstrutionsUpdateModal
            initialContactInstructionsValue={
              contactInstructionsUserSettings?.value ?? ""
            }
            onClose={() => setIsUpdateContactInstructionsModalOpen(false)}
          />
        )}
    </Slide>
  );
}
