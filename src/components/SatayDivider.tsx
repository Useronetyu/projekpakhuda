export function SatayDivider({ className = "" }: { className?: string }) {
  return (
    <div className={`flex items-center justify-center gap-3 ${className}`}>
      <span className="h-px w-16 bg-current opacity-40" />
      <svg width="34" height="22" viewBox="0 0 34 22" fill="none" className="text-current">
        <path d="M3 18l6-12M9 18l6-12M15 18l6-12" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
        <ellipse cx="6" cy="9" rx="2.4" ry="3" fill="currentColor" />
        <ellipse cx="12" cy="9" rx="2.4" ry="3" fill="currentColor" />
        <ellipse cx="18" cy="9" rx="2.4" ry="3" fill="currentColor" />
        <path d="M22 4c1 1 2 1 3 0M24 2c1 1 2 1 3 0M26 4c1 1 2 1 3 0" stroke="currentColor" strokeWidth="1" strokeLinecap="round" opacity=".7" />
      </svg>
      <span className="h-px w-16 bg-current opacity-40" />
    </div>
  );
}
