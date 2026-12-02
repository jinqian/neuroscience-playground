import type { LText } from '../i18n/lang'
import { playGlide, playShepard, playTone } from './engine'

/** Sounds a lesson card can name in its `sound:` field. Each returns false if it couldn't play. */
export const SOUNDS: Record<string, { play(): boolean; label: LText }> = {
  'tone-low': {
    play: () => playTone(250, 1200),
    label: { en: 'Low tone (250 Hz)', fr: 'Son grave (250 Hz)', zh: '低音（250 赫兹）' },
  },
  'tone-high': {
    play: () => playTone(4000, 1200),
    label: { en: 'High tone (4,000 Hz)', fr: 'Son aigu (4 000 Hz)', zh: '高音（4000 赫兹）' },
  },
  'glide-question': {
    play: () => playGlide(180, 300, 900),
    label: { en: 'Hummed question (pitch rises)', fr: 'Question fredonnée (la hauteur monte)', zh: '哼出的疑问（音调上扬）' },
  },
  'glide-statement': {
    play: () => playGlide(300, 170, 900),
    label: { en: 'Hummed statement (pitch falls)', fr: 'Affirmation fredonnée (la hauteur descend)', zh: '哼出的陈述（音调下降）' },
  },
  'rising-illusion': {
    play: () => playShepard(8000),
    label: { en: 'The endlessly rising tone', fr: 'Le son qui monte sans fin', zh: '无限上升的音' },
  },
}
