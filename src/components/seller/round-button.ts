/**
 * Round grey button of the top bars (account, menu). In its own plain file so server parts
 * (site-header) can read the text; a 'use client' file only hands them a reference.
 */
export const roundButton =
  'flex h-12 w-12 items-center justify-center rounded-full bg-paper text-ink transition-colors hover:bg-linen focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring'
