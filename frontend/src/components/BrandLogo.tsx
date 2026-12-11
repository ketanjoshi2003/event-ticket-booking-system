interface BrandLogoProps {
  className?: string;
}

export function BrandLogo({ className = 'h-8 w-8' }: BrandLogoProps) {
  return (
    <svg
      role="img"
      aria-label="EventPulse logo"
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      <rect width="32" height="32" rx="8" fill="#0A0A0A" />
      <path
        d="M7 11.5C7 10.6716 7.67157 10 8.5 10H23.5C24.3284 10 25 10.6716 25 11.5V13.75C23.8954 13.75 23 14.6454 23 15.75C23 16.8546 23.8954 17.75 25 17.75V20.5C25 21.3284 24.3284 22 23.5 22H8.5C7.67157 22 7 21.3284 7 20.5V17.75C8.10457 17.75 9 16.8546 9 15.75C9 14.6454 8.10457 13.75 7 13.75V11.5Z"
        stroke="#FFFFFF"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path
        d="M11 16H13.4L14.9 13.2L17.1 18.8L18.6 16H21"
        stroke="#FFFFFF"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
