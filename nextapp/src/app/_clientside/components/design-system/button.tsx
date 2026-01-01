"use client";

import React, { useState, type ReactNode } from "react";
import { cn } from "../../utils/style-util";
import Spinner from "./spinner";

type Variant = "default" | "danger" | "disabled" | "ghost" | "outline";
type ButtonSize = "sm" | "md" | "lg" | "xl" | "unset";

type CommonProps = {
  variant?: Variant;
  size?: ButtonSize;
  className?: string;
  children: ReactNode;
};

type AnchorProps = CommonProps & {
  href: string;
  onClick?: never;
  managedLoading?: never;
  loading?: never;
  type?: never;
};

type ButtonManagedLoadingProps = CommonProps & {
  onClick: (
    event: React.MouseEvent<HTMLButtonElement, MouseEvent>,
  ) => Promise<void>;
  managedLoading?: true;
  loading?: never;
  href?: never;
  type?: never;
};

type ButtonAsButtonProps = CommonProps & {
  onClick: (event: React.MouseEvent<HTMLButtonElement, MouseEvent>) => void;
  managedLoading?: never;
  loading?: boolean;
  href?: never;
  type?: never;
};

type ButtonAsFormSubmitProps = CommonProps & {
  type: "submit";
  onClick?: never;
  managedLoading?: never;
  loading?: never;
  href?: never;
};

type ButtonProps =
  | AnchorProps
  | ButtonManagedLoadingProps
  | ButtonAsButtonProps
  | ButtonAsFormSubmitProps;

export default function Button({
  onClick,
  href,
  children,
  loading = false,
  managedLoading,
  size = "unset",
  variant = "default",
  className,
}: ButtonProps) {
  const [isLoadingManaged, setIsLoadingManaged] = useState(false);
  let bg, textColor, spinnerFill;
  if (variant === "default") {
    bg = "bg-black";
    spinnerFill = "fill-white";
  } else if (variant === "disabled") {
    bg = "bg-[#616161]";
    spinnerFill = "fill-white";
  } else if (variant === "danger") {
    bg = "bg-[#DE4548]";
    textColor = "text-white";
    spinnerFill = "fill-white";
  } else {
    textColor = "text-black";
    spinnerFill = "fill-black";
  }

  let border;
  if (variant === "outline") {
    border = "border border-black";
  }

  let width = "";
  let padding = "px-8 py-4";
  let textSize = "text-lg font-bold";
  if (size === "xl") {
    width = "w-64";
  } else if (size === "lg") {
    width = "w-48";
  } else if (size === "md") {
    width = "w-36";
    padding = "px-4 py-3";
  } else if (size === "sm") {
    width = "w-28";
    padding = "px-2 py-2";
    textSize = "text-md";
  }

  let spinnerSize = "ml-4 h-5 w-5";
  if (size === "sm") {
    spinnerSize = "ml-2 h-4 w-4";
  }

  let Component;
  if (onClick != null) {
    const _onClick: React.MouseEventHandler<HTMLButtonElement> = managedLoading
      ? async (...args) => {
          const result = onClick(...args);
          setIsLoadingManaged(true);
          try {
            await result;
          } finally {
            setIsLoadingManaged(false);
          }
        }
      : onClick;
    const ButtonComponent = (
      props: React.DetailedHTMLProps<
        React.ButtonHTMLAttributes<HTMLButtonElement>,
        HTMLButtonElement
      >,
    ) => <button {...props} onClick={_onClick} />;
    Component = ButtonComponent;
  } else if (href != null) {
    const AnchorComponent = (
      props: React.DetailedHTMLProps<
        React.AnchorHTMLAttributes<HTMLAnchorElement>,
        HTMLAnchorElement
      >,
    ) => <a {...props} href={href} />;
    Component = AnchorComponent;
  } else {
    const ButtonComponent = (
      props: React.DetailedHTMLProps<
        React.ButtonHTMLAttributes<HTMLButtonElement>,
        HTMLButtonElement
      >,
    ) => <button {...props} />;
    Component = ButtonComponent;
  }

  const isLoading = managedLoading ? isLoadingManaged : loading;
  return (
    <Component
      className={cn(
        `pointer-events-auto flex items-center justify-center rounded-md text-white`,
        bg,
        textColor,
        textSize,
        width,
        border,
        padding,
        className,
      )}
      disabled={variant === "disabled"}
    >
      <div className="flex flex-row items-center">
        {children}
        <Spinner
          className={cn(
            "fill-white transition-all duration-500 ease-in-out",
            spinnerFill,
            isLoading && spinnerSize,
            !isLoading && "ml-0 h-0 w-0",
          )}
        />
      </div>
    </Component>
  );
}
