interface BrandMarkProps {
  variant?: 'light' | 'dark';
  className?: string;
}

/**
 * Clean vector rendering inspired by the official Sekata Creative logo:
 * exact deep navy (#082E62) / white wordmark + lime (#A8CC3E) orbital swooshes & 4-point sparkles.
 */
export function BrandMark({ variant = 'light', className = 'h-9' }: BrandMarkProps) {
  const wordColor = variant === 'light' ? '#FFFFFF' : '#082E62';
  const accentColor = '#A8CC3E';

  return (
    <svg
      viewBox="0 0 218 76"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="Sekata Creative"
      role="img"
    >
      {/* Left orbital crescent */}
      <path
        d="M52 10C22 10 4 21 6 33C8 43 22 48 39 49C25 45 14 39 14 31C14 21 29 14 52 10Z"
        fill={accentColor}
      />
      {/* Left 4-point sparkle */}
      <path
        d="M39 38L41 47L50 49L41 51L39 60L37 51L28 49L37 47L39 38Z"
        fill={accentColor}
      />
      {/* Right orbital crescent */}
      <path
        d="M166 66C196 66 214 55 212 43C210 33 196 28 179 27C193 31 204 37 204 45C204 55 189 62 166 66Z"
        fill={accentColor}
      />
      {/* Right 4-point sparkle */}
      <path
        d="M179 16L181 25L190 27L181 29L179 38L177 29L168 27L177 25L179 16Z"
        fill={accentColor}
      />
      {/* Wordmark */}
      <text
        x="109"
        y="36"
        textAnchor="middle"
        fill={wordColor}
        fontFamily="Manrope, Inter, sans-serif"
        fontWeight="700"
        fontSize="27"
        letterSpacing="-0.04em"
      >
        sekata
      </text>
      <text
        x="109"
        y="61"
        textAnchor="middle"
        fill={wordColor}
        fontFamily="Manrope, Inter, sans-serif"
        fontWeight="700"
        fontSize="27"
        letterSpacing="-0.04em"
      >
        creative
      </text>
    </svg>
  );
}
