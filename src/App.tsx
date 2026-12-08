import { Navbar } from './components/Navbar';
import { Agitation, Climax, Hero, ValueMap } from './components/Sections';
import { useDeviceProfile } from './hooks/useDeviceProfile';

export default function App() {
  useDeviceProfile(); // sets html[data-device][data-orient] for the mobile / tablet-up / desktop variants
  return (
    <>
      <Navbar />
      <main>
        <Hero />
        <Agitation />
        <ValueMap />
        <Climax />
      </main>
    </>
  );
}
