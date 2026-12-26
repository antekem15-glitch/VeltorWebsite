interface SkipLinkProps {
  label: string;
  targetId?: string;
}

/** First tab stop on every view: jumps keyboard/screen-reader users past repeated chrome. */
export default function SkipLink({ label, targetId = 'main-content' }: SkipLinkProps) {
  return (
    <a
      href={`#${targetId}`}
      className="pointer-events-none fixed top-2 left-2 z-50 inline-flex min-h-[44px] -translate-y-24 items-center bg-brass px-4 text-sm font-extrabold text-basalt opacity-0 transition-opacity duration-150 focus:pointer-events-auto focus:translate-y-0 focus:opacity-100"
    >
      {label}
    </a>
  );
}
