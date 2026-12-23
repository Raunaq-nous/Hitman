/** The red ball: it is always the person reading. Decorative (colours come from src/ui/tokens.css). */
export function Ball({ size = 24, className = "" }: { size?: number; className?: string }): React.JSX.Element {
  return <span className={`ball ${className}`} style={{ width: size, height: size }} aria-hidden="true" />;
}
