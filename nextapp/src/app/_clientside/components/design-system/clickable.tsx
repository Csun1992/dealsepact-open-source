import React, { type SyntheticEvent } from "react";

export default function Clickable({
  onClick,
  className,
  children,
  style,
}: {
  onClick: (event: SyntheticEvent<unknown>) => void;
  className?: string;
  children: React.ReactNode;
  style?: React.CSSProperties;
}) {
  return (
    <a role="button" onClick={onClick} className={className} style={style}>
      {children}
    </a>
  );
}
