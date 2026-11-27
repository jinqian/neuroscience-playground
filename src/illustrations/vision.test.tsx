import { render, screen } from '@testing-library/react'
import { describe, expect, test } from 'vitest'
import { LanguageProvider } from '../i18n/LanguageProvider'
import { EYE_REGIONS, EyeAnatomyArt } from './eyeAnatomy'
import { IllusionsArt } from './illusions'
import { PATHWAY_REGIONS, VisualPathwayArt } from './visualPathway'

const wrap = (ui: React.ReactNode) => render(<LanguageProvider lang="en" onLangChange={() => {}}>{ui}</LanguageProvider>)

describe('vision figures', () => {
  test('the eye offers six named parts', () => {
    wrap(<EyeAnatomyArt onTap={() => {}} />)
    expect(EYE_REGIONS).toHaveLength(6)
    expect(screen.getAllByRole('button')).toHaveLength(6)
    expect(screen.getByRole('button', { name: 'Retina' })).toBeInTheDocument()
  })

  test('the pathway offers six named parts', () => {
    wrap(<VisualPathwayArt onTap={() => {}} />)
    expect(PATHWAY_REGIONS).toHaveLength(6)
    expect(screen.getAllByRole('button')).toHaveLength(6)
    expect(screen.getByRole('button', { name: 'Optic chiasm' })).toBeInTheDocument()
  })

  test('the two squares in the shade illusion are the same grey', () => {
    const { container } = wrap(<IllusionsArt />)
    const squares = [...container.querySelectorAll('[data-same-grey]')]
    expect(squares).toHaveLength(2)
    expect(new Set(squares.map((s) => s.getAttribute('fill'))).size).toBe(1)
  })
})
