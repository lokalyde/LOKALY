import {
  Accessibility,
  Amphora,
  Axe,
  Bike,
  BookOpen,
  Briefcase,
  BusFront,
  CreditCard,
  Dog,
  Eye,
  Flame,
  Gem,
  GlassWater,
  Globe,
  GraduationCap,
  Hammer,
  HeartHandshake,
  Lamp,
  Leaf,
  MapPin,
  Package,
  Palette,
  Presentation,
  Puzzle,
  Shirt,
  SquareParking,
  Sprout,
  Users,
  Venus,
  Wheat,
  Wine,
  Wrench,
  type LucideIcon,
} from 'lucide-react'

/** Icons of the fixed lists (shared/seller-application/lists.ts), by name. */
const ICONS: Record<string, LucideIcon> = {
  Accessibility, Amphora, Axe, Bike, BookOpen, Briefcase, BusFront, CreditCard, Dog, Eye, Flame, Gem, GlassWater, Globe,
  GraduationCap, Hammer, HeartHandshake, Lamp, Leaf, MapPin, Package, Palette, Presentation, Puzzle, Shirt, SquareParking,
  Sprout, Users, Venus, Wheat, Wine, Wrench,
}

export const listIcon = (name: string): LucideIcon => ICONS[name] ?? Hammer
