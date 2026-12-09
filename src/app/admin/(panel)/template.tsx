/**
 * PROJ-4: Every admin page fades in gently when it opens (also when moving
 * between pages via the menu). Rules: docs/design-system.md → "Bewegung und Übergänge".
 */
export default function AdminPanelTemplate({ children }: { children: React.ReactNode }) {
  return <div className="motion-safe:animate-fade-in">{children}</div>
}
