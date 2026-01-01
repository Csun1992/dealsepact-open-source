import { useSlideTheme } from "../pptx-editor-utils";
import { useSession } from "next-auth/react";
import { type User } from "@prisma/client";
import CoverSlideGradient from "./cover-slides/cover-slide-gradient";
import CoverSlideBlocky from "./cover-slides/cover-slide-blocky";

export function getUserContactInformationString(user?: User) {
  if (user == null) {
    return "";
  }

  const lines = [];
  if (user.name) {
    lines.push(`Business Broker: ${user.name}`);
  }
  const addressParts = [];
  if (user.office_address) {
    addressParts.push(user.office_address);
  }
  if (user.office_city) {
    addressParts.push(user.office_city);
  }
  if (user.office_state) {
    addressParts.push(user.office_state);
  }
  if (addressParts.length > 0) {
    const addressLine = `${addressParts.join(", ")}, USA${
      user.office_zip ? `, ${user.office_zip}` : ""
    }`;
    lines.push(addressLine);
  }
  const phoneEmailParts = [];
  if (user.phone_number) {
    phoneEmailParts.push(user.phone_number);
  }
  if (user.cim_cover_email) {
    phoneEmailParts.push(user.cim_cover_email);
  }
  if (phoneEmailParts.length > 0) {
    lines.push(phoneEmailParts.join(" | "));
  }
  if (user.business_website) {
    lines.push(user.business_website);
  }
  return lines.join("\n\n");
}

export default function CoverSlide({
  slideScale,
  slideNumber,
}: {
  slideScale: number;
  slideNumber: number;
}) {
  const theme = useSlideTheme();
  const session = useSession();

  if (theme.name === "gradient") {
    return (
      <CoverSlideGradient
        slideNumber={slideNumber}
        slideScale={slideScale}
        contactInfoString={getUserContactInformationString(session?.data?.user)}
      />
    );
  } else {
    return (
      <CoverSlideBlocky
        slideNumber={slideNumber}
        slideScale={slideScale}
        contactInfoString={getUserContactInformationString(session?.data?.user)}
      />
    );
  }
}
