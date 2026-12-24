/**
 * Pretend to be another platform. The scroll lock lives in
 * `@samline/scroll-lock`, which reads `navigator`.
 */
const platforms = {
  safari: ['MacIntel', 'Mozilla/5.0 (Macintosh) AppleWebKit/605.1.15 Version/26.0 Safari/605.1.15'],
  iphone: ['iPhone', 'Mozilla/5.0 (iPhone) AppleWebKit/605.1.15 Version/26.0 Mobile Safari/604.1'],
} as const

export const fakePlatform = (name: keyof typeof platforms): void => {
  const [platform, userAgent] = platforms[name]
  Object.defineProperty(navigator, 'platform', { configurable: true, value: platform })
  Object.defineProperty(navigator, 'userAgent', { configurable: true, value: userAgent })
}

export const resetPlatform = (): void => {
  Reflect.deleteProperty(navigator, 'platform')
  Reflect.deleteProperty(navigator, 'userAgent')
}
