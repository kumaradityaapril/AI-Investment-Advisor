import React from "react";

interface BrandMarkProps {
  size?: number;
}

export function BrandMark({ size = 28 }: BrandMarkProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="flex-shrink-0"
    >
      <rect width="32" height="32" rx="6" fill="#19191b" />
      <rect
        x="0.5"
        y="0.5"
        width="31"
        height="31"
        rx="5.5"
        stroke="rgba(237, 237, 237, 0.12)"
      />
      <path
        d="M7 22 L13.5 15.5 L18 19 L25 10.5"
        stroke="#4cc38a"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="25" cy="10.5" r="2" fill="#4cc38a" />
    </svg>
  );
}
