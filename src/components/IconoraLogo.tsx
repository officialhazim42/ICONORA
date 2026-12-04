interface IconoraLogoProps {
  size?: number;
  className?: string;
}

export function IconoraLogo({ size = 28, className = '' }: IconoraLogoProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <rect width="32" height="32" rx="8" fill="#1D4ED8" />
      <rect
        x="6.5"
        y="6.5"
        width="19"
        height="19"
        rx="4.5"
        stroke="#FFFFFF"
        strokeWidth="2"
        strokeOpacity="0.9"
      />
      <path
        d="M11 21C11 15.477 15.477 11 21 11"
        stroke="#FFFFFF"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <circle cx="11.5" cy="11.5" r="2" fill="#FBBF24" />
      <circle cx="20.5" cy="20.5" r="2" fill="#FFFFFF" />
    </svg>
  );
}
