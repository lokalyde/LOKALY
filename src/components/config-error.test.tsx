import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { ConfigError } from './config-error'

const problems = [
  { name: 'NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY', reason: 'fehlt' },
  { name: 'NEXT_PUBLIC_APP_ENV', reason: 'muss "test" oder "live" sein' },
]

describe('ConfigError', () => {
  it('names every problem during development', () => {
    render(<ConfigError problems={problems} showDetails />)
    expect(screen.getByRole('heading', { name: /nicht vollständig eingerichtet/ })).toBeInTheDocument()
    expect(screen.getByText('2 Einstellungen fehlen oder sind ungültig')).toBeInTheDocument()
    expect(screen.getByText('NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY')).toBeInTheDocument()
    expect(screen.getByText('NEXT_PUBLIC_APP_ENV')).toBeInTheDocument()
  })

  it('uses singular wording for one problem', () => {
    render(<ConfigError problems={[problems[0]]} showDetails />)
    expect(screen.getByText('1 Einstellung fehlt oder ist ungültig')).toBeInTheDocument()
  })

  it('hides all technical details in production', () => {
    render(<ConfigError problems={problems} showDetails={false} />)
    expect(screen.getByRole('heading', { name: /gleich wieder für dich da/ })).toBeInTheDocument()
    expect(screen.queryByText(/NEXT_PUBLIC_/)).not.toBeInTheDocument()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('shows the LOKALY logo with alt text', () => {
    render(<ConfigError problems={problems} showDetails={false} />)
    expect(screen.getByRole('img', { name: 'LOKALY' })).toBeInTheDocument()
  })
})
