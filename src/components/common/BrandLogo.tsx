export function BrandLogo({ size = 32 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="shrink-0"
    >
      <defs>
        <linearGradient id="accessmate-grad" x1="0" y1="0" x2="36" y2="36" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#2563EB" />
          <stop offset="100%" stopColor="#6D28D9" />
        </linearGradient>
      </defs>
      <rect width="36" height="36" rx="9" fill="url(#accessmate-grad)" />
      {/* Universal accessibility / human-centered A-mark */}
      <circle cx="18" cy="10" r="2.6" fill="#FFFFFF" />
      <path
        d="M10.5 15.5C13 14.7 15.5 14.3 18 14.3C20.5 14.3 23 14.7 25.5 15.5"
        stroke="#FFFFFF"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <path
        d="M18 14.5V20.5M18 20.5L13.5 27.5M18 20.5L22.5 27.5"
        stroke="#FFFFFF"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
