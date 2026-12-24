# Beach House Studio — sitio oficial

Landing page de una sola página para Beach House Studio (estudio de grabación y producción musical).
Next.js (App Router) + Tailwind CSS + GSAP/ScrollTrigger + Lenis + Howler. Sitio en español (México).

## Correr el proyecto

```bash
npm install
npm run dev       # http://localhost:3000
npm run build     # exporta el sitio estático en /out (listo para Vercel, Netlify o cualquier hosting)
```

En Vercel: importa el repositorio y despliega, no requiere configuración extra.

## Dónde se edita cada cosa

| Qué | Dónde |
| --- | --- |
| Textos, precios, paquetes, proyectos, FAQ, contacto, redes | `data/studio.ts` |
| Fotos | `public/images/` (cambia la ruta en `data/studio.ts`) |
| Audios de vista previa (MP3 10–15 s) | `public/audio/` y `audio:` en `data/studio.ts` |
| Colores y tipografías | `tailwind.config.ts` y `app/globals.css` |
| SEO y JSON-LD (LocalBusiness / RecordingStudio) | `app/layout.tsx` (lee de `data/studio.ts`) |

Todo lo que está entre `[CORCHETES]` es un dato pendiente.

## Estructura

```
app/            layout (SEO, fuentes, JSON-LD), page, estilos globales
components/
  sections/     Hero, Manifesto, PortfolioTitle, ProjectsGrid, FeaturedCase,
                About, Stats, Services, Packages, FAQ, FooterCTA
  ui/           EchoText, Inflatable, Odometer, Cursor, Grain, SoundToggle, Menu, SmoothScroll, Waveform
hooks/          useEchoText (eco fantasma tipo reverb)
lib/            gsap, sound (pop, pad de olas, previews), whatsapp
data/studio.ts  TODO el contenido
public/images/estudio/  fotos reales del estudio (de la web anterior)
```

## Notas técnicas

- **Efecto eco** (`hooks/useEchoText.ts`): copias fantasma a +0.35em/+0.7em que se colapsan sobre el texto real con clip-reveal.
- **Hero**: mancha de tinta (metaballs SVG con filtro goo) que recorre el wordmark; dentro aparecen letras de globo rojo (clip-path) y salen gotas con gravedad.
- **Objetos inflados**: SVG con gradientes tipo foil (`components/ui/Inflatable.tsx`). Es el fallback ligero del 3D; se pueden sustituir por modelos GLB con React Three Fiber o por videos WebM con alfa.
- **Sonido**: apagado por defecto. Con sonido activo: pop de globo en hovers, pad de olas en loop y vista previa de 10 s por proyecto (si no hay MP3, suena una muestra sintetizada).
- **Accesibilidad**: respeta `prefers-reduced-motion` (sin eco, sin física, solo fades).
- `npm run preview` genera una exportación con rutas relativas (solo para vistas previas en subcarpetas).
