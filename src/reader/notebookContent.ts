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
  type Project,
} from '../content';
import type { CoverName, NotebookEntry } from '../notebook/app';
import { projectKey } from '../scene/layout';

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

/** The links that open a project: its live site and its repository, when they exist. */
function projectLinks(p: Project) {
  const links: { label: string; href: string | null }[] = [];
  if (p.demo) links.push({ label: 'open the live project', href: p.demo });
  if (p.github) links.push({ label: `github · ${p.repo}`, href: p.github });
  return links;
}

/** One project's book: problem and solution, screenshots, XYZ results, features, stack and links. */
function oneProject(p: Project): NotebookEntry[] {
  const head = lc(p.title);
  const links = projectLinks(p);
  const where = p.demo ? 'live' : p.github ? 'on github' : 'private repository';
  const out: NotebookEntry[] = [
    {
      kind: 'text',
      span: 2,
      head,
      tag: `${lc(p.subtitle)} · ${where}`,
      text: p.product !== p.title ? `${lc(p.product)}` : lc(p.title),
      body: [`The problem (X): ${p.problem}`, `How I solved it (Z): ${p.solution}`],
      links: links.length ? links : undefined,
    },
  ];
  for (const m of p.media) out.push({ kind: 'print', src: m.src, alt: m.caption, tag: 'screenshot', note: m.caption, head });
  // Two results per page, so every bullet stays readable.
  for (let i = 0; i < p.xyz.length; i += 2) {
    out.push({
      kind: 'text',
      span: 2,
      head,
      tag: i === 0 ? 'what i achieved · google xyz' : 'what i achieved · continued',
      body: i === 0 ? 'Accomplished [X], as measured by [Y], by doing [Z].' : undefined,
      list: p.xyz.slice(i, i + 2),
    });
  }
  out.push({ kind: 'text', span: 2, head, tag: 'what it does', list: p.features });
  out.push({ kind: 'text', head, tag: 'built with', text: p.stack.join(' · ') });
  out.push({ kind: 'text', head, tag: 'how it fits together', list: p.architecture });
  if (p.snippet) out.push({ kind: 'text', span: 2, head, tag: 'from the code', body: p.snippet.label, code: p.snippet.code });
  out.push({
    kind: 'text',
    head,
    tag: 'open the project',
    text: links.length ? undefined : 'private for now',
    body: links.length
      ? p.demo
        ? 'Try it live, or read the code on GitHub.'
        : 'The code is on GitHub; there is no live site yet.'
      : 'The code lives in a private repository. Ask me for a walkthrough.',
    links: links.length ? links : undefined,
  });
  return out;
}

/** Every project in one book: used only when no single project book was picked. */
function projectEntries(): NotebookEntry[] {
  return projects.flatMap(oneProject);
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

/** The notebook for a shelf spine. A project's spine opens a book about that project only. */
export function notebookFor(id: BookId, shelfKey?: string) {
  const project = id === 'projects' ? projects.find((p) => shelfKey === projectKey(p.id)) : undefined;
  if (project) {
    return {
      name: lc(project.title),
      entries: oneProject(project),
      cover: project.cover as CoverName,
      add: { kind: 'add', label: 'more soon' } as NotebookEntry,
    };
  }
  const meta = books.find((b) => b.id === id)!;
  return {
    name: lc(meta.title),
    entries: BUILDERS[id](),
    cover: COVERS[id],
    add: { kind: 'add', label: 'more soon' } as NotebookEntry,
  };
}
