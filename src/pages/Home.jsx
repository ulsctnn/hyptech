import { Hero } from '../components/Header.jsx'
import { Band, Finale, Philosophy, Process, WhatWeDo } from '../components/Sections.jsx'

export default function Home() {
  return (
    <main id="main" tabIndex={-1} className="home">
      <Hero />
      <Band />
      <WhatWeDo />
      <Process />
      <Philosophy />
      <Finale />
    </main>
  )
}
