import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { EnvironmentBanner } from './environment-banner'

describe('EnvironmentBanner', () => {
  it('shows the test notice in the test environment', () => {
    render(<EnvironmentBanner appEnv="test" />)
    const note = screen.getByRole('note', { name: 'Hinweis zur Umgebung' })
    expect(note).toHaveTextContent('Testumgebung')
    expect(note).toHaveTextContent('keine echten Bestellungen')
  })

  it('renders nothing in the live environment', () => {
    const { container } = render(<EnvironmentBanner appEnv="live" />)
    expect(container).toBeEmptyDOMElement()
  })
})
