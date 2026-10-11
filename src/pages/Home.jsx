import { Hero } from '../components/Header.jsx'
import { Audience, Capabilities, Marquee, Philosophy, Process, Products } from '../components/Sections.jsx'
import { Cta } from '../components/Footer.jsx'
import { usePageTitle } from '../i18n.jsx'

export default function Home() {
  usePageTitle(null, 'home')
  return (
    <main id="main" tabIndex={-1}>
      <Hero />
      <Marquee />
      <Capabilities />
      <Process />
      <Products />
      <Philosophy />
      <Audience />
      <Cta />
    </main>
  )
}
