"use client";

import { useEffect, useRef } from "react";
import { cn } from "../../utils/style-util";

function resizeTextareaEl(target: HTMLTextAreaElement) {
  target.style.height = "auto"; // Reset height
  target.style.height = `${target.scrollHeight}px`; // Set height to content
}

type TextareaProps = {
  placeholder: string;
  value: string | undefined;
  onChange: React.ChangeEventHandler<HTMLTextAreaElement>;
  autoResize?: boolean;
  className?: string;
};
export default function Textarea({
  className,
  placeholder,
  value,
  autoResize,
  onChange,
}: TextareaProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  useEffect(() => {
    if (textareaRef.current && autoResize === true) {
      resizeTextareaEl(textareaRef.current);
    }
  }, [value, autoResize]);

  return (
    <textarea
      ref={textareaRef}
      className={cn("rounded-md border-2 px-2 py-4", className)}
      placeholder={placeholder}
      value={value}
      onChange={onChange}
    ></textarea>
  );
}

interface TextareaSectionProps extends TextareaProps {
  label: string;
}
export function TextareaSection({
  label,
  ...textInputProps
}: TextareaSectionProps) {
  return (
    <div className="flex flex-col gap-2">
      <div className="text-lg font-bold">{label}</div>
      <Textarea {...textInputProps} />
    </div>
  );
}
