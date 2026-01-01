import React from "react";

export default function AdminPageContent({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex w-full items-center justify-center">
      <div className="min-h-[100%] w-full max-w-[1400px] border-l-2 border-r-2 bg-white">
        {children}
      </div>
    </div>
  );
}
