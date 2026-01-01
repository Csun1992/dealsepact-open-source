import Link from "next/link";
import Image from "next/image";
import AppHeaderProfileButton from "./app-header-profile-button";

export const APP_HEADER_HEIGHT = 72;

export default function AppHeader() {
  return (
    <nav
      className="flex flex-row items-center justify-between border-b bg-white px-4"
      style={{ height: APP_HEADER_HEIGHT }}
    >
      <div>
        <Link href="/">
          <Image
            src="/static/image/logo.svg"
            alt="Dealspect Logo"
            width={240}
            height={60}
          />
        </Link>
      </div>
      <div className="flex flex-row items-center gap-4">
        <Link href="/" className="text-lg">
          Deals
        </Link>
        <AppHeaderProfileButton />
      </div>
    </nav>
  );
}
