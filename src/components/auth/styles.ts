/** PROJ-2: Large input style of the sign-in cards (label visually hidden, placeholder explains). */
export const bigInput = 'h-14 border-mist text-base md:text-base placeholder:text-pebble focus-visible:border-ink'

/**
 * PROJ-4: Field whose label sits inside it and shrinks to the top edge as soon as
 * the field has focus or a value (also when the browser fills it in).
 * Use with `floatingLabel` on the label; both inside an element with `group relative`.
 * The input needs `placeholder=" "` so the empty state can be recognized.
 */
export const floatingInput =
  'h-14 border-mist px-4 pb-1.5 pt-6 transition-[border-color,box-shadow] duration-150 text-base md:text-base placeholder:text-transparent focus-visible:border-ink focus-visible:ring-1 focus-visible:ring-ink focus-visible:ring-offset-0'

// Written out in full: Tailwind only generates classes it finds literally in the code.
export const floatingLabel = [
  'pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-base font-normal leading-none text-pebble transition-all duration-150 ease-out motion-reduce:transition-none',
  'group-focus-within:top-2.5 group-focus-within:translate-y-0 group-focus-within:text-xs',
  'group-has-[input:not(:placeholder-shown)]:top-2.5 group-has-[input:not(:placeholder-shown)]:translate-y-0 group-has-[input:not(:placeholder-shown)]:text-xs',
  'group-has-[input:-webkit-autofill]:top-2.5 group-has-[input:-webkit-autofill]:translate-y-0 group-has-[input:-webkit-autofill]:text-xs',
].join(' ')
