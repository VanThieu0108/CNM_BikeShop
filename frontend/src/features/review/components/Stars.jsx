const starPath = 'M10 1.6l2.6 5.3 5.8.8-4.2 4.1 1 5.8L10 14.9l-5.2 2.7 1-5.8L1.6 7.7l5.8-.8z';

export function Star({ filled, className = 'size-5' }) {
  return (
    <svg viewBox="0 0 20 20" aria-hidden="true" className={`${className} shrink-0 transition-colors ${filled ? 'fill-amber-400' : 'fill-slate-200'}`}>
      <path d={starPath} />
    </svg>
  );
}

export function Stars({ rating, className }) {
  return (
    <span role="img" aria-label={`${rating} trên 5 sao`} className="inline-flex gap-0.5">
      {[1, 2, 3, 4, 5].map((value) => <Star key={value} filled={value <= Math.round(rating)} className={className} />)}
    </span>
  );
}
