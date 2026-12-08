import { safeReturn } from './navigation'

// jest hoists this above the import
jest.mock('expo-router', () => ({ router: { canDismiss: jest.fn(), dismissAll: jest.fn(), navigate: jest.fn() } }))

describe('safeReturn', () => {
  it('keeps app paths', () => {
    expect(safeReturn('/merkliste')).toBe('/merkliste')
    expect(safeReturn(['/konto'])).toBe('/konto')
  })
  it('rejects foreign or broken targets', () => {
    expect(safeReturn('https://boese.example')).toBe('/')
    expect(safeReturn('//boese.example')).toBe('/')
    expect(safeReturn('/\\boese')).toBe('/')
    expect(safeReturn('/a\nb')).toBe('/')
    expect(safeReturn(undefined, '')).toBe('')
  })
})
