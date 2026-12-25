/**
 * 3D look measured from the founder's reference picture (2026-12-23), shared by the switch
 * "Heute | Bevorstehend", the tabs of "Shop bearbeiten" and the cards "Deine nächsten Schritte".
 * Tailwind needs whole class names, so the values are written out here (keep in step with
 * the pressed state in seller/today.tsx).
 */

/** Edges of something standing out: white light edge on top, soft outline, darker lower edge, short soft shadow. */
export const RAISED_EDGES =
  'shadow-[inset_0_1px_1px_rgba(255,255,255,1),inset_0_-3px_4px_-1px_rgba(0,0,0,0.09),0_0_1.5px_rgba(0,0,0,0.22),0_1px_1.5px_rgba(0,0,0,0.12),0_3px_7px_rgba(0,0,0,0.09),0_0_4px_rgba(0,0,0,0.04)]'

/** Surface of a raised button: light grey at the top turning white. */
export const RAISED_FILL = 'bg-[linear-gradient(180deg,#efefef_0%,#f6f6f6_25%,#fdfdfd_60%,#ffffff_100%)]'

/**
 * Stronger edges for the cards "Deine nächsten Schritte" (founder's request 2026-12-23):
 * broader white light edge on top, shaded lower and side edges inside. The shadows outside
 * stay as light as in RAISED_EDGES (founder's note: only the edges, not darker shadows).
 */
export const RAISED_CARD_EDGES =
  'shadow-[inset_0_2px_1px_rgba(255,255,255,1),inset_0_-5px_6px_-2px_rgba(0,0,0,0.14),inset_4px_0_6px_-4px_rgba(0,0,0,0.06),inset_-4px_0_6px_-4px_rgba(0,0,0,0.08),0_0_1.5px_rgba(0,0,0,0.22),0_1px_1.5px_rgba(0,0,0,0.12),0_3px_7px_rgba(0,0,0,0.09),0_0_4px_rgba(0,0,0,0.04)]'

/** Surface of a raised card: a light grey at the top that turns white. */
export const RAISED_CARD_FILL = 'bg-[linear-gradient(180deg,#efefef_0%,#f8f8f8_16%,#ffffff_40%)]'

/** Pressed-in surface (e.g. the track of a tab bar): soft inner shade from the top and sides, bright edge below. */
export const RECESSED =
  'bg-[linear-gradient(180deg,#f3f3f3_0%,#f1f1f1_55%,#eaeaea_100%)] shadow-[inset_0_2px_3px_rgba(0,0,0,0.15),inset_0_7px_12px_-3px_rgba(0,0,0,0.14),inset_5px_3px_9px_-5px_rgba(0,0,0,0.11),inset_-5px_3px_9px_-5px_rgba(0,0,0,0.08),inset_0_0_1.5px_rgba(0,0,0,0.12),0_0_1.5px_rgba(0,0,0,0.10),0_-1px_3px_rgba(0,0,0,0.05),0_1px_1px_rgba(255,255,255,1),0_2px_3px_rgba(255,255,255,0.8)]'


/**
 * Small label on a photo, slightly 3D in a subtle "liquid glass" look (2026-12-23): frosted
 * see-through white, bright upper rim, soft shade at the lower edge, light drop shadow.
 * Used for "Titelfoto" in the gallery and "6 Fotos" on the photo stack.
 */
export const GLASS_LABEL =
  'rounded-full border border-white/50 bg-white/55 px-3 py-1 text-xs font-semibold text-ink shadow-[inset_0_1px_1px_rgba(255,255,255,0.95),inset_0_-1px_2px_rgba(0,0,0,0.08),0_1px_2px_rgba(0,0,0,0.10),0_4px_12px_rgba(0,0,0,0.12)] backdrop-blur-md backdrop-saturate-150'

/**
 * Lighter 3D edges for the photos on the stack in "Fotos" (2026-12-23): a faint light rim on
 * top and a faint shade at the lower edge (laid over the photo, since a picture itself cannot
 * show inner shadows), plus a soft, short drop shadow. Clearly lighter than RAISED_EDGES.
 */
export const PHOTO_EDGES_INNER = 'shadow-[inset_0_1px_1px_rgba(255,255,255,0.55),inset_0_-2px_3px_-1px_rgba(0,0,0,0.10)]'
export const PHOTO_EDGES_OUTER = 'shadow-[0_0_1px_rgba(0,0,0,0.16),0_1px_2px_rgba(0,0,0,0.08),0_4px_10px_rgba(0,0,0,0.08)]'
