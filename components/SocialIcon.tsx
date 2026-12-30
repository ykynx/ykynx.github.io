import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement>;

export function SocialIcon({ platform, ...props }: { platform: string } & IconProps) {
  const key = platform.toLowerCase();
  const shared = {
    viewBox: "0 0 24 24",
    fill: "currentColor",
    "aria-hidden": true as const,
    ...props,
  };

  if (key === "github") {
    return (
      <svg {...shared}>
        <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.56v-2.17c-3.2.7-3.88-1.36-3.88-1.36-.52-1.33-1.28-1.68-1.28-1.68-1.05-.72.08-.71.08-.71 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.23-1.28-5.23-5.7 0-1.26.45-2.29 1.19-3.1-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.18 1.18a11.1 11.1 0 0 1 5.8 0c2.21-1.49 3.18-1.18 3.18-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.84 1.19 3.1 0 4.43-2.69 5.41-5.25 5.69.41.35.78 1.05.78 2.12v3.14c0 .31.21.68.8.56A11.5 11.5 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
      </svg>
    );
  }

  if (key === "youtube") {
    return (
      <svg {...shared}>
        <path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2 31.3 31.3 0 0 0 0 12a31.3 31.3 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1A31.3 31.3 0 0 0 24 12a31.3 31.3 0 0 0-.5-5.8ZM9.6 15.6V8.4l6.3 3.6-6.3 3.6Z" />
      </svg>
    );
  }

  if (key === "twitch") {
    return (
      <svg {...shared}>
        <path d="M11.571 4.714h1.715v5.143H11.57zm4.715 0H18v5.143h-1.714zM6 0L1.714 4.286v15.428h5.143V24l4.286-4.286h3.428L22.286 12V0zm14.571 11.143l-3.428 3.428h-3.429l-3 3v-3H6.857V1.714h13.714z" />
      </svg>
    );
  }

  if (key === "x") {
    return (
      <svg {...shared}>
        <path d="M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932Zm-1.291 19.491h2.039L6.486 3.24H4.298Z" />
      </svg>
    );
  }

  if (key === "instagram") {
    return (
      <svg {...shared} fill="none" stroke="currentColor" strokeWidth="1.8">
        <rect x="2.5" y="2.5" width="19" height="19" rx="5.5" />
        <circle cx="12" cy="12" r="4.4" />
        <circle cx="17.7" cy="6.4" r="1.1" fill="currentColor" stroke="none" />
      </svg>
    );
  }

  if (key === "discord") {
    return (
      <svg {...shared} fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round">
        <path d="M7.1 6.2c-2.3 1.4-3.8 4.7-4.1 9.7-.1 1.7 1.8 2.8 3.2 1.8l2.6-1.7h6.4l2.6 1.7c1.4 1 3.3-.1 3.2-1.8-.3-5-1.8-8.3-4.1-9.7-1.6.6-3.2.9-4.9.9s-3.3-.3-4.9-.9Z" />
        <path d="M8.5 12h3M10 10.5v3" />
        <circle cx="15" cy="11.5" r=".7" fill="currentColor" stroke="none" />
        <circle cx="17.5" cy="13.8" r=".7" fill="currentColor" stroke="none" />
      </svg>
    );
  }

  if (key === "tiktok") {
    return (
      <svg {...shared}>
        <path d="M16.2 3h3.1c.2 2.4 1.8 4.2 4.2 4.5v3.2a8.1 8.1 0 0 1-4.1-1.2v6.1a6.6 6.6 0 1 1-6.6-6.6c.5 0 1 .1 1.5.2v3.5a3.1 3.1 0 1 0 1.9 2.9V3Z" transform="translate(-2.4 -1.2) scale(.92)" />
      </svg>
    );
  }

  if (key === "linkedin") {
    return (
      <svg {...shared}>
        <path d="M20.45 20.45h-3.55v-5.57c0-1.33-.03-3.04-1.85-3.04-1.86 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.47-.9 1.63-1.85 3.36-1.85 3.6 0 4.27 2.37 4.27 5.45v6.29ZM5.34 7.43a2.06 2.06 0 1 1 0-4.12 2.06 2.06 0 0 1 0 4.12ZM7.12 20.45H3.55V9h3.57v11.45Z" />
      </svg>
    );
  }

  if (key === "website") {
    return (
      <svg {...shared} fill="none" stroke="currentColor" strokeWidth="1.6">
        <circle cx="12" cy="12" r="9.2" />
        <ellipse cx="12" cy="12" rx="4" ry="9.2" />
        <path d="M3.2 12h17.6" />
      </svg>
    );
  }

  return (
    <svg {...shared} fill="none" stroke="currentColor" strokeWidth="1.7">
      <path d="M10.2 13.8a4 4 0 0 0 5.66 0l3-3a4 4 0 0 0-5.66-5.66l-1.2 1.2" />
      <path d="M13.8 10.2a4 4 0 0 0-5.66 0l-3 3a4 4 0 0 0 5.66 5.66l1.2-1.2" />
    </svg>
  );
}
