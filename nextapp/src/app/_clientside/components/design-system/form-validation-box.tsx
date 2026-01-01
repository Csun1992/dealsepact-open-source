import Spinner from "./spinner";

type FormValdationBoxState = "success" | "error" | "loading";

export default function FormValidationBox({
  state,
  message,
}: {
  state: FormValdationBoxState;
  message: string;
}) {
  let borderColor: string, textColor: string;
  if (state === "success") {
    borderColor = "border-[#279d30]";
    textColor = "text-[#19671f] font-medium";
  } else if (state === "error") {
    borderColor = "border-[#A21232]";
    textColor = "text-[#A21232]";
  } else {
    // loading
    borderColor = "";
    textColor = "";
  }
  return (
    <div
      className={`items-center justify-center rounded-md border-2 px-2 py-4 font-medium ${borderColor} ${textColor}`}
    >
      {state === "loading" && (
        <div>
          <Spinner />
        </div>
      )}
      {message}
    </div>
  );
}
