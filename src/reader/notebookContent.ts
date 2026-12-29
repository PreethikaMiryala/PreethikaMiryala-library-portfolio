/**
 * Turns each shelf book's portfolio content into notebook entries:
 * prints for pictures, handwritten text for words, a dashed frame for
 * anything still "to be added". Only facts from content.ts are used.
 */
import {
  about,
  achievements,
  aiAutomation,
  aiPrograms,
  books,
  certifications,
  contact,
  education,
  internship,
  professionalDevelopment,
  profile,
  projects,
  skills,
  type BookId,
} from '../content';
import type { CoverName, NotebookEntry } from '../notebook/app';

const lc = (s: string) => s.toLowerCase();

/** A dashed "to be added" frame for content that is not filled in yet. */
const todo = (label: string, head?: string): NotebookEntry => ({ kind: 'add', label: 'to be added', note: label, head });

function aboutEntries(): NotebookEntry[] {
  const head = 'about me';
  return [
    { kind: 'print', src: profile.photo, alt: profile.name, tag: lc(profile.location.split(',')[0]), note: profile.tagline, head },
    { kind: 'text', tag: 'hello', text: `i'm ${lc(profile.name.split(' ')[0])}`, body: about.paragraphs[0], head },
    { kind: 'text', tag: 'what i enjoy', body: about.paragraphs[1], head },
    { kind: 'text', tag: 'focus', list: about.focus, head },
    { kind: 'text', tag: 'find me', links: about.links.map((l) => ({ label: l.label, href: l.href })), head },
  ];
}

function internshipEntries(): NotebookEntry[] {
  const out: NotebookEntry[] = [
    {
      kind: 'text',
      span: 2,
      head: 'internship',
      tag: internship.period ?? undefined,
      text: [internship.company, internship.role].filter(Boolean).join(' · ') || 'internship',
      body: internship.summary,
    },
  ];
  for (const t of internship.tasks) {
    const body: string[] = [t.businessProblem];
    const list: string[] = [...t.responsibility, ...t.approach];
    out.push({
      kind: 'text',
      span: 2,
      head: lc(t.group),
      tag: t.tools.join(' · '),
      text: lc(t.title),
      body,
      list,
      code: t.snippet ? `# ${t.snippet.label}\n${t.snippet.code}` : undefined,
    });
    if (t.outcome) out.push({ kind: 'text', head: lc(t.group), tag: 'outcome', text: lc(t.outcome) });
    for (const m of t.media ?? []) out.push({ kind: 'print', src: m.src, alt: m.caption, tag: 'screenshot', note: m.caption, head: lc(t.group) });
  }
  return out;
}

function projectEntries(): NotebookEntry[] {
  const out: NotebookEntry[] = [];
  for (const p of projects) {
    const head = lc(p.title);
    out.push({ kind: 'text', head, tag: lc(p.subtitle), body: p.summary });
    out.push({ kind: 'text', head, tag: 'what it does', list: p.features });
    out.push({
      kind: 'text',
      head,
      tag: 'built with',
      text: p.stack.length ? p.stack.join(' · ') : undefined,
      body: p.stack.length ? undefined : 'stack to be added',
      links: [
        { label: 'github', href: p.github },
        { label: 'live demo', href: p.demo },
      ],
    });
    if (p.architecture?.length) out.push({ kind: 'text', head, tag: 'how it fits together', list: p.architecture });
    for (const m of p.media) out.push({ kind: 'print', src: m.src, alt: m.caption, tag: 'screenshot', note: m.caption, head });
    if (!p.media.length) out.push(todo('screenshots', head));
  }
  return out;
}

function skillEntries(): NotebookEntry[] {
  return skills.map((g) => ({
    kind: 'text' as const,
    head: 'skills',
    span: g.items.length > 4 ? (2 as const) : (1 as const),
    tag: lc(g.category),
    list: g.items.map((i) => ({ label: i.name, sub: lc(i.evidence) })),
  }));
}

function aiEntries(): NotebookEntry[] {
  const head = 'ai & automation';
  return [
    { kind: 'text', head, tag: 'where i use it', body: aiAutomation.intro },
    ...aiAutomation.entries.map(
      (e): NotebookEntry => ({ kind: 'text', head, tag: e.tags.map(lc).join(' · '), text: lc(e.title), body: e.body, span: e.body.length > 150 ? 2 : 1 }),
    ),
  ];
}

function certEntries(): NotebookEntry[] {
  const out: NotebookEntry[] = [];
  for (const c of certifications) {
    const head = 'certificates';
    if (c.image) out.push({ kind: 'print', src: c.image, alt: c.title, tag: c.date ?? undefined, note: c.title, head });
    out.push({ kind: 'text', head, span: 2, tag: [c.issuer, c.date].filter(Boolean).join(' · '), text: lc(c.title), list: c.details });
  }
  if (!aiPrograms.length) out.push(todo('more ai learning programmes', 'programmes'));
  if (!professionalDevelopment.length) out.push(todo('workshops and courses', 'programmes'));
  return out;
}

function educationEntries(): NotebookEntry[] {
  return education.map((e) => ({
    kind: 'text' as const,
    head: 'education',
    tag: e.period ?? undefined,
    text: e.degree ? lc(e.degree) : undefined,
    body: [e.institution, e.details].filter((x): x is string => !!x),
  }));
}

function achievementEntries(): NotebookEntry[] {
  if (!achievements.length) return [todo('achievements i can document', 'achievements')];
  return achievements.map((a) => ({ kind: 'text' as const, head: 'achievements', text: lc(a.title), body: a.detail ?? undefined }));
}

function contactEntries(): NotebookEntry[] {
  const head = 'say hello';
  const links = [
    { label: 'email', href: profile.email ? `mailto:${profile.email}` : null },
    { label: 'phone', href: profile.phone ? `tel:${profile.phone.replace(/\s+/g, '')}` : null },
  ];
  return [
    { kind: 'text', head, text: lc(contact.closing) },
    { kind: 'text', head, tag: 'write to me', body: [profile.email, profile.phone, profile.location].filter(Boolean), links },
    { kind: 'text', head, tag: 'elsewhere', links: about.links.map((l) => ({ label: lc(l.label), href: l.href })) },
  ];
}

const BUILDERS: Record<BookId, () => NotebookEntry[]> = {
  about: aboutEntries,
  internship: internshipEntries,
  projects: projectEntries,
  skills: skillEntries,
  ai: aiEntries,
  certifications: certEntries,
  education: educationEntries,
  achievements: achievementEntries,
  contact: contactEntries,
};

/** Default cover per book, close to its spine colour. The reader can change it. */
const COVERS: Record<BookId, CoverName> = {
  about: 'tan',
  internship: 'green',
  projects: 'red',
  skills: 'black',
  ai: 'green',
  certifications: 'tan',
  education: 'black',
  achievements: 'navy',
  contact: 'red',
};

export function notebookFor(id: BookId) {
  const meta = books.find((b) => b.id === id)!;
  return {
    name: lc(meta.title),
    entries: BUILDERS[id](),
    cover: COVERS[id],
    add: { kind: 'add', label: 'more soon' } as NotebookEntry,
  };
}
