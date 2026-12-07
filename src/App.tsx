import { Navbar } from './components/Navbar';
import { SceneCanvas } from './components/SceneCanvas';
import { Agitation, Climax, Hero, ValueMap } from './components/Sections';
import { useDeviceProfile } from './hooks/useDeviceProfile';
import { useStoryScroll } from './hooks/useStoryScroll';

export default function App() {
  const device = useDeviceProfile();
  useStoryScroll();
  return (
    <>
      <SceneCanvas deviceKind={device.kind} />
      <Navbar />
      <main className="relative z-10">
        <Hero />
        <Agitation device={device} />
        <ValueMap device={device} />
        <Climax device={device} />
      </main>
    </>
  );
}
