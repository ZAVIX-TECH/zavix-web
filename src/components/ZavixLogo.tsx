interface ZavixLogoProps {
  className?: string;
  markOnly?: boolean;
  variant?: "light" | "dark";
}

const ZavixLogo = ({ className = "", markOnly = false, variant = "light" }: ZavixLogoProps) => {
  const ringColor = variant === "dark" ? "#7BB8D8" : "#68A3C2";
  const arcColor = variant === "dark" ? "#A7D3EA" : "#9BC7DF";
  const titleColor = variant === "dark" ? "#FFFFFF" : "#1B2632";
  const subtitleColor = variant === "dark" ? "rgba(255, 255, 255, 0.68)" : "#8D96A3";

  const emblem = (
    <g>
      {/* Subtle orbital swoosh arc clipped inside the ring */}
      <defs>
        <clipPath id={`zavix-ring-clip-${variant}`}>
          <circle cx="35" cy="35" r="27" />
        </clipPath>
      </defs>

      <path
        d="M 8 50 Q 30 22 62 28"
        fill="none"
        stroke={arcColor}
        strokeWidth="3.2"
        strokeLinecap="round"
        opacity={variant === "dark" ? "0.48" : "0.65"}
        clipPath={`url(#zavix-ring-clip-${variant})`}
      />

      {/* Outer circular ring */}
      <circle
        cx="35"
        cy="35"
        r="29"
        fill="none"
        stroke={ringColor}
        strokeWidth="4.2"
      />

      {/* Geometric Z mark */}
      <path
        d="M 22.5 22.5 H 47.5 L 22.5 47.5 H 47.5"
        fill="none"
        stroke={ringColor}
        strokeWidth="4.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </g>
  );

  if (markOnly) {
    return (
      <svg
        viewBox="0 0 70 70"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={className}
        aria-label="Zavix Technologies"
      >
        {emblem}
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 226 70"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="Zavix Technologies"
    >
      {emblem}

      {/* Wordmark */}
      <text
        x="79"
        y="39"
        fill={titleColor}
        fontFamily="'Plus Jakarta Sans', 'Inter', system-ui, -apple-system, sans-serif"
        fontSize="26"
        fontWeight="700"
        letterSpacing="2.2"
      >
        ZAVIX
      </text>

      <text
        x="80.5"
        y="55"
        fill={subtitleColor}
        fontFamily="'Plus Jakarta Sans', 'Inter', system-ui, -apple-system, sans-serif"
        fontSize="9.8"
        fontWeight="500"
        letterSpacing="3.4"
      >
        TECHNOLOGIES
      </text>
    </svg>
  );
};

export default ZavixLogo;
