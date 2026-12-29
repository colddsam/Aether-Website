export function BrandMark({ className = "h-7 w-7" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <rect width="32" height="32" rx="5" fill="#0B0E12" />
      <rect
        x="0.75"
        y="0.75"
        width="30.5"
        height="30.5"
        rx="4.25"
        stroke="#26313C"
        strokeWidth="1.5"
      />
      <path
        d="M16 5.5L25.5 24.5H21.2L19.1 20.1H12.9L10.8 24.5H6.5L16 5.5ZM14.45 16.7H17.55L16 13.3L14.45 16.7Z"
        fill="#E9EEF2"
      />
      <path
        d="M16 5.5L20.5 14.5H17.55L16 11.2L14.45 14.5H11.5L16 5.5Z"
        fill="#79D9E8"
      />
      <circle cx="16" cy="24.5" r="1.6" fill="#79D9E8" />
    </svg>
  );
}
