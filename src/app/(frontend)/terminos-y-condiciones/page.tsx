import { permanentRedirect } from 'next/navigation'

export default function TerminosRedirectPage() {
  permanentRedirect('/legal/terminos-y-condiciones')
}
