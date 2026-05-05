const ZavixLogo = ({ className = "" }: { className?: string }) => (
  <svg
    viewBox="0 0 220 60"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-label="Zavix Technologies"
  >
    {/* Circle */}
    <circle cx="30" cy="30" r="28" stroke="url(#circleGrad)" strokeWidth="3.5" fill="none" />

    {/* Z shape */}
    <path
      d="M16 19h20L16 41h20"
      stroke="url(#zGrad)"
      strokeWidth="3.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
    />

    {/* Swoosh */}
    <path
      d="M8 38 Q30 10 52 22"
      stroke="url(#swooshGrad)"
      strokeWidth="2.5"
      strokeLinecap="round"
      fill="none"
      opacity="0.6"
    />

    {/* ZAVIX wordmark */}
    <text
      x="70"
      y="35"
      fontFamily="'Inter', 'Helvetica Neue', sans-serif"
      fontWeight="700"
      fontSize="22"
      letterSpacing="2"
      fill="currentColor"
      className="text-foreground"
    >
      ZAVIX
    </text>

    {/* TECHNOLOGIES */}
    <text
      x="71"
      y="49"
      fontFamily="'Inter', 'Helvetica Neue', sans-serif"
      fontWeight="500"
      fontSize="9.5"
      letterSpacing="3.5"
      fill="currentColor"
      className="text-muted-foreground"
      opacity="0.7"
    >
      TECHNOLOGIES
    </text>

    <defs>
      <linearGradient id="circleGrad" x1="2" y1="2" x2="58" y2="58" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#7eb8d4" />
        <stop offset="100%" stopColor="#5a9ab8" />
      </linearGradient>
      <linearGradient id="zGrad" x1="14" y1="19" x2="36" y2="41" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#a8d4e8" />
        <stop offset="100%" stopColor="#5a9ab8" />
      </linearGradient>
      <linearGradient id="swooshGrad" x1="8" y1="38" x2="52" y2="22" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#7eb8d4" />
        <stop offset="100%" stopColor="#a8d4e8" />
      </linearGradient>
    </defs>
  </svg>
);

export default ZavixLogo;
