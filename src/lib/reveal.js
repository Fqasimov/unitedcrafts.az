// One IntersectionObserver for the whole app. Views call watchReveal(root)
// after mount; anything with [data-reveal] rises in once and is left alone.
let io

export function watchReveal(root = document) {
  if (typeof window === 'undefined') return
  if (!('IntersectionObserver' in window)) {
    root.querySelectorAll('[data-reveal]').forEach((el) => el.classList.add('is-in'))
    return
  }
  io ??= new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue
        e.target.classList.add('is-in')
        io.unobserve(e.target)
      }
    },
    { rootMargin: '0px 0px -8% 0px', threshold: 0.08 }
  )
  root.querySelectorAll('[data-reveal]:not(.is-in)').forEach((el) => io.observe(el))
}
