import React from 'react';

type IconProps = React.SVGProps<SVGSVGElement>;

function IconBase({ children, ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.7}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      {children}
    </svg>
  );
}

export function IconHotel(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M4 20V6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v14" />
      <path d="M9 20v-6h6v6" />
      <path d="M8 8h2M14 8h2M8 11h2M14 11h2" />
    </IconBase>
  );
}

export function IconNuraMark(props: IconProps) {
  const gradientId = React.useId();
  const baseStyle = {
    '--logo-primary': 'var(--brand-600)',
    '--logo-accent': 'var(--brand-200)',
    '--logo-accent-strong': 'var(--brand-700)',
  } as React.CSSProperties;

  return (
    <svg
      viewBox="0 0 120 80"
      aria-hidden="true"
      focusable="false"
      {...props}
      style={{ ...baseStyle, ...(props.style || {}) }}
    >
      <defs>
        <radialGradient id={gradientId} cx="50%" cy="40%" r="60%">
          <stop offset="0%" stopColor="var(--logo-accent)" />
          <stop offset="100%" stopColor="var(--logo-accent-strong)" />
        </radialGradient>
      </defs>
      <path
        d="M8 40L36 8h36L44 40l28 32H36L8 40z"
        fill="var(--logo-primary)"
      />
      <path
        d="M112 40L84 8H72l28 32-28 32h12l28-32z"
        fill="var(--logo-primary)"
      />
      <path
        d="M60 22c2.8 7.8 7.2 12.2 15 15-7.8 2.8-12.2 7.2-15 15-2.8-7.8-7.2-12.2-15-15 7.8-2.8 12.2-7.2 15-15z"
        fill={`url(#${gradientId})`}
      />
    </svg>
  );
}

export function IconDashboard(props: IconProps) {
  return (
    <IconBase {...props}>
      <rect x="3" y="3" width="8" height="8" rx="2" />
      <rect x="13" y="3" width="8" height="8" rx="2" />
      <rect x="3" y="13" width="8" height="8" rx="2" />
      <rect x="13" y="13" width="8" height="8" rx="2" />
    </IconBase>
  );
}

export function IconRoom(props: IconProps) {
  return (
    <IconBase {...props}>
      <rect x="3" y="10" width="18" height="8" rx="2" />
      <path d="M5 10V7a2 2 0 0 1 2-2h5a2 2 0 0 1 2 2v3" />
      <path d="M3 18v2M21 18v2" />
    </IconBase>
  );
}

export function IconCalendar(props: IconProps) {
  return (
    <IconBase {...props}>
      <rect x="3" y="5" width="18" height="16" rx="2" />
      <path d="M8 3v4M16 3v4M3 9h18" />
    </IconBase>
  );
}

export function IconGuests(props: IconProps) {
  return (
    <IconBase {...props}>
      <circle cx="9" cy="8" r="3" />
      <path d="M3 19a6 6 0 0 1 12 0" />
      <circle cx="17" cy="9" r="2.5" />
      <path d="M14.5 19a4.5 4.5 0 0 1 6 0" />
    </IconBase>
  );
}

export function IconStaff(props: IconProps) {
  return (
    <IconBase {...props}>
      <rect x="4" y="4" width="16" height="16" rx="3" />
      <circle cx="12" cy="10" r="2.5" />
      <path d="M7 18a5 5 0 0 1 10 0" />
    </IconBase>
  );
}

export function IconReports(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M4 19h16" />
      <rect x="6" y="10" width="3" height="7" rx="1" />
      <rect x="11" y="6" width="3" height="11" rx="1" />
      <rect x="16" y="12" width="3" height="5" rx="1" />
    </IconBase>
  );
}

export function IconReceipt(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M6 3h12a2 2 0 0 1 2 2v14l-3-2-3 2-3-2-3 2-3-2V5a2 2 0 0 1 2-2z" />
      <path d="M9 7h6M9 11h6M9 15h4" />
    </IconBase>
  );
}

export function IconBell(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M6 16h12l-1.2-2.1a4.5 4.5 0 0 1-.8-2.6V9a5 5 0 1 0-10 0v2.3c0 .9-.3 1.8-.8 2.6L6 16z" />
      <path d="M10 19a2 2 0 0 0 4 0" />
    </IconBase>
  );
}

export function IconSun(props: IconProps) {
  return (
    <IconBase {...props}>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 3v2M12 19v2M4.5 4.5l1.5 1.5M18 18l1.5 1.5M3 12h2M19 12h2M4.5 19.5l1.5-1.5M18 6l1.5-1.5" />
    </IconBase>
  );
}

export function IconMoon(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M21 12.6A8.5 8.5 0 1 1 11.4 3a7 7 0 0 0 9.6 9.6z" />
    </IconBase>
  );
}

export function IconLogout(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M10 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h4" />
      <path d="M14 7l4 5-4 5" />
      <path d="M18 12H10" />
    </IconBase>
  );
}

export function IconMenu(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M4 6h16M4 12h16M4 18h16" />
    </IconBase>
  );
}

export function IconSettings(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M12 9.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5z" />
      <path d="M19.4 15a1 1 0 0 0 .2 1.1l.1.1a2 2 0 0 1-2.8 2.8l-.1-.1a1 1 0 0 0-1.1-.2 1 1 0 0 0-.6.9V20a2 2 0 0 1-4 0v-.2a1 1 0 0 0-.6-.9 1 1 0 0 0-1.1.2l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1 1 0 0 0 .2-1.1 1 1 0 0 0-.9-.6H4a2 2 0 0 1 0-4h.2a1 1 0 0 0 .9-.6 1 1 0 0 0-.2-1.1l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1 1 0 0 0 1.1.2 1 1 0 0 0 .6-.9V4a2 2 0 0 1 4 0v.2a1 1 0 0 0 .6.9 1 1 0 0 0 1.1-.2l.1-.1a2 2 0 0 1 2.8 2.8l-.1.1a1 1 0 0 0-.2 1.1 1 1 0 0 0 .9.6H20a2 2 0 0 1 0 4h-.2a1 1 0 0 0-.9.6z" />
    </IconBase>
  );
}

export function IconSearch(props: IconProps) {
  return (
    <IconBase {...props}>
      <circle cx="11" cy="11" r="6.5" />
      <path d="M20 20l-3.5-3.5" />
    </IconBase>
  );
}

export function IconPrinter(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M6 9V2h12v7" />
      <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
      <rect x="6" y="14" width="12" height="8" rx="2" />
    </IconBase>
  );
}

export function IconFilter(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M4 6h16" />
      <path d="M7 12h10" />
      <path d="M10 18h4" />
    </IconBase>
  );
}

export function IconRefresh(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M20 12a8 8 0 1 1-2.3-5.6" />
      <path d="M20 4v6h-6" />
    </IconBase>
  );
}

export function IconList(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M8 6h12M8 12h12M8 18h12" />
      <circle cx="5" cy="6" r="1.5" />
      <circle cx="5" cy="12" r="1.5" />
      <circle cx="5" cy="18" r="1.5" />
    </IconBase>
  );
}

export function IconGrid(props: IconProps) {
  return (
    <IconBase {...props}>
      <rect x="4" y="4" width="7" height="7" rx="1.5" />
      <rect x="13" y="4" width="7" height="7" rx="1.5" />
      <rect x="4" y="13" width="7" height="7" rx="1.5" />
      <rect x="13" y="13" width="7" height="7" rx="1.5" />
    </IconBase>
  );
}

export function IconArrowUpDown(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M8 17l3 3 3-3" />
      <path d="M11 20V4" />
      <path d="M16 7l3-3 3 3" />
      <path d="M19 4v16" />
    </IconBase>
  );
}

export function IconChevronLeft(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M15 6l-6 6 6 6" />
    </IconBase>
  );
}

export function IconPlus(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M12 5v14M5 12h14" />
    </IconBase>
  );
}

export function IconWrench(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M14.5 6.5a3.5 3.5 0 0 0-4.8 4.8l-5.2 5.2a2 2 0 1 0 2.8 2.8l5.2-5.2a3.5 3.5 0 0 0 4.8-4.8L15 11l-2-2 1.5-2.5z" />
    </IconBase>
  );
}

export function IconCheckIn(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M4 12h10" />
      <path d="M10 8l4 4-4 4" />
      <rect x="16" y="5" width="4" height="14" rx="1.5" />
    </IconBase>
  );
}

export function IconCheckOut(props: IconProps) {
  return (
    <IconBase {...props}>
      <rect x="4" y="5" width="4" height="14" rx="1.5" />
      <path d="M10 12h10" />
      <path d="M14 8l4 4-4 4" />
    </IconBase>
  );
}

export function IconTrash(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M4 7h16" />
      <path d="M9 7V5h6v2" />
      <rect x="6" y="7" width="12" height="13" rx="2" />
      <path d="M10 11v5M14 11v5" />
    </IconBase>
  );
}

export function IconInfo(props: IconProps) {
  return (
    <IconBase {...props}>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 10v6M12 7h.01" />
    </IconBase>
  );
}

export function IconPhone(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M6.5 5.5l2.2 1.4-.9 2.1a12 12 0 0 0 5.2 5.2l2.1-.9 1.4 2.2-1.4 2.1a2 2 0 0 1-2.2.8A15 15 0 0 1 4.9 8.9a2 2 0 0 1 .8-2.2l.8-1.2z" />
    </IconBase>
  );
}

export function IconMail(props: IconProps) {
  return (
    <IconBase {...props}>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="M3 7l9 6 9-6" />
    </IconBase>
  );
}

export function IconFlag(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M5 3v18" />
      <path d="M7 5h10l-2 3 2 3H7z" />
    </IconBase>
  );
}

export function IconStar(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M12 3l2.4 5 5.6.8-4 3.8.9 5.7-4.9-2.6-4.9 2.6.9-5.7-4-3.8 5.6-.8L12 3z" />
    </IconBase>
  );
}

export function IconSpark(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M12 3l1.6 4.1L18 9l-4.4 1.9L12 15l-1.6-4.1L6 9l4.4-1.9L12 3z" />
      <path d="M5 15l.8 2L8 18l-2.2.9L5 21l-.8-2L2 18l2.2-.9L5 15z" />
    </IconBase>
  );
}
