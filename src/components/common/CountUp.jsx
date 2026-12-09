/**
 * Shows a stat number as-is. It used to count up on scroll, which let
 * screenshots and slow scrolls catch in-between values ("29+", "2,978+").
 */
export default function CountUp({ value, suffix = '' }) {
  return (
    <span>
      {Number(value).toLocaleString('en-IN')}
      {suffix}
    </span>
  )
}
