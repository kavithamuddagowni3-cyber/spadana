import { findMatchingOptionIndex } from '../lib/voiceAnswering'

describe('voiceAnswering', () => {
  it('matches spoken option letters and numbers', () => {
    const options = ['Paris', 'London', 'Berlin']

    expect(findMatchingOptionIndex('option a', options)).toBe(0)
    expect(findMatchingOptionIndex('b', options)).toBe(1)
    expect(findMatchingOptionIndex('3', options)).toBe(2)
  })

  it('matches spoken option text', () => {
    const options = ['Paris', 'London', 'Berlin']

    expect(findMatchingOptionIndex('london', options)).toBe(1)
  })

  it('returns -1 when nothing matches', () => {
    const options = ['Paris', 'London', 'Berlin']

    expect(findMatchingOptionIndex('unknown option', options)).toBe(-1)
  })
})
