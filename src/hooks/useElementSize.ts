import { useLayoutEffect, useRef, useState } from 'react'

interface ElementSize {
  width: number
  height: number
}

export function useElementSize<TElement extends HTMLElement>() {
  const ref = useRef<TElement | null>(null)
  const [size, setSize] = useState<ElementSize>({
    width: 0,
    height: 0,
  })

  useLayoutEffect(() => {
    const element = ref.current

    if (!element) {
      return undefined
    }

    const updateSize = () => {
      const rect = element.getBoundingClientRect()

      setSize((current) => {
        if (current.width === rect.width && current.height === rect.height) {
          return current
        }

        return {
          width: rect.width,
          height: rect.height,
        }
      })
    }

    updateSize()

    if (typeof ResizeObserver !== 'undefined') {
      const observer = new ResizeObserver(updateSize)
      observer.observe(element)

      return () => {
        observer.disconnect()
      }
    }

    window.addEventListener('resize', updateSize)

    return () => {
      window.removeEventListener('resize', updateSize)
    }
  }, [])

  return {
    ref,
    size,
  }
}
