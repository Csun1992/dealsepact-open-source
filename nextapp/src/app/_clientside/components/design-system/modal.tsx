"use client";

import ReactDOM from "react-dom";
import CloseIcon from "../icons/x-icon";
import Clickable from "./clickable";

type ModalSize = "md" | "lg" | "xl" | "max";

export default function Modal({
  onClose,
  title,
  children,
  size = "md",
}: {
  children?: React.ReactNode;
  title: string;
  size?: ModalSize;
  onClose: () => void;
}) {
  let width = 440;
  let height = undefined;
  if (size === "lg") {
    width = 520;
  } else if (size === "xl") {
    width = 705;
  } else if (size === "max") {
    width = 1020;
    height = "100%";
  }
  const container = document.body;
  return ReactDOM.createPortal(
    <>
      <div
        style={{ zIndex: 1000 }}
        className="fixed inset-0 backdrop-blur-md"
      ></div>
      <div
        className="fixed inset-0 bg-black opacity-30"
        style={{ zIndex: 1000 }}
      ></div>
      <div
        id="modal-overlay-content-container"
        className="fixed inset-0 flex items-center justify-center p-12"
        style={{ zIndex: 1000 }}
        onClick={(ev) => {
          const target = ev.target as HTMLElement;
          if (target.id === "modal-overlay-content-container") {
            onClose();
          }
        }}
      >
        <div
          className="flex max-w-full flex-col rounded-md border bg-white p-8 shadow-md"
          style={{
            width,
            height,
            maxHeight: "calc(100vh - 48px)",
            maxWidth: "calc(100vw - 48px)",
          }}
        >
          <div className="flex w-full shrink-0 flex-row justify-between pb-8">
            <h3 className="text-2xl font-semibold">{title}</h3>
            <Clickable onClick={onClose}>
              <CloseIcon className="h-6 w-6 fill-black" />
            </Clickable>
          </div>
          <div className="flex-1 overflow-y-auto">{children}</div>
        </div>
      </div>
    </>,
    container,
  );
}
