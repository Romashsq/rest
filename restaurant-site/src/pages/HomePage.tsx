import { useScrollReveal } from '../hooks/useScrollReveal'
import Hero   from '../components/Hero'
import About  from '../components/About'

export default function HomePage() {
  useScrollReveal()
  return (
    <main>
      <Hero />
      <About />
    </main>
  )
}
