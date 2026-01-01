"use client";

import { type User } from "@prisma/client";
import { useState } from "react";
import Button from "~/app/_clientside/components/design-system/button";
import Clickable from "~/app/_clientside/components/design-system/clickable";
import Modal from "~/app/_clientside/components/design-system/modal";
import { TextInputSection } from "~/app/_clientside/components/design-system/text-input";
import { trpcClient } from "~/trpc/react";

export default function UserCreditEditor({ user }: { user: User }) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [availableCredits, setAvailableCredits] = useState(user.credits);

  return (
    <div>
      <Clickable onClick={() => setIsModalOpen(true)}>
        <div>Credits: {user.credits}</div>
      </Clickable>
      {isModalOpen && (
        <Modal title="Set User Credits" onClose={() => setIsModalOpen(false)}>
          <TextInputSection
            type="number"
            value={availableCredits.toString()}
            label="Available Credits"
            placeholder=""
            onChange={(ev) =>
              setAvailableCredits(Number.parseInt(ev.currentTarget.value))
            }
          ></TextInputSection>
          <div className="flex justify-center pt-6">
            <Button
              managedLoading
              onClick={async () => {
                await trpcClient.admin.setUserCredits.mutate({
                  userId: user.id,
                  credits: availableCredits,
                });
                window.location.reload();
              }}
            >
              Set User Credits To {availableCredits}
            </Button>
          </div>
        </Modal>
      )}
    </div>
  );
}
