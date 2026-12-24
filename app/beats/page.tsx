import type { Metadata } from 'next';
import SmoothScroll from '@/components/ui/SmoothScroll';
import Cursor from '@/components/ui/Cursor';
import Grain from '@/components/ui/Grain';
import WaveBackground from '@/components/ui/WaveBackground';
import Beats from '@/components/sections/Beats';

export const metadata: Metadata = {
  title: 'Catálogo de beats | Beach House Studio',
  description: 'Escucha y aparta los beats de Beach House Studio, Ensenada.',
};

/** Página aparte del catálogo de beats, para compartirla sin mandar todo el sitio. */
export default function BeatsPage() {
  return (
    <>
      <SmoothScroll />
      <WaveBackground />
      <main className="relative z-[1] min-h-[100svh]">
        <Beats />
      </main>
      <Cursor />
      <Grain />
    </>
  );
}
