"use client";

import { cn } from "../../utils/style-util";
import { useState } from "react";
import CaretIcon from "../icons/caret-icon";

type DropdownMenuProps<T> = {
  placeholder: string;
  value: string | undefined;
  onChange: (value: T) => void;
  options: { value: T; text: string }[];
  className?: string;
  disabled?: boolean;
};

export default function DropdownMenu<T>({
  className,
  placeholder,
  value,
  onChange,
  options,
  disabled,
}: DropdownMenuProps<T>) {
  const [isOpen, setIsOpen] = useState(false);

  const handleSelect = (optionValue: T) => {
    onChange(optionValue);
    setIsOpen(false);
  };

  return (
    <div className={cn("relative", className)}>
      <button
        type="button"
        className={cn(
          "w-full border-2 bg-white px-2 py-4 text-left",
          value == null && "text-[#7A8EAA]",
          isOpen ? "rounded-t-md" : "rounded-md",
        )}
        disabled={disabled}
        onClick={() => setIsOpen(!isOpen)}
      >
        {value
          ? options.find((option) => option.value === value)?.text
          : placeholder}
        {!disabled && (
          <div className="absolute bottom-0 right-0 top-0 flex items-center justify-center">
            <CaretIcon className={cn("mr-4 h-4 w-4", isOpen && "rotate-180")} />
          </div>
        )}
      </button>
      {isOpen && (
        // TODO: pick a smarter max-height
        <ul className="absolute left-0 right-0 z-10 mt-0 max-h-[340px] overflow-auto rounded-b-md border-x-2 border-b-2 bg-white">
          {options.map((option, idx) => (
            <li
              key={idx}
              className="cursor-pointer px-2 py-3 hover:bg-gray-200"
              onClick={() => handleSelect(option.value)}
            >
              {option.text}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

interface DropdownMenuSectionProps<T> extends DropdownMenuProps<T> {
  label: string;
}

export function DropdownMenuSection<T>({
  label,
  ...dropdownMenuProps
}: DropdownMenuSectionProps<T>) {
  return (
    <div className="flex flex-col gap-2">
      <div className="text-lg font-bold">{label}</div>
      <DropdownMenu {...dropdownMenuProps} />
    </div>
  );
}
