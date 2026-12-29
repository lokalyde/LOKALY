import type { StepSlug } from '@shared/products/product'

/** PROJ-10: Addresses of the product pages on the website. */

export const PRODUCTS_PATH = '/mein-laden/produkte'
export const FLOW_PATH = `${PRODUCTS_PATH}/einstellen`

/** A page of "Produkt einstellen"; the product is in ?id= once the first photo is up. */
export const stepHref = (slug: StepSlug, productId?: string | null) => `${FLOW_PATH}/${slug}${productId ? `?id=${productId}` : ''}`

/** The product editor, or one of its areas. */
export const editorHref = (productId: string, area?: string) => `${PRODUCTS_PATH}/${productId}${area ? `/${area}` : ''}`
