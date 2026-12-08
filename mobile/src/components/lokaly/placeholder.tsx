import type { LucideIcon } from 'lucide-react-native'
import { View } from 'react-native'
import { Icon } from '@/components/ui/icon'
import { Text } from '@/components/ui/text'

interface PlaceholderProps {
  icon: LucideIcon
  title: string
  text: string
  children?: React.ReactNode
}

/** PROJ-3: Friendly stand-in for tabs whose content comes with later features. */
export function Placeholder({ icon, title, text, children }: PlaceholderProps) {
  return (
    <View className="flex-1 items-center justify-center gap-3 px-8 py-16">
      <View className="mb-2 h-16 w-16 items-center justify-center rounded-full bg-paper">
        <Icon as={icon} size={28} className="text-tealy" />
      </View>
      <Text role="heading" className="text-center text-[22px] font-bold leading-tight text-ink">
        {title}
      </Text>
      <Text className="text-center text-sm leading-5 text-pebble">{text}</Text>
      {children}
    </View>
  )
}
