import { asksAlcohol, asksCosmeticQuantity, needsFoodInfo, usesVariants, type Product, type ProductShop, type StepSlug } from './product'

/** PROJ-10: The areas of the product editor (website pages on the server and in the browser, and the app). */

export type EditorArea =
  | 'fotos'
  | 'name'
  | 'kategorie'
  | 'alkohol'
  | 'lebensmittel'
  | 'fuellmenge'
  | 'material'
  | 'preis'
  | 'tags'
  | 'varianten'
  | 'ausfuehrungen'
  | 'variantentabelle'
  | 'versand'
  | 'sichtbarkeit'

export const AREA_TITLE: Record<EditorArea, string> = {
  fotos: 'Fotos',
  name: 'Name und Beschreibung',
  kategorie: 'Kategorie',
  alkohol: 'Alkohol',
  lebensmittel: 'Lebensmittel-Angaben',
  fuellmenge: 'Füllmenge',
  material: 'Material',
  preis: 'Preis und Bestand',
  tags: 'Tags',
  varianten: 'Varianten',
  ausfuehrungen: 'Varianten',
  variantentabelle: 'Preise und Bestand der Varianten',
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
  tags: 'tags',
  varianten: 'merkmale',
  ausfuehrungen: 'ausfuehrungen',
  variantentabelle: 'varianten',
  versand: 'versand',
}

/** PROJ-11: the step an area shows for this product ("Varianten" asks first while there are none). */
export function areaStep(area: EditorArea, product: Pick<Product, 'hasVariants'>): StepSlug | undefined {
  if (area === 'varianten' && !usesVariants(product)) return 'ausfuehrungen'
  return AREA_STEP[area]
}

/** PROJ-11: the title of an area for this product (with variants the price is the "Basispreis" as in the prototype; "Grundpreis" stays the legal price per kg or l). */
export const areaTitle = (area: EditorArea, product: Pick<Product, 'hasVariants'>) => (area === 'preis' && usesVariants(product) ? 'Basispreis' : AREA_TITLE[area])

/**
 * The areas this product has (food data only for food, shipping only if the shop ships).
 * `variants`: the surface knows variants (PROJ-11); an older app leaves them out.
 */
export function editorAreas(product: Pick<Product, 'category'> & Partial<Pick<Product, 'hasVariants'>>, shop: Pick<ProductShop, 'shipEnabled'>, variants = false): EditorArea[] {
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
    'tags',
    ...(variants ? (['varianten'] as const) : []),
    ...(variants && usesVariants(product) ? (['variantentabelle'] as const) : []),
    ...(shop.shipEnabled ? (['versand'] as const) : []),
    'sichtbarkeit',
  ]
}

/**
 * PROJ-11: Whether an area can be opened for this product. Besides the listed areas, a product
 * with variants can open "ausfuehrungen" (the question again) to go back to one version.
 */
export function areaAllowed(area: EditorArea, product: Parameters<typeof editorAreas>[0], shop: Pick<ProductShop, 'shipEnabled'>, variants = false): boolean {
  if (area === 'ausfuehrungen') return variants && usesVariants(product as Pick<Product, 'hasVariants'>)
  return editorAreas(product, shop, variants).includes(area)
}

export const isEditorArea = (value: string): value is EditorArea => Object.hasOwn(AREA_TITLE, value)
