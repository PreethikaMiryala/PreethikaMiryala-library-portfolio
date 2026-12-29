# Preethika Miryala · Interactive 3D Library

A portfolio shaped like a personal library. Nine books stand on a walnut bookshelf; each one opens to a section of the portfolio: About Me, Internship, Projects, Technical Skills, AI & Automation, Certifications, Education, Achievements and Contact.

Built with React, TypeScript, Vite, React Three Fiber, drei, postprocessing, GSAP, Framer Motion, Zustand and Tailwind CSS (v4 base).

## Run it

```bash
npm install
npm run dev        # local development
npm run build      # type-check and build to dist/
npm run preview    # serve the production build
```

## Deploy (Vercel)

- Framework preset: Vite
- Build command: `npm run build`
- Output directory: `dist`

## Edit your content

Everything visible on the site lives in **`src/content.ts`**.

| What | Where |
| --- | --- |
| Name, tagline, email, LinkedIn, photo path | `profile` |
| About Me paragraphs and focus areas | `about` |
| Internship case studies | `internship.tasks`: add an object for each task |
| Projects | `projects`: add an object for each project |
| Skills, by category | `skills`: each item needs the work it was used in |
| AI & Automation entries | `aiAutomation.entries` |
| Certificates, AI programmes, professional development | `certifications`, `aiPrograms`, `professionalDevelopment` |
| Education | `education` |
| Achievements | `achievements` |

Fields set to `null` or empty arrays render as dashed **"to be added"** slots, so nothing is invented while you fill things in.

Images and screenshots go in `public/media/` (see the README there). Each internship task and project accepts a `media` list, and internship tasks accept an optional `snippet` code block.

### Items that still need your input

- `profile.email` and `profile.linkedin`: empty, so those contact links show as placeholders. The contact form opens your email app once `email` is set.
- `internship.company`, `role` and `period`.
- `outcome` on each internship task: left `null` on purpose. Only add outcomes you can stand behind.
- Certifications, AI programmes, professional development, education and achievements: empty placeholders.
- Project `demo` links and ShubhaKarya's GitHub and technology stack: not provided, so they are empty.
- Skills: only the skills evidenced in your SmartRent AI and internship work are listed. Add the rest of your confirmed skills.

## Interaction and accessibility

- **Hover** pulls a book forward and shows its title. **Click** picks the book, the camera moves in, and the book opens. **Drag** moves a book with spring physics and it snaps back when released.
- **Keyboard:** ← → move along the shelf, Enter opens the focused book, Esc closes it. In a book, ← → turn pages and Esc returns to the shelf.
- **Scroll** (wheel, PageUp/PageDown or a vertical swipe) glides the camera in along the shelf toward the desk.
- **Index** (top-right) lists all nine books as plain buttons for screen readers and touch.
- **Day / Night** toggles the lighting; **Sound** toggles synthesised page and book sounds (off by default).
- **Reduced motion:** the OS setting turns off camera tweens, page turns and dust drift.
- **No WebGL:** the site falls back to the Index with the same reader content.
- **Performance:** the 3D scene loads lazily in its own chunk. Textures are drawn procedurally, so there are no large image downloads. Phones and low-core devices get a lighter render (no depth-of-field or bloom, fewer dust motes).

## Project layout

```
src/
  content.ts          all portfolio content (edit this)
  App.tsx             intro, HUD, keyboard, open/close flow
  store.ts            Zustand state (active book, mode, day/night, sound)
  scene/
    Scene.tsx         Canvas, camera rig + scroll dolly, IBL, HDR post-processing chain
    Library.tsx       room, shelf, desk, pendant lamp, candle, clock, dust
    Interior.tsx      beamed ceiling, arched window, wainscot, shelf LEDs, pothos, bookends, globe
    materials.ts      shared varnished-walnut PBR material
    Book.tsx          book physics, hover, drag and pick
    layout.ts         deterministic shelf layout
    fx/
      geometry.ts     procedural lathe shade and vase, curled leaf cards, phyllotaxis
      pbr.ts          normal + roughness maps derived from procedural textures; room IBL
      VolumetricCone.tsx  additive light-shaft shader under the lamp
      effects.ts      custom motion blur (depth reprojection) and colour grade effects
      scroll.ts       wheel / PageUp-Down / touch scroll with a damped spring
  notebook/           framework-free pocket notebook (open, page fold, turns)
    util.js book.js pages.js turn.js app.js css/app.css
  reader/
    NotebookReader.tsx  mounts the notebook for the open book
    notebookContent.ts  portfolio content laid out as notebook entries
  ui/Chrome.tsx       intro, masthead, HUD, index, lamplight cursor
  textures.ts         procedural walnut, spines, covers, sky, floor
  sound.ts            WebAudio effects (no audio files)
```
