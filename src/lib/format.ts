export function firstSpecificLabel(label: string) {
  return label.split(',')[0]?.trim() ?? label.trim()
}

export function toTitleCase(label: string) {
  return firstSpecificLabel(label)
    .replace(/[_-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/\b[a-z]/g, (character) => character.toUpperCase())
}

export function formatConfidence(score: number) {
  return `${Math.round(score * 100)}%`
}

export function formatMilliseconds(milliseconds: number) {
  if (milliseconds < 1000) {
    return `${Math.round(milliseconds)} ms`
  }

  return `${(milliseconds / 1000).toFixed(1)} s`
}
