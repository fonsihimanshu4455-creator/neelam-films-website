/**
 * Plain wrapper. It used to fade content in on scroll; content now shows
 * immediately so nothing depends on an animation to become visible.
 * (`variant`, `delay` etc. are still accepted from older callers.)
 */
export default function Reveal({ children, className = '', as: Tag = 'div' }) {
  return <Tag className={className}>{children}</Tag>
}
