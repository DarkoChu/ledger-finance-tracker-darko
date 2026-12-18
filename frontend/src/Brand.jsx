export default function Brand() {
  return (
    <div className="brand" aria-label="Ledger">
      <span className="brand-mark" aria-hidden="true">
        <svg viewBox="0 0 48 48" role="presentation">
          <defs>
            <linearGradient id="ledger-glass" x1="0" y1="0" x2="1" y2="1"><stop stopColor="white" stopOpacity=".9"/><stop offset="1" stopColor="white" stopOpacity=".2"/></linearGradient>
            <linearGradient id="ledger-page" x1="0" y1="0" x2="0" y2="1"><stop stopColor="white"/><stop offset="1" stopColor="#c6f3fa"/></linearGradient>
          </defs>
          <path className="logo-orbit" d="M6 27C8 12 24 5 37 13c9 6 8 20-1 27" />
          <path className="logo-book" d="M10 13.5c5-2 10-.9 14 2.2v22c-4-3.1-9-4.2-14-2.2z" fill="url(#ledger-page)" />
          <path className="logo-book" d="M38 13.5c-5-2-10-.9-14 2.2v22c4-3.1 9-4.2 14-2.2z" fill="url(#ledger-glass)" />
          <path d="M14 20h6M14 24h6M28 20h6M28 24h6" stroke="#1684a0" strokeWidth="1.8" strokeLinecap="round" />
          <circle className="logo-spark" cx="37" cy="10" r="3" fill="white" />
        </svg>
      </span>
      <span className="brand-word">Ledger<span className="brand-period">.</span></span>
      <span className="brand-caption">MONEY, IN MOTION</span>
    </div>
  );
}
