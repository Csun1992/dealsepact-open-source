"use client";

import { useState } from "react";
import Clickable from "./design-system/clickable";
import UserProfileIcon from "./icons/user-profile-icon";
import { signOut, useSession } from "next-auth/react";
import { FiLogOut, FiEdit } from "react-icons/fi"; // Sign Out Icon
import { useRouter } from "next/navigation";

export default function AppHeaderProfileButton() {
  const [isPopupOpen, setIsPopupOpen] = useState(false);
  const session = useSession();
  const router = useRouter();

  return (
    <div className="relative">
      {/* User Profile Icon */}
      <Clickable onClick={() => setIsPopupOpen(!isPopupOpen)}>
        <UserProfileIcon className="h-10 w-10 rounded-full hover:bg-gray-200" />
      </Clickable>

      {/* Dropdown Menu */}
      {isPopupOpen && (
        <div className="absolute right-0 z-50 mt-2 w-64 rounded-md border bg-white shadow-lg">
          {/* User Info Section */}
          <div className="flex items-center px-4 py-3">
            <UserProfileIcon className="mr-3 h-8 w-8 text-gray-500" />
            <div>
              <p className="text-sm font-medium text-gray-800">Email:</p>
              <p className="text-sm text-gray-600">
                {session.data?.user.email ?? " "}
              </p>
            </div>
          </div>
          {/* Divider */}
          <div className="border-t border-gray-200"></div>
          <div
            className="flex cursor-pointer items-center px-4 py-3 hover:bg-gray-100"
            onClick={async () => {
              router.replace("/contact-info");
            }}
          >
            <FiEdit className="mr-3 text-gray-500" />
            <span className="text-sm text-gray-700">Update Profile</span>
          </div>
          <div className="border-t border-gray-200"></div>
          {/* Sign Out Button */}
          <div
            className="flex cursor-pointer items-center px-4 py-3 hover:bg-gray-100"
            onClick={async () => await signOut()}
          >
            <FiLogOut className="mr-3 text-gray-500" />
            <span className="text-sm text-gray-700">Sign out</span>
          </div>
        </div>
      )}
    </div>
  );
}
