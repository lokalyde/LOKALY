import { Heart } from 'lucide-react-native'
import { PageTitle } from '@/components/lokaly/page-title'
import { Placeholder } from '@/components/lokaly/placeholder'
import { Screen } from '@/components/lokaly/screen'
import { SignInPrompt } from '@/components/lokaly/sign-in-prompt'
import { useAuth } from '@/lib/auth'

/** PROJ-3: Needs an account. Content (saved products, favourite shops) comes with PROJ-21. */
export default function WishlistScreen() {
  const { session } = useAuth()
  return (
    <Screen>
      <PageTitle>Merkliste</PageTitle>
      {session ? (
        <Placeholder
          icon={Heart}
          title="Deine Merkliste ist noch leer"
          text="Bald kannst du hier Lieblingsprodukte merken und Läden folgen, um nichts Neues zu verpassen."
        />
      ) : (
        <SignInPrompt
          title="Merke dir, was dir gefällt"
          text="Mit einem kostenlosen Konto speicherst du Produkte und folgst deinen Lieblingsläden."
          returnTo="/merkliste"
        />
      )}
    </Screen>
  )
}
