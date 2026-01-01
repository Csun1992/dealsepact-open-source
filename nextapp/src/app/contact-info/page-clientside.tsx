"use client";

import { type User } from "@prisma/client";

import Button from "~/app/_clientside/components/design-system/button";
import { useRouter } from "next/navigation";
import { useState } from "react";
import TextInput, {
  TextInputSection,
} from "../_clientside/components/design-system/text-input";
import { api } from "~/trpc/react";
import FormValidationBox from "../_clientside/components/design-system/form-validation-box";
import Logger from "../_clientside/utils/logger";
import { getSiteUrlErrors } from "../home/page-clientside";

const getPhoneNumberErrors = (phone: string) => {
  const phoneTrimmed = phone.trim();
  const phoneRegex =
    /^(\+?\d{1,3})?[-.\s]?(\(?\d{1,4}\)?)?[-.\s]?(\d{1,4})[-.\s]?(\d{1,4})[-.\s]?(\d{1,9})$/;
  if (!phoneRegex.test(phoneTrimmed)) {
    return ["Invalid phone number format."];
  }
  const digitCount = phoneTrimmed.replace(/\D/g, "").length;
  if (digitCount < 10 || digitCount > 15) {
    return [
      `Phone number must be between 10 and 15 digits. your phone number is ${digitCount}`,
    ];
  }
  return [];
};

const getEmailErrors = (email: string) => {
  const emailTrimmed = email.trim();
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!emailRegex.test(emailTrimmed)) {
    return [
      "Invalid email format. Please enter a valid email (e.g., example@mail.com).",
    ];
  }
  return [];
};

const getZipCodeErrors = (zip: string) => {
  const zipRegex = /^\d{5}(-\d{4})?$/;
  const zipTrimmed = zip.trim();
  if (!zipRegex.test(zipTrimmed)) {
    return [
      "Invalid ZIP code format. Please enter a 5-digit ZIP or ZIP+4 (e.g., 12345 or 12345-6789).",
    ];
  }
  return [];
};

export default function ContactInfoGatheringPage({
  existingUser,
}: {
  existingUser: User;
}) {
  const isContactInfoSet =
    existingUser.name ??
    existingUser.business_website ??
    existingUser.cim_cover_email ??
    existingUser.office_address ??
    existingUser.office_city ??
    existingUser.office_state ??
    existingUser.office_zip ??
    existingUser.phone_number;
  const router = useRouter();
  const trpcClient = api.useUtils().client;
  const [isCreating, setIsCreating] = useState(false);
  const [creationError, setCreationError] = useState(false);
  const [userInfo, setUserInfo] = useState({
    name: existingUser.name ?? "",
    cim_cover_email: existingUser.cim_cover_email ?? existingUser.email ?? "",
    phoneNumber: existingUser.phone_number ?? "",
    officeAddress: existingUser.office_address ?? "",
    officeState: existingUser.office_state ?? "",
    officeCity: existingUser.office_city ?? "",
    officeZip: existingUser.office_zip ?? "",
    businessWebsite: existingUser.business_website ?? "",
  });
  const [isButtonDisabled, setButtonDisableState] = useState(false);
  const [errors, setErrors] = useState<{
    name: string[];
    cim_cover_email: string[];
    phoneNumber: string[];
    officeAddress: string[];
    officeState: string[];
    officeCity: string[];
    officeZip: string[];
    businessWebsite: string[];
  }>({
    name: [],
    cim_cover_email: [],
    phoneNumber: [],
    officeAddress: [],
    officeState: [],
    officeCity: [],
    officeZip: [],
    businessWebsite: [],
  });

  // If user did not have name, assume it is the first time they type in their info
  const buttonText = isContactInfoSet ? "Update" : "Submit";
  const handleChange = (
    field: keyof typeof userInfo,
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    setCreationError(false);
    const newValue = event.currentTarget.value;
    setUserInfo((prev) => ({
      ...prev,
      [field]: newValue,
    }));
    if (field === "businessWebsite") {
      const siteUrlErrors =
        newValue.length === 0 ? [] : getSiteUrlErrors(newValue);
      setErrors((prevError) => ({
        ...prevError,
        businessWebsite: siteUrlErrors,
      }));
      setButtonDisableState(siteUrlErrors.length > 0);
    }
    if (field === "phoneNumber") {
      const phoneNumberErrors =
        newValue.length === 0 ? [] : getPhoneNumberErrors(newValue);
      setErrors((prevError) => ({
        ...prevError,
        phoneNumber: phoneNumberErrors,
      }));
      setButtonDisableState(phoneNumberErrors.length > 0);
    }
    if (field === "cim_cover_email") {
      const cimCoverEmailErrors =
        newValue.length === 0 ? [] : getEmailErrors(newValue);
      setErrors((prevError) => ({
        ...prevError,
        cim_cover_email: cimCoverEmailErrors,
      }));
      setButtonDisableState(cimCoverEmailErrors.length > 0);
    }
    if (field === "officeZip") {
      const zipErrors = newValue.length === 0 ? [] : getZipCodeErrors(newValue);
      setErrors((prevError) => ({
        ...prevError,
        officeZip: zipErrors,
      }));
      setButtonDisableState(zipErrors.length > 0);
    }
  };

  return (
    <div className="mx-auto my-8 w-full max-w-2xl rounded-lg bg-white p-6 shadow-md">
      <div className="text-left">
        <h2 className="text-2xl font-bold">Enter Your Contact Information</h2>
        <div className="h-4" />
        <p className="text-sm text-gray-600">
          This information will be displayed on your CIM.
        </p>
        <div className="h-4" />
      </div>
      <TextInputSection
        label="Name"
        type="text"
        placeholder="Enter Your Full Name"
        disabled={isCreating}
        value={userInfo.name}
        onChange={(ev) => {
          console.log("EVENT HAPPENING", ev);
          setCreationError(false);
          handleChange("name", ev);
        }}
      ></TextInputSection>
      <div className="h-4" />
      <TextInputSection
        label="Email"
        type="email"
        placeholder="Email you plan to put in CIM"
        disabled={isCreating}
        value={userInfo.cim_cover_email}
        errors={errors.cim_cover_email}
        onChange={(ev) => {
          setCreationError(false);
          handleChange("cim_cover_email", ev);
        }}
      ></TextInputSection>
      <div className="h-4" />
      <TextInputSection
        label="Phone Number"
        type="tel"
        placeholder="Enter Your Phone Number"
        disabled={isCreating}
        value={userInfo.phoneNumber}
        errors={errors.phoneNumber}
        onChange={(ev) => {
          setCreationError(false);
          handleChange("phoneNumber", ev);
        }}
      ></TextInputSection>
      <div className="h-4" />
      <TextInputSection
        label="Office Address"
        type="text"
        placeholder="Enter Your Business Street Address"
        disabled={isCreating}
        value={userInfo.officeAddress}
        onChange={(ev) => {
          setCreationError(false);
          handleChange("officeAddress", ev);
        }}
      ></TextInputSection>
      <div className="h-2" />

      <div className="flex w-full">
        <div className="flex w-3/4 gap-2 pr-2">
          <TextInput
            type="text"
            placeholder="City"
            disabled={isCreating}
            value={userInfo.officeCity}
            className="flex-1"
            onChange={(ev) => {
              setCreationError(false);
              handleChange("officeCity", ev);
            }}
          />
          <TextInput
            type="text"
            placeholder="State"
            disabled={isCreating}
            value={userInfo.officeState}
            className="w-[80px]"
            onChange={(ev) => {
              setCreationError(false);
              handleChange("officeState", ev);
            }}
          />
        </div>
        <div className="w-1/4">
          <TextInput
            type="text"
            placeholder="ZIP Code"
            disabled={isCreating}
            value={userInfo.officeZip}
            className="w-full"
            onChange={(ev) => {
              setCreationError(false);
              handleChange("officeZip", ev);
            }}
          />
        </div>
      </div>

      <div className="h-4" />
      <TextInputSection
        label="Website"
        type="url"
        placeholder="Enter Your Company Website"
        disabled={isCreating}
        value={userInfo.businessWebsite}
        errors={errors.businessWebsite}
        onChange={(ev) => {
          setCreationError(false);
          handleChange("businessWebsite", ev);
        }}
      ></TextInputSection>
      <div className="h-8" />
      <div className="flex w-full flex-col items-center">
        <Button
          size="lg"
          className="w-full rounded-md bg-black py-3 text-white"
          onClick={async () => {
            Logger.event("contact-info-attempt", {
              logData: { name: userInfo.name },
            });
            setIsCreating(true);
            setCreationError(false);
            try {
              Logger.event("contact-info-update-success", {
                logData: { name: userInfo.name },
              });
              await trpcClient.file.updateUserContactInfo.mutate({
                name: userInfo.name,
                cim_cover_email: userInfo.cim_cover_email,
                phone_number: userInfo.phoneNumber,
                office_address: userInfo.officeAddress,
                office_state: userInfo.officeState,
                office_city: userInfo.officeCity,
                office_zip: userInfo.officeZip,
                business_website: userInfo.businessWebsite,
              });
              router.replace("/");
            } catch (error) {
              Logger.error("user-contact-info-update-failure", {
                error,
                logData: { name: userInfo.name },
              });
              setCreationError(true);
              setIsCreating(false);
            }
          }}
          variant={isButtonDisabled ? "disabled" : "default"}
          loading={isCreating}
        >
          {buttonText}
        </Button>
        {creationError && (
          <div className="pt-4">
            <FormValidationBox
              state="error"
              message={`We could not set up your contact information.\nDouble check on your entries`}
            />
          </div>
        )}
      </div>
    </div>
  );
}
