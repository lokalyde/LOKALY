import { notFound } from 'next/navigation'

/** PROJ-4: Unknown addresses on admin.lokaly.de show the admin "not found" page inside the frame. */
export default function UnknownAdminPage() {
  notFound()
}
