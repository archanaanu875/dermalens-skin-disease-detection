/**
 * React Bits-inspired ShinyText with reduced-motion fallback in index.css.
 */
export default function ShinyText({ text, className = '' }) {
  return <span className={`shiny-text ${className}`.trim()}>{text}</span>;
}
