import { Hero } from '../components/Header.jsx'
import { Audience, Capabilities, Marquee, Philosophy, Process, Products } from '../components/Sections.jsx'
import { Cta } from '../components/Footer.jsx'

export default function Home() {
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
