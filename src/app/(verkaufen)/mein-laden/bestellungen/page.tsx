import { redirect } from 'next/navigation'

/** PROJ-52: No own tab any more (founder's request 2026-12-25) – the orders are on "Heute". Old links land there. */
export default function OrdersPage() {
  redirect('/mein-laden#bestellungen')
}
