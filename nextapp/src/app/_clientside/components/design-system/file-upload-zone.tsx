import React from "react";
import { type DropzoneOptions, useDropzone } from "react-dropzone";
import Button from "~/app/_clientside/components/design-system/button";
import UploadIcon from "~/app/_clientside/components/icons/upload-icon";
import { cn } from "~/app/_clientside/utils/style-util";
import { type ClassValue } from "clsx";

export default function FileUploadZone({
  supportedFilesCopy,
  buttonCopy,
  options,
  className,
}: {
  supportedFilesCopy: string;
  buttonCopy: string;
  options?: DropzoneOptions;
  className?: ClassValue[] | ClassValue;
}) {
  const supportsMultipleFiles =
    options?.multiple == null ? true : options.multiple;
  const isLoading = options?.disabled ?? false;
  const { getRootProps, getInputProps, isDragActive } = useDropzone(options);
  return (
    <div
      {...getRootProps()}
      className={cn(
        "flex max-w-full cursor-pointer flex-col items-center rounded-md border border-2 border-dashed p-8 transition-all duration-500 ease-in-out",
        {
          "border-[#c0c0c0]": !isDragActive,
          "border-primary": isDragActive,
        },
        ...(className instanceof Array ? className : [className]),
      )}
    >
      <input {...getInputProps()} />
      <UploadIcon
        className={cn({
          "stroke-[#c0c0c0]": !isDragActive,
          "stroke-primary": isDragActive,
        })}
      />
      <div className="h-6" />
      <p className="text-xl font-semibold">
        Select file{supportsMultipleFiles ? "s" : ""} or drag and drop here
      </p>
      <div className="h-2" />
      <p className="text-xl">{supportedFilesCopy}</p>
      <div className="h-6" />
      <Button
        variant={isLoading ? "disabled" : "outline"}
        loading={isLoading}
        onClick={() => null}
      >
        {buttonCopy}
      </Button>
    </div>
  );
}
