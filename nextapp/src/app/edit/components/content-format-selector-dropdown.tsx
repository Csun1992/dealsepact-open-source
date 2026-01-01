"use client";

import { useState } from "react";
import CaretIcon from "~/app/_clientside/components/icons/caret-icon";
import ContentFormatIcon from "~/app/_clientside/components/icons/content-format/content-format-icon";
import { cn } from "~/app/_clientside/utils/style-util";
import {
  type SectionContentFormatType,
  FormatEnumToText,
  type SubsectionContentTemplateConfig,
} from "~/lib/types/default-outline";

type DropdownMenuProps = {
  content: SubsectionContentTemplateConfig;
  value: SectionContentFormatType;
  onChange: (value: SectionContentFormatType) => void;
};

function RadioCircle({ selected }: { selected: boolean }) {
  const borderColor = selected ? "#2463EB" : "#000000";
  return (
    <div
      className="flex h-6 w-6 items-center justify-center rounded-full border-4"
      style={{ borderColor }}
    >
      {selected && (
        <div
          className="h-2 w-2 rounded-full"
          style={{ backgroundColor: borderColor }}
        />
      )}
    </div>
  );
}

export default function ContentFormatSelectorDropdown({
  content,
  value,
  onChange,
}: DropdownMenuProps) {
  const [isOpen, setIsOpen] = useState(false);

  const handleSelect = (optionValue: SectionContentFormatType) => {
    onChange(optionValue);
    setIsOpen(false);
  };

  return (
    <div className={cn("relative")}>
      <button
        type="button"
        className={cn(
          "flex h-20 w-full flex-row items-center justify-between border-2 bg-white text-left",
          isOpen ? "rounded-t-md" : "rounded-md",
        )}
        onClick={() => setIsOpen(!isOpen)}
      >
        <div className="pl-2">{content.description}</div>
        <div className="flex h-full w-24 flex-col items-center justify-center gap-1 rounded-md border-l-2">
          <ContentFormatIcon format={value} className="h-6 w-6" />
          <p className="text-xs">{FormatEnumToText[value]}</p>
          <CaretIcon className={cn("h-3 w-3", isOpen && "rotate-180")} />
        </div>
      </button>
      {isOpen && (
        <ul className="absolute left-0 right-0 z-10 mt-0 max-h-[340px] overflow-auto rounded-b-md border-x-2 border-b-2 bg-white shadow-md">
          {content.formatOptions.map((option, idx) => (
            <li
              key={idx}
              className="cursor-pointer hover:bg-gray-200"
              onClick={() => handleSelect(option)}
            >
              <div
                className={cn(
                  "flex w-full flex-row gap-2 px-4 py-6",
                  idx + 1 !== content.formatOptions.length && "border-b-2",
                )}
              >
                <ContentFormatIcon format={option} className="h-6 w-6" />
                <div>{FormatEnumToText[option]}</div>
                <div className="flex-1" />
                <RadioCircle selected={option === value} />
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
