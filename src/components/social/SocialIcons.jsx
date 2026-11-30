const tiktokPath = "M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z";

export const SOCIAL_GLOW = {
  TikTok: "#25F4EE",
  Instagram: "#D62976",
  Facebook: "#1877F2",
  YouTube: "#FF0033",
};

export function SocialIcon({ label, className = "h-[18px] w-[18px]", id = "social" }) {
  const svg = { viewBox: "0 0 24 24", "aria-hidden": true, className };
  if (label === "TikTok") {
    return (
      <svg {...svg} viewBox="-1 -1 26 26">
        <path d={tiktokPath} fill="#25F4EE" transform="translate(-0.8,-0.4)" />
        <path d={tiktokPath} fill="#FE2C55" transform="translate(0.8,0.4)" />
        <path d={tiktokPath} fill="#fff" />
      </svg>
    );
  }
  if (label === "Instagram") {
    return (
      <svg {...svg} fill="none">
        <defs>
          <linearGradient id={`social-instagram-${id}`} x1="2" y1="23" x2="21" y2="2" gradientUnits="userSpaceOnUse">
            <stop stopColor="#FEDA75" />
            <stop offset=".3" stopColor="#FA7E1E" />
            <stop offset=".6" stopColor="#D62976" />
            <stop offset="1" stopColor="#962FBF" />
          </linearGradient>
        </defs>
        <rect x="3" y="3" width="18" height="18" rx="5.5" stroke={`url(#social-instagram-${id})`} strokeWidth="2.4" />
        <circle cx="12" cy="12" r="4.2" stroke={`url(#social-instagram-${id})`} strokeWidth="2.4" />
        <circle cx="17.4" cy="6.8" r="1.3" fill="#D62976" />
      </svg>
    );
  }
  if (label === "Facebook") {
    return (
      <svg {...svg} fill="#1877F2">
        <path d="M9.101 23.691v-7.98H6.627v-3.667h2.474v-1.58c0-4.085 1.848-5.978 5.858-5.978.401 0 .955.042 1.468.103.551.066.953.134 1.141.195v3.325a8.623 8.623 0 0 0-.653-.036 26.805 26.805 0 0 0-.733-.009c-.707 0-1.259.096-1.675.309a1.686 1.686 0 0 0-.679.622c-.258.42-.374.995-.374 1.752v1.297h3.919l-.386 2.103-.287 1.564h-3.246v8.245C19.396 23.238 24 18.179 24 12.044c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.628 3.874 10.35 9.101 11.647Z" />
      </svg>
    );
  }
  return (
    <svg {...svg}>
      <rect x="1" y="4" width="22" height="16" rx="5" fill="#FF0033" />
      <path d="M10 8.5v7l6-3.5z" fill="#fff" />
    </svg>
  );
}
