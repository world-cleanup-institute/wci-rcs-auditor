type Props = {
  className?: string;
};

export function StatusCheck({ className }: Props) {
  return (
    <svg
      className={className}
      viewBox="0 0 20 20"
      fill="none"
      aria-hidden
    >
      <circle
        cx="10"
        cy="10"
        r="8.25"
        stroke="currentColor"
        strokeWidth="1.5"
        className="opacity-25"
      />
      <path
        className="motion-check-draw"
        d="M6.25 10.25 8.5 12.5 13.75 7.25"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
