interface SkipLinkProps {
  label: string;
  targetId?: string;
}

/** First tab stop on every view: jumps keyboard/screen-reader users past repeated chrome. */
export default function SkipLink({ label, targetId = 'main-content' }: SkipLinkProps) {
  return (
    <a
      href={`#${targetId}`}
      className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:bg-brass focus:px-4 focus:py-2 focus:text-sm focus:font-extrabold focus:text-basalt"
    >
      {label}
    </a>
  );
}
