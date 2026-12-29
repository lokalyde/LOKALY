import { asksAlcohol, asksCosmeticQuantity, needsFoodInfo, type Product, type ProductShop, type StepSlug } from '@shared/products/product'

/** PROJ-10: The areas of the product editor (used by the pages on the server and in the browser). */

export type EditorArea = 'fotos' | 'name' | 'kategorie' | 'alkohol' | 'lebensmittel' | 'fuellmenge' | 'material' | 'preis' | 'versand' | 'sichtbarkeit'

export const AREA_TITLE: Record<EditorArea, string> = {
  fotos: 'Fotos',
  name: 'Name und Beschreibung',
  kategorie: 'Kategorie',
  alkohol: 'Alkohol',
  lebensmittel: 'Lebensmittel-Angaben',
  fuellmenge: 'Füllmenge',
  material: 'Material',
  preis: 'Preis und Bestand',
  versand: 'Versand',
  sichtbarkeit: 'Sichtbarkeit',
}

/** Which step of "Produkt einstellen" an area shows. */
export const AREA_STEP: Partial<Record<EditorArea, StepSlug>> = {
  fotos: 'galerie',
  name: 'name',
  kategorie: 'kategorie',
  alkohol: 'alkohol',
  lebensmittel: 'lebensmittel',
  fuellmenge: 'fuellmenge',
  material: 'material',
  preis: 'preis',
  versand: 'versand',
}

/** The areas this product has (food data only for food, shipping only if the shop ships). */
export function editorAreas(product: Pick<Product, 'category'>, shop: Pick<ProductShop, 'shipEnabled'>): EditorArea[] {
  const c = product.category
  return [
    'fotos',
    'name',
    'kategorie',
    ...(asksAlcohol(c) ? (['alkohol'] as const) : []),
    ...(needsFoodInfo(c) ? (['lebensmittel'] as const) : []),
    ...(asksCosmeticQuantity(c) ? (['fuellmenge'] as const) : []),
    ...(!needsFoodInfo(c) ? (['material'] as const) : []),
    'preis',
    ...(shop.shipEnabled ? (['versand'] as const) : []),
    'sichtbarkeit',
  ]
}

export const isEditorArea = (value: string): value is EditorArea => Object.hasOwn(AREA_TITLE, value)
