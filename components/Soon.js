// A button from the real app that this prototype doesn't build. It says so when tapped.
export default function Soon({ children, className, label }) {
  return (
    <button type="button" className={className} aria-label={label} popoverTarget="soon">
      {children}
    </button>
  );
}
