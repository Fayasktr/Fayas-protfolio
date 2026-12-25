import { useEffect, useRef, useSyncExternalStore } from 'react'

const subscribe = () => () => {}
const motionQuery = '(prefers-reduced-motion: no-preference)'
const onMotionChange = (change: () => void) => {
  const media = matchMedia(motionQuery)
  media.addEventListener('change', change)
  return () => media.removeEventListener('change', change)
}

// Keep the server HTML readable, then enable controls when React takes over.
export const useReady = () => useSyncExternalStore(subscribe, () => true, () => false)
export const useMotion = () => useSyncExternalStore(onMotionChange,
  () => matchMedia(motionQuery).matches, () => false)

const sections = [
      ".project-head > h2", ".filters", ".project", ".bio > section",
      ".skill-row", ".practice", ".about-img", ".about .sub", ".about > div > p", ".about .actions",
      ".summary", ".resume-cols h2", ".entry", ".resume-skills > div",
      ".facts > div", ".contact-grid .actions", ".contact-grid iframe", "#contact-form",
      ".legacy > .btn", ".connect .split > *", ".footer-top", ".foot"
    ].join(', ')

export function useScrollReveal() {
  const allowed = useMotion()
  useEffect(() => {
    if (!allowed || !window.IntersectionObserver) return
    const observer = new IntersectionObserver(entries => {
      for (const {target, isIntersecting} of entries) {
        if (!isIntersecting) continue
        observer.unobserve(target)
        if (!target.matches(':focus-within, :target')) target.classList.add('in-view')
      }
    })
    const elements = document.querySelectorAll(sections)
    elements.forEach(element => observer.observe(element))
    return () => {
      observer.disconnect()
      elements.forEach(element => element.classList.remove('in-view'))
    }
  }, [allowed])
}

type Paint = (style: CSSStyleDeclaration, x: number, y: number) => void
const painters: Record<'stage' | 'card', Paint> = {
  stage(style, x, y) {
    style.setProperty('--x', x * 16 + 'px')
    style.setProperty('--y', y * 13 + 'px')
  },
  card(style, x, y) {
    style.setProperty('--rx', -y * 5 + 'deg')
    style.setProperty('--ry', x * 7 + 'deg')
    style.setProperty('--light-x', 50 + x * 50 + '%')
    style.setProperty('--light-y', 50 + y * 50 + '%')
  }
}

// Measure the stationary parent. Only the illustrated layers move.
export function usePointerDepth<T extends HTMLElement>(kind: keyof typeof painters) {
  const ref = useRef<T>(null)
  useEffect(() => {
    const element = ref.current
    if (!element) return
    const fine = matchMedia('(hover:hover) and (pointer:fine) and ' + motionQuery)
    const paint = painters[kind]
    let frame = 0, x = 0, y = 0
    function reset() {
      cancelAnimationFrame(frame)
      frame = 0
      paint(element!.style, 0, 0)
    }
    function move(event: PointerEvent) {
      if (!fine.matches || event.pointerType === 'touch') return
      x = event.clientX
      y = event.clientY
      if (frame) return
      frame = requestAnimationFrame(() => {
        frame = 0
        const box = element!.getBoundingClientRect()
        if (!box.width || !box.height) return
        const unit = (v: number) => Math.max(-1, Math.min(1, 2 * v - 1))
        paint(element!.style, unit((x - box.left) / box.width), unit((y - box.top) / box.height))
      })
    }
    element.addEventListener('pointermove', move, { passive: true })
    element.addEventListener('pointerleave', reset)
    element.addEventListener('pointercancel', reset)
    fine.addEventListener('change', reset)
    return () => {
      cancelAnimationFrame(frame)
      element.removeEventListener('pointermove', move)
      element.removeEventListener('pointerleave', reset)
      element.removeEventListener('pointercancel', reset)
      fine.removeEventListener('change', reset)
    }
  }, [kind])
  return ref
}
