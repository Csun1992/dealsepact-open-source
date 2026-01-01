"use client";

import useDeepCompare from "../../hooks/use-deep-compare";
import { cn } from "../../utils/style-util";
import {
  useState,
  type ChangeEventHandler,
  type HTMLInputTypeAttribute,
} from "react";

type CommonProps = {
  type: HTMLInputTypeAttribute;
  placeholder: string;
  errors?: string[];
  className?: string;
  disabled?: boolean;
};

type ControlledProps = CommonProps & {
  value: string | undefined;
  onChange: ChangeEventHandler<HTMLInputElement> | undefined;
  name?: never;
  required?: never;
};

type UncontrolledProps = CommonProps & {
  name: string;
  required?: boolean;
  value?: never;
  onChange?: never;
};

type TextInputProps = ControlledProps | UncontrolledProps;
export default function TextInput({
  className,
  type,
  placeholder,
  value,
  onChange,
  errors,
  disabled,
  name,
  required,
}: TextInputProps) {
  const [displayedErrors, setDisplayedErrors] = useState<string[] | null>();
  useDeepCompare(() => {
    if (errors == null) {
      setDisplayedErrors(null);
      return;
    }
    setDisplayedErrors(null);
    const handler = setTimeout(() => {
      setDisplayedErrors(errors);
    }, 2000);

    return () => clearTimeout(handler); // Reset the timeout if inputValue changes
  }, [value, errors]);

  return (
    <>
      <input
        className={cn(
          "rounded-md border-2 px-2 py-4",
          {
            "border-error":
              displayedErrors != null && displayedErrors.length > 0,
          },
          className,
        )}
        name={name}
        required={required}
        placeholder={placeholder}
        type={type}
        value={value}
        onChange={onChange}
        disabled={disabled}
      ></input>
      {displayedErrors != null && displayedErrors.length > 0 && (
        <div>
          {/* TODO make this text not expand the parent */}
          <span className="text-sm text-error">
            {displayedErrors.map((e) => (
              <p key={e}>{e}</p>
            ))}
          </span>
        </div>
      )}
    </>
  );
}

type TextInputSectionProps = TextInputProps & {
  label: string;
};
export function TextInputSection({
  label,
  ...textInputProps
}: TextInputSectionProps) {
  return (
    <div className="flex flex-col gap-2">
      <div className="text-lg font-bold">{label}</div>
      <TextInput {...textInputProps} />
    </div>
  );
}
