import { useLocalSearchParams } from 'expo-router'
import { AuthScreen } from '@/components/auth/auth-screen'
import { FirstNameForm } from '@/components/auth/first-name-form'
import { finishSignIn } from '@/lib/navigation'

/** PROJ-3: Asked once after Apple/Google when no first name came along. */
export default function FirstNameScreen() {
  const params = useLocalSearchParams<{ weiter?: string }>()
  return (
    <AuthScreen title="Wie dürfen wir dich nennen?" description="Mit deinem Vornamen begrüßen wir dich in der App und in E-Mails.">
      <FirstNameForm primary submitLabel="Weiter" onSaved={() => finishSignIn(params.weiter)} />
    </AuthScreen>
  )
}
