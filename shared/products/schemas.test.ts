import { describe, expect, it } from 'vitest'
import { productPhotoProblem, stepProblems } from './schemas'

describe('step rules', () => {
  it('needs a name and a description of 30 characters', () => {
    expect(stepProblems('name', { name: 'Becher', description: 'Handgedrehter Becher aus Steinzeug.' })).toEqual({})
    const problems = stepProblems('name', { name: 'Be', description: 'kurz' })
    expect(Object.keys(problems).sort()).toEqual(['description', 'name'])
  })

  it('accepts only known categories', () => {
    expect(stepProblems('kategorie', { category: 'keramik' })).toEqual({})
    expect(stepProblems('kategorie', { category: 'waffen' }).category).toBe('Bitte wähle eine Kategorie.')
  })

  it('checks price and stock', () => {
    expect(stepProblems('preis', { priceCents: 2490, stock: 0 })).toEqual({})
    expect(stepProblems('preis', { priceCents: 49, stock: 1 }).priceCents).toBe('Der Preis muss mindestens 0,50 € sein.')
    expect(stepProblems('preis', { priceCents: 1_000_001, stock: 1 }).priceCents).toMatch(/höchstens/)
    expect(stepProblems('preis', { priceCents: 500, stock: -1 }).stock).toBe('Der Bestand kann nicht negativ sein.')
    expect(stepProblems('preis', { priceCents: 500, stock: 10000 }).stock).toMatch(/höchstens/)
  })

  it('wants whole grams and millilitres, decimals for kg and l', () => {
    const food = { ingredients: 'Erdbeeren, Zucker', allergens: [], noAllergens: true, alcoholVolume: null, alcohol: false }
    expect(stepProblems('lebensmittel', { ...food, quantity: { amount: 250, unit: 'g' } })).toEqual({})
    expect(stepProblems('lebensmittel', { ...food, quantity: { amount: 2.5, unit: 'g' } })['quantity.amount']).toMatch(/ganze Zahl/)
    expect(stepProblems('lebensmittel', { ...food, quantity: { amount: 0.75, unit: 'l' } })).toEqual({})
  })

  it('wants allergens or "keine", not both', () => {
    const base = { quantity: { amount: 250, unit: 'g' }, ingredients: 'Mehl, Ei', alcoholVolume: null, alcohol: false }
    expect(stepProblems('lebensmittel', { ...base, allergens: [], noAllergens: false }).allergens).toMatch(/kreuze die enthaltenen/)
    expect(stepProblems('lebensmittel', { ...base, allergens: ['gluten'], noAllergens: true }).allergens).toMatch(/Entweder/)
  })

  it('needs the alcohol content only for alcoholic products', () => {
    const base = { quantity: { amount: 0.5, unit: 'l' }, ingredients: 'Äpfel', allergens: [], noAllergens: true }
    expect(stepProblems('lebensmittel', { ...base, alcohol: true, alcoholVolume: null }).alcoholVolume).toMatch(/Alkoholgehalt/)
    expect(stepProblems('lebensmittel', { ...base, alcohol: true, alcoholVolume: 12.5 })).toEqual({})
    expect(stepProblems('lebensmittel', { ...base, alcohol: false, alcoholVolume: null })).toEqual({})
  })

  it('needs weight and three sides for shipping', () => {
    expect(stepProblems('versand', { weightG: 400, sizeCm: [20, 15, 12] })).toEqual({})
    const problems = stepProblems('versand', { weightG: 0, sizeCm: [20, 0, 301] })
    expect(Object.keys(problems).sort()).toEqual(['sizeCm.1', 'sizeCm.2', 'weightG'])
  })

  it('allows an empty material and no quantity for cosmetics', () => {
    expect(stepProblems('material', { material: '' })).toEqual({})
    expect(stepProblems('fuellmenge', { quantity: null })).toEqual({})
  })
})

describe('photos', () => {
  it('takes JPG, PNG, WebP and HEIC up to 15 MB', () => {
    expect(productPhotoProblem({ type: 'image/jpeg', size: 1000, name: 'a.jpg' })).toBeNull()
    expect(productPhotoProblem({ type: '', size: 1000, name: 'IMG_1.HEIC' })).toBeNull()
    expect(productPhotoProblem({ type: 'application/pdf', size: 1000, name: 'a.pdf' })).toMatch(/JPG, PNG/)
    expect(productPhotoProblem({ type: 'image/png', size: 16 * 1024 * 1024, name: 'a.png' })).toMatch(/15 MB/)
  })
})

describe('tags', () => {
  it('allows up to 10 different tags and refuses doubles, "#" and more than 10', () => {
    expect(stepProblems('tags', { tags: [] })).toEqual({})
    expect(stepProblems('tags', { tags: ['Ostsee', 'Regional'] })).toEqual({})
    expect(stepProblems('tags', { tags: ['Ostsee', 'ostsee'] })).not.toEqual({})
    expect(stepProblems('tags', { tags: ['#Ostsee'] })).not.toEqual({})
    expect(stepProblems('tags', { tags: Array.from({ length: 11 }, (_, i) => `T${i}`) })).not.toEqual({})
  })
})
