/**
 * Bespoke EnglishCoach "Hành Trình Vũ Trụ" (Cosmos Starpath) SVG Icon & Emblem Library
 * 100% original brand artwork: Rocket Emblem, 6 Illustrated Planets, Companion Spacecraft,
 * and Custom Duotone Navigation / Lesson Node Icons.
 */

export function CosmosBrandMark({ size = 38, className = '' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="ec-brand-bg" x1="8" y1="6" x2="58" y2="58" gradientUnits="userSpaceOnUse">
          <stop stopColor="#1D4ED8" />
          <stop offset="1" stopColor="#7C3AED" />
        </linearGradient>
        <linearGradient id="ec-flame" x1="20" y1="44" x2="12" y2="54" gradientUnits="userSpaceOnUse">
          <stop stopColor="#FDE047" />
          <stop offset="1" stopColor="#F97316" />
        </linearGradient>
      </defs>
      <rect x="4" y="4" width="56" height="56" rx="18" fill="url(#ec-brand-bg)" />
      {/* Orbit Ring */}
      <ellipse
        cx="32"
        cy="34"
        rx="23"
        ry="9"
        transform="rotate(-24 32 34)"
        stroke="#93C5FD"
        strokeOpacity="0.55"
        strokeWidth="2.4"
      />
      {/* Sparkle stars */}
      <path d="M16 18L17.6 21.4L21 23L17.6 24.6L16 28L14.4 24.6L11 23L14.4 21.4L16 18Z" fill="#FDE047" />
      <circle cx="49" cy="45" r="2.2" fill="#E9D5FF" />
      {/* Rocket Exhaust */}
      <path d="M23 41C17 43 14 48 14 51C17 51 22 48 24 43L23 41Z" fill="url(#ec-flame)" />
      {/* Rocket Body */}
      <path
        d="M46 18C38 18 30 23 24 31L22 39L30 41C38 35 45 27 46 18Z"
        fill="#FFFFFF"
      />
      {/* Rocket Fins */}
      <path d="M24 31L17 33L21 39L24 31Z" fill="#38BDF8" />
      <path d="M30 41L29 48L35 43L30 41Z" fill="#38BDF8" />
      {/* Rocket Nose Tip */}
      <path d="M46 18C42.5 18 39.2 19.1 36.2 21L43 27.8C44.9 24.8 46 21.5 46 18Z" fill="#F59E0B" />
      {/* Cabin Window */}
      <circle cx="34.5" cy="29.5" r="4.2" fill="#1D4ED8" stroke="#BFDBFE" strokeWidth="2" />
    </svg>
  );
}

/**
 * 6 Distinct Illustrated SVG Planets (one per Stage: A1 -> A2 -> B1 -> B2 -> IT -> C1)
 */
export function PlanetEmblem({ planetKey = 'origin', size = 44, locked = false, className = '' }) {
  const filterClass = locked ? 'grayscale opacity-65' : '';

  if (planetKey === 'aqua') {
    // Stage 2 (A2): Hành Tinh Đại Dương
    return (
      <svg width={size} height={size} viewBox="0 0 64 64" fill="none" className={`${filterClass} ${className}`} aria-hidden="true">
        <defs>
          <linearGradient id="pl-aqua" x1="12" y1="10" x2="54" y2="54" gradientUnits="userSpaceOnUse">
            <stop stopColor="#22D3EE" />
            <stop offset="1" stopColor="#0369A1" />
          </linearGradient>
        </defs>
        <circle cx="32" cy="32" r="22" fill="url(#pl-aqua)" />
        <path d="M12 29C19 25 27 32 36 28C43 25 49 27 53 31" stroke="#E0F2FE" strokeWidth="4" strokeLinecap="round" strokeOpacity="0.65" />
        <path d="M15 40C23 37 31 43 42 39C46 37.5 49 38 51 39" stroke="#67E8F9" strokeWidth="3.5" strokeLinecap="round" strokeOpacity="0.55" />
        <circle cx="24" cy="22" r="4" fill="#FFFFFF" fillOpacity="0.32" />
        <circle cx="52" cy="15" r="3.5" fill="#FDE047" />
      </svg>
    );
  }

  if (planetKey === 'nebula') {
    // Stage 3 (B1): Hành Tinh Tinh Vân (Ringed Violet)
    return (
      <svg width={size} height={size} viewBox="0 0 64 64" fill="none" className={`${filterClass} ${className}`} aria-hidden="true">
        <defs>
          <linearGradient id="pl-nebula" x1="14" y1="12" x2="50" y2="52" gradientUnits="userSpaceOnUse">
            <stop stopColor="#A78BFA" />
            <stop offset="1" stopColor="#5B21B6" />
          </linearGradient>
        </defs>
        <ellipse cx="32" cy="34" rx="28" ry="8.5" transform="rotate(-18 32 34)" stroke="#FDE047" strokeWidth="4" strokeOpacity="0.8" />
        <circle cx="32" cy="32" r="18" fill="url(#pl-nebula)" />
        <path d="M16 37C25 35 37 30 48 25" stroke="#DDD6FE" strokeWidth="3.5" strokeLinecap="round" strokeOpacity="0.45" />
        <path d="M8 42C17 44 43 36 57 25" stroke="#F59E0B" strokeWidth="3.5" strokeLinecap="round" />
        <circle cx="25" cy="23" r="3.5" fill="#FFFFFF" fillOpacity="0.35" />
      </svg>
    );
  }

  if (planetKey === 'solar') {
    // Stage 4 (B2): Hành Tinh Vành Đai (Golden Solar Ring)
    return (
      <svg width={size} height={size} viewBox="0 0 64 64" fill="none" className={`${filterClass} ${className}`} aria-hidden="true">
        <defs>
          <linearGradient id="pl-solar" x1="12" y1="12" x2="52" y2="52" gradientUnits="userSpaceOnUse">
            <stop stopColor="#FBBF24" />
            <stop offset="1" stopColor="#EA580C" />
          </linearGradient>
        </defs>
        <ellipse cx="32" cy="32" rx="28" ry="10" transform="rotate(20 32 32)" stroke="#38BDF8" strokeWidth="3.5" />
        <circle cx="32" cy="32" r="18" fill="url(#pl-solar)" />
        <path d="M17 28H47" stroke="#FEF3C7" strokeWidth="3" strokeOpacity="0.45" strokeLinecap="round" />
        <path d="M20 38H44" stroke="#9A3412" strokeWidth="3" strokeOpacity="0.28" strokeLinecap="round" />
        <path d="M8 22C19 32 41 40 56 42" stroke="#0EA5E9" strokeWidth="3.5" strokeLinecap="round" />
        <circle cx="25" cy="23" r="3.2" fill="#FFFFFF" fillOpacity="0.4" />
      </svg>
    );
  }

  if (planetKey === 'cyber') {
    // Stage 5 (IT): Trạm Không Gian IT (Orbital Tech Station)
    return (
      <svg width={size} height={size} viewBox="0 0 64 64" fill="none" className={`${filterClass} ${className}`} aria-hidden="true">
        <defs>
          <linearGradient id="pl-cyber" x1="14" y1="10" x2="50" y2="54" gradientUnits="userSpaceOnUse">
            <stop stopColor="#14B8A6" />
            <stop offset="1" stopColor="#0F766E" />
          </linearGradient>
        </defs>
        {/* Solar Panels */}
        <rect x="4" y="25" width="14" height="14" rx="3" fill="#0EA5E9" stroke="#BAE6FD" strokeWidth="2" />
        <rect x="46" y="25" width="14" height="14" rx="3" fill="#0EA5E9" stroke="#BAE6FD" strokeWidth="2" />
        <line x1="18" y1="32" x2="46" y2="32" stroke="#64748B" strokeWidth="4" />
        {/* Hexagonal Station Core */}
        <path d="M32 12L46 20V44L32 52L18 44V20L32 12Z" fill="url(#pl-cyber)" stroke="#99F6E4" strokeWidth="2.5" />
        {/* Code Brackets inside Core */}
        <path d="M28 27L23.5 32L28 37" stroke="#FFFFFF" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M36 27L40.5 32L36 37" stroke="#FDE047" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }

  if (planetKey === 'apex') {
    // Stage 6 (C1): Thiên Hà Đỉnh Cao (Spiral Galaxy)
    return (
      <svg width={size} height={size} viewBox="0 0 64 64" fill="none" className={`${filterClass} ${className}`} aria-hidden="true">
        <defs>
          <radialGradient id="pl-apex" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(32 32) rotate(45) scale(26)">
            <stop stopColor="#FDE047" />
            <stop offset="0.45" stopColor="#7C3AED" />
            <stop offset="1" stopColor="#1E1B4B" />
          </radialGradient>
        </defs>
        <circle cx="32" cy="32" r="23" fill="url(#pl-apex)" />
        <path d="M15 32C15 21 26 16 35 19C45 22 49 33 43 42" stroke="#E9D5FF" strokeWidth="3" strokeLinecap="round" />
        <path d="M49 32C49 43 38 48 29 45C19 42 15 31 21 22" stroke="#93C5FD" strokeWidth="3" strokeLinecap="round" />
        <path d="M32 21L34.4 28.6L42 31L34.4 33.4L32 41L29.6 33.4L22 31L29.6 28.6L32 21Z" fill="#FEF08A" />
      </svg>
    );
  }

  // Stage 1 (A1 — Default): Hành Tinh Khởi Nguyên (Cobalt Origin World)
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" className={`${filterClass} ${className}`} aria-hidden="true">
      <defs>
        <linearGradient id="pl-origin" x1="12" y1="10" x2="54" y2="54" gradientUnits="userSpaceOnUse">
          <stop stopColor="#3B82F6" />
          <stop offset="1" stopColor="#1D4ED8" />
        </linearGradient>
      </defs>
      <circle cx="32" cy="32" r="22" fill="url(#pl-origin)" />
      {/* Landmasses */}
      <path d="M18 24C23 20 30 22 31 27C32 32 25 36 19 34C14 32 14 27 18 24Z" fill="#34D399" fillOpacity="0.85" />
      <path d="M36 33C41 30 48 33 49 39C49 44 42 47 37 44C33 42 33 36 36 33Z" fill="#34D399" fillOpacity="0.85" />
      <circle cx="24" cy="20" r="3.5" fill="#FFFFFF" fillOpacity="0.35" />
      {/* Orbiting Mini Moon */}
      <circle cx="52" cy="16" r="5" fill="#FDE047" stroke="#FFFFFF" strokeWidth="2" />
    </svg>
  );
}

/**
 * Original EnglishCoach Spacecraft / Explorer Companion (Replaces Owl completely)
 * Variants: 'launch' | 'orbit' | 'trophy' | 'scan'
 */
export function RocketCompanion({ size = 84, variant = 'launch', className = '' }) {
  const hullAccent =
    variant === 'trophy'
      ? '#F59E0B'
      : variant === 'orbit'
      ? '#7C3AED'
      : variant === 'scan'
      ? '#0891B2'
      : '#1D4ED8';

  const finColor =
    variant === 'trophy'
      ? '#D97706'
      : variant === 'orbit'
      ? '#5B21B6'
      : variant === 'scan'
      ? '#0E7490'
      : '#2563EB';

  return (
    <svg width={size} height={size} viewBox="0 0 120 120" fill="none" className={className} aria-hidden="true">
      {/* Subtle orbital halo */}
      <circle cx="60" cy="60" r="46" fill={hullAccent} fillOpacity="0.08" />
      <ellipse cx="60" cy="106" rx="28" ry="6" fill="#E2E8F0" />

      {/* Decorative twinkling stars */}
      <path d="M22 28L24.2 33.8L30 36L24.2 38.2L22 44L19.8 38.2L14 36L19.8 33.8L22 28Z" fill="#F59E0B" />
      <circle cx="98" cy="30" r="4" fill="#A78BFA" />
      <circle cx="102" cy="76" r="3" fill="#38BDF8" />

      {/* Thruster Flame */}
      <path d="M51 86C51 96 56 102 60 104C64 102 69 96 69 86H51Z" fill="#F97316" />
      <path d="M55 86C55 93 58 97 60 99C62 97 65 93 65 86H55Z" fill="#FDE047" />

      {/* Left & Right Wings */}
      <path d="M39 62L24 79C23 81 24.5 84 27 84H42V62H39Z" fill={finColor} />
      <path d="M81 62L96 79C97 81 95.5 84 93 84H78V62H81Z" fill={finColor} />

      {/* Main Sleek Rocket Hull */}
      <path
        d="M60 14C44 26 39 46 39 74C39 80 43 85 49 85H71C77 85 81 80 81 74C81 46 76 26 60 14Z"
        fill="#FFFFFF"
        stroke="#CBD5E1"
        strokeWidth="3"
      />

      {/* Nose Cone */}
      <path d="M60 14C52 20 46.8 28.5 43.8 38H76.2C73.2 28.5 68 20 60 14Z" fill={hullAccent} />

      {/* Stripe */}
      <rect x="42" y="75" width="36" height="6" rx="3" fill={hullAccent} fillOpacity="0.22" />

      {/* Window Frame */}
      <circle cx="60" cy="54" r="13" fill="#E0F2FE" stroke={hullAccent} strokeWidth="4" />
      {/* Window Reflection */}
      <path d="M54 49C56 46.5 60 46 63 47.5" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />

      {/* Optional Trophy Star Halo */}
      {variant === 'trophy' && (
        <path d="M60 46L62.2 51.2L68 51.8L63.6 55.6L64.9 61.2L60 58.2L55.1 61.2L56.4 55.6L52 51.8L57.8 51.2L60 46Z" fill="#F59E0B" />
      )}
    </svg>
  );
}

// ==================== BESPOKE DUOTONE NAVIGATION & NODE ICONS ====================

export function NavStarpathIcon({ size = 20, className = '' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path d="M5 19C5 14 19 14 19 9C19 6.5 16.5 5 14 5" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeDasharray="3 3" />
      <circle cx="5" cy="19" r="3" fill="currentColor" />
      <circle cx="12" cy="14" r="2.6" fill="currentColor" fillOpacity="0.65" />
      <path d="M16 2.5L17.1 5.4L20 6.5L17.1 7.6L16 10.5L14.9 7.6L12 6.5L14.9 5.4L16 2.5Z" fill="#FDE047" />
    </svg>
  );
}

export function NavTrainingIcon({ size = 20, className = '' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <rect x="3" y="13" width="3.5" height="8" rx="1.5" fill="currentColor" fillOpacity="0.55" />
      <rect x="8" y="9.5" width="3.5" height="11.5" rx="1.5" fill="currentColor" fillOpacity="0.75" />
      <rect x="13" y="6" width="3.5" height="15" rx="1.5" fill="currentColor" />
      <path d="M19.5 3L20.5 5.5L23 6.5L20.5 7.5L19.5 10L18.5 7.5L16 6.5L18.5 5.5L19.5 3Z" fill="#FDE047" />
    </svg>
  );
}

export function NavRadarIcon({ size = 20, className = '' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="2.2" strokeOpacity="0.45" />
      <circle cx="12" cy="12" r="5" stroke="currentColor" strokeWidth="2.2" />
      <path d="M12 12L18 6" stroke="#FDE047" strokeWidth="2.4" strokeLinecap="round" />
      <circle cx="12" cy="12" r="2.2" fill="currentColor" />
    </svg>
  );
}

export function NavCoursesIcon({ size = 20, className = '' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <rect x="3" y="4.5" width="18" height="13" rx="3.5" fill="currentColor" fillOpacity="0.28" stroke="currentColor" strokeWidth="2" />
      <path d="M10 8.5L15 11L10 13.5V8.5Z" fill="#FFFFFF" />
      <path d="M8 20.5H16" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
}

export function NavLibraryIcon({ size = 20, className = '' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <rect x="3" y="3" width="7.5" height="7.5" rx="2.2" fill="currentColor" />
      <rect x="13.5" y="3" width="7.5" height="7.5" rx="2.2" fill="#FDE047" />
      <rect x="3" y="13.5" width="7.5" height="7.5" rx="2.2" fill="currentColor" fillOpacity="0.65" />
      <rect x="13.5" y="13.5" width="7.5" height="7.5" rx="2.2" fill="currentColor" />
    </svg>
  );
}

// Bespoke Starpath Lesson Node Icons (32px crisp white/duotone on 3D circular orbs)
export function NodeVocabIcon({ size = 30, className = '' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
      <path d="M5 8.5C5 7.4 5.9 6.5 7 6.5H13.5C15 6.5 16 7.5 16 9V25C16 23.8 14.8 23 13.5 23H7C5.9 23 5 22.1 5 21V8.5Z" fill="currentColor" fillOpacity="0.92" />
      <path d="M27 8.5C27 7.4 26.1 6.5 25 6.5H18.5C17 6.5 16 7.5 16 9V25C16 23.8 17.2 23 18.5 23H25C26.1 23 27 22.1 27 21V8.5Z" fill="currentColor" fillOpacity="0.62" />
      <path d="M22.5 9.5L23.3 11.7L25.5 12.5L23.3 13.3L22.5 15.5L21.7 13.3L19.5 12.5L21.7 11.7L22.5 9.5Z" fill="#FEF08A" />
    </svg>
  );
}

export function NodeGrammarIcon({ size = 30, className = '' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
      <ellipse cx="16" cy="16" rx="11" ry="5" transform="rotate(-32 16 16)" stroke="currentColor" strokeWidth="2.8" />
      <ellipse cx="16" cy="16" rx="11" ry="5" transform="rotate(32 16 16)" stroke="currentColor" strokeWidth="2.8" strokeOpacity="0.65" />
      <circle cx="16" cy="16" r="3.6" fill="#FEF08A" />
    </svg>
  );
}

export function NodeListeningIcon({ size = 30, className = '' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
      <path d="M6 17C6 11.5 10.5 7 16 7C21.5 7 26 11.5 26 17" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
      <rect x="4.5" y="15.5" width="5" height="9" rx="2.5" fill="currentColor" />
      <rect x="22.5" y="15.5" width="5" height="9" rx="2.5" fill="currentColor" />
      <path d="M12.5 19V16M16 21V14M19.5 19V16" stroke="#FEF08A" strokeWidth="2.4" strokeLinecap="round" />
    </svg>
  );
}

export function NodeSpeakingIcon({ size = 30, className = '' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
      <rect x="12" y="5" width="8" height="13" rx="4" fill="currentColor" />
      <path d="M8.5 15.5C8.5 19.6 11.8 23 16 23C20.2 23 23.5 19.6 23.5 15.5" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" />
      <path d="M16 23V27M12.5 27H19.5" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" />
      <path d="M25 9.5C26.8 11 26.8 14 25 15.5" stroke="#FEF08A" strokeWidth="2.4" strokeLinecap="round" />
    </svg>
  );
}

export function NodeTechIcon({ size = 30, className = '' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
      <rect x="5" y="6" width="22" height="20" rx="5" fill="currentColor" fillOpacity="0.25" stroke="currentColor" strokeWidth="2.6" />
      <path d="M12.5 12.5L9 16L12.5 19.5" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M19.5 12.5L23 16L19.5 19.5" stroke="#FEF08A" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M17 11.5L15 20.5" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
    </svg>
  );
}

export function NodeMilestoneIcon({ size = 34, className = '' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
      <circle cx="18" cy="16" r="11" fill="currentColor" fillOpacity="0.28" stroke="currentColor" strokeWidth="2.5" />
      <path d="M18 8.5L20.3 13.7L26 14.3L21.7 18.1L23 23.7L18 20.8L13 23.7L14.3 18.1L10 14.3L15.7 13.7L18 8.5Z" fill="#FEF08A" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M13 27L11 33L18 29.5L25 33L23 27" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

// Bespoke Status Icons (Comet Streak, Star Energy XP, Orbit Rank)
export function CometStreakIcon({ size = 20, className = '' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path d="M13.5 2.5C15 6 19.5 8 19.5 13.5C19.5 17.9 16.1 21.5 12 21.5C7.9 21.5 4.5 17.9 4.5 13.5C4.5 10.6 6.2 8.2 8 6.5C8 9 9.6 10 10.5 9.5C10.2 6.8 11.6 4.2 13.5 2.5Z" fill="#F97316" />
      <path d="M12.2 11C13.8 12.6 15 14.1 15 16C15 17.8 13.6 19.2 12 19.2C10.4 19.2 9 17.8 9 16C9 14.4 10.3 12.8 12.2 11Z" fill="#FDE047" />
    </svg>
  );
}

export function StarEnergyIcon({ size = 20, className = '' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path d="M12 2L14.7 9.3L22 12L14.7 14.7L12 22L9.3 14.7L2 12L9.3 9.3L12 2Z" fill="#F59E0B" />
      <circle cx="12" cy="12" r="3" fill="#FEF08A" />
    </svg>
  );
}

export function RankOrbitIcon({ size = 20, className = '' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(-22 12 12)" stroke="#7C3AED" strokeWidth="2.2" />
      <circle cx="12" cy="12" r="5.5" fill="#1D4ED8" />
      <circle cx="10.2" cy="10.2" r="1.5" fill="#93C5FD" />
    </svg>
  );
}
