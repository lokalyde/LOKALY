import { router } from 'expo-router'
import { CircleUserRound } from 'lucide-react-native'
import { Placeholder } from '@/components/lokaly/placeholder'
import { Button } from '@/components/ui/button'
import { Text } from '@/components/ui/text'

/** PROJ-3: Invitation for visitors when a feature needs an account; returns there afterwards. */
export function SignInPrompt({ title, text, returnTo }: { title: string; text: string; returnTo: string }) {
  return (
    <Placeholder icon={CircleUserRound} title={title} text={text}>
      <Button
        variant="brand"
        size="form"
        className="mt-4"
        onPress={() => router.push({ pathname: '/anmelden', params: { weiter: returnTo } })}
      >
        <Text>Anmelden oder registrieren</Text>
      </Button>
    </Placeholder>
  )
}
