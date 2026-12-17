import { useState, type ReactNode, type FormEvent } from 'react';
import { ImagePlus, Mail, Github, Linkedin, Globe, Send, ArrowUpRight, ChevronDown, Award, GraduationCap, BookOpen, Trophy, Phone, MapPin } from 'lucide-react';
import {
  about,
  achievements,
  books,
  aiAutomation,
  aiPrograms,
  certifications,
  contact,
  education,
  internship,
  professionalDevelopment,
  type InternshipGroup,
  profile,
  projects,
  skills,
  type BookId,
  type Credential,
  type InternshipTask,
  type Media,
  type Project,
} from '../content';

/* ─────────────────────────── Shared pieces ─────────────────────────── */

export interface PageCtx {
  goTo: (index: number) => void;
}

export interface PageDef {
  label: string;
  render: (ctx: PageCtx) => ReactNode;
}

/** A dashed "to be added" slot. Used wherever information is still missing. */
function Slot({ label, hint, className = '' }: { label: string; hint?: string; className?: string }) {
  return (
    <div className={`slot ${className}`}>
      <span className="slot__label">{label}</span>
      {hint && <span className="slot__hint">{hint}</span>}
    </div>
  );
}

/** Image with a graceful placeholder when the file is not present yet. */
function Figure({ src, caption, aspect = '16 / 10' }: { src: string | null; caption: string; aspect?: string }) {
  const [failed, setFailed] = useState(false);
  if (!src || failed) {
    return (
      <figure className="figure">
        <div className="figure__empty" style={{ aspectRatio: aspect }}>
          <ImagePlus size={22} strokeWidth={1.4} />
          <span>{caption}</span>
          <small>{src ? `Add file at ${src}` : 'Add an image to this entry'}</small>
        </div>
      </figure>
    );
  }
  return (
    <figure className="figure">
      <img src={src} alt={caption} loading="lazy" onError={() => setFailed(true)} style={{ aspectRatio: aspect }} />
      <figcaption>{caption}</figcaption>
    </figure>
  );
}

function Eyebrow({ children }: { children: ReactNode }) {
  return <p className="eyebrow">{children}</p>;
}

function Title({ children, sub }: { children: ReactNode; sub?: ReactNode }) {
  return (
    <header className="page-title">
      <h2>{children}</h2>
      {sub && <p className="page-title__sub">{sub}</p>}
    </header>
  );
}

function Section({ label, children }: { label: string; children: ReactNode }) {
  return (
    <section className="case-section">
      <h3>{label}</h3>
      <div>{children}</div>
    </section>
  );
}

function Chips({ items }: { items: string[] }) {
  return (
    <ul className="chips">
      {items.map((t) => (
        <li key={t}>{t}</li>
      ))}
    </ul>
  );
}

function ExternalLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a className="ext-link" href={href} target="_blank" rel="noopener noreferrer">
      {children}
      <ArrowUpRight size={14} strokeWidth={1.6} aria-hidden />
    </a>
  );
}

/* ─────────────────────────── About Me ─────────────────────────── */

function AboutIntro() {
  return (
    <div className="about-grid">
      <div>
        <Eyebrow>About me</Eyebrow>
        <Title sub="Aspiring technology professional">{profile.name}</Title>
        {about.paragraphs.map((p) => (
          <p className="body-lg" key={p}>
            {p}
          </p>
        ))}
        <h3 className="mini-heading">Focus areas</h3>
        <Chips items={about.focus} />
      </div>
      <div className="about-photo">
        {profile.photo ? (
          <Figure src={profile.photo} caption={`Photograph of ${profile.name}`} aspect="3 / 4" />
        ) : (
          <Figure src={null} caption="Photograph" aspect="3 / 4" />
        )}
      </div>
    </div>
  );
}

function AboutLinks() {
  return (
    <div>
      <Eyebrow>Find me online</Eyebrow>
      <Title>Links</Title>
      <ul className="link-list">
        {about.links.map((l) => (
          <li key={l.label}>
            <Globe size={18} strokeWidth={1.5} />
            <ExternalLink href={l.href}>{l.label}</ExternalLink>
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ─────────────────────────── Internship ─────────────────────────── */

const GROUP_ORDER: InternshipGroup[] = [
  'Easyecom Operations',
  'API Testing and Automation',
  'Development and Automation',
  'Dashboard and Reporting',
  'Documentation and Coordination',
];

function InternshipContents({ goTo }: PageCtx) {
  // Pages: 0 is this contents page, tasks start at 1.
  const indexOf = (id: string) => internship.tasks.findIndex((t) => t.id === id) + 1;
  return (
    <div>
      <Eyebrow>Internship</Eyebrow>
      <Title sub={internship.summary}>Internship case studies</Title>
      <p className="meta-line">
        <span>{internship.company ?? <span className="ph-inline">Company to be added</span>}</span>
        <span>{internship.role ?? <span className="ph-inline">Role to be added</span>}</span>
        <span>{internship.period ?? <span className="ph-inline">Dates to be added</span>}</span>
      </p>
      {GROUP_ORDER.map((group) => {
        const tasks = internship.tasks.filter((t) => t.group === group);
        if (!tasks.length) return null;
        return (
          <div className="toc-group" key={group}>
            <h3>{group}</h3>
            <ol>
              {tasks.map((t) => (
                <li key={t.id}>
                  <button type="button" onClick={() => goTo(indexOf(t.id))} className="toc-link">
                    <span>{t.title}</span>
                    <ArrowUpRight size={14} strokeWidth={1.6} aria-hidden />
                  </button>
                </li>
              ))}
            </ol>
          </div>
        );
      })}
    </div>
  );
}

function InternshipTaskPage({ task, n, total }: { task: InternshipTask; n: number; total: number }) {
  return (
    <article className="case">
      <Eyebrow>
        {task.group} · Case study {String(n).padStart(2, '0')} of {String(total).padStart(2, '0')}
      </Eyebrow>
      <Title>{task.title}</Title>

      <Section label="Business problem">
        <p>{task.businessProblem}</p>
      </Section>

      <Section label="My responsibility">
        <ul className="bullets">
          {task.responsibility.map((r) => (
            <li key={r}>{r}</li>
          ))}
        </ul>
      </Section>

      <Section label="Tools and technologies">
        <Chips items={task.tools} />
      </Section>

      <Section label="Approach and implementation">
        <ol className="steps">
          {task.approach.map((a) => (
            <li key={a}>{a}</li>
          ))}
        </ol>
      </Section>

      {task.snippet && (
        <Section label={task.snippet.label}>
          <pre className="code">
            <code>{task.snippet.code}</code>
          </pre>
        </Section>
      )}

      <Section label="Outcome and business impact">
        {task.outcome ? <p>{task.outcome}</p> : <Slot label="Outcome to be added" hint="Describe the result you can evidence." />}
      </Section>

      <Section label="Screenshots, diagrams and documents">
        <div className="figure-grid">
          {(task.media && task.media.length ? task.media : [null]).map((m, i) => (
            <Figure key={i} src={m ? (m as Media).src : null} caption={m ? (m as Media).caption : 'Screenshot or workflow diagram'} />
          ))}
        </div>
      </Section>
    </article>
  );
}

/* ─────────────────────────── Projects ─────────────────────────── */

/** One project per page, so each card fits without scrolling. */
function ProjectIndexPage({ project, target, goTo }: { project: Project; target: number } & PageCtx) {
  return (
    <div>
      <Eyebrow>Projects</Eyebrow>
      <Title sub="Each project is a separate case study. Choose one to open it.">Selected work</Title>
      <div className="project-covers">
        <button type="button" className="project-cover" onClick={() => goTo(target)} style={{ ['--accent' as string]: project.accent }}>
          <span className="project-cover__title">{project.title}</span>
          <span className="project-cover__sub">{project.subtitle}</span>
          <span className="project-cover__go">Open case study →</span>
        </button>
      </div>
    </div>
  );
}

/** The chapter list shown on the inside of the front cover (left page of the first spread). */
export function contentsPage(id: BookId): PageDef {
  const meta = books.find((b) => b.id === id)!;
  const entries = pagesFor(id)
    .map((p, i) => ({ label: p.label, i }))
    .filter((e) => !e.label.includes(' · '));
  return {
    label: 'Contents',
    render: ({ goTo }) => (
      <div>
        <Eyebrow>Contents</Eyebrow>
        <Title>{meta.title}</Title>
        <ol className="chapter-list">
          {entries.map((e) => (
            <li key={e.i}>
              <button type="button" className="chapter-list__item" onClick={() => goTo(e.i)}>
                {e.label}
              </button>
            </li>
          ))}
        </ol>
      </div>
    ),
  };
}

function ProjectPages(p: Project): PageDef[] {
  return [
    {
      label: `${p.title} · Overview`,
      render: () => (
        <div>
          <Eyebrow>{p.subtitle}</Eyebrow>
          <Title>{p.title}</Title>
          <p className="body-lg">{p.summary}</p>
          <div className="link-row">
            {p.github ? (
              <ExternalLink href={p.github}>
                <Github size={15} strokeWidth={1.5} /> Source code on GitHub
              </ExternalLink>
            ) : (
              <Slot label="Project link to be added" className="slot--inline" />
            )}
            {p.demo ? (
              <ExternalLink href={p.demo}>
                <Globe size={15} strokeWidth={1.5} /> Live demo
              </ExternalLink>
            ) : null}
          </div>
        </div>
      ),
    },
    {
      label: `${p.title} · Features`,
      render: () => (
        <div>
          <Eyebrow>{p.title}</Eyebrow>
          <Title>Features</Title>
          <ul className="feature-list">
            {p.features.map((f, i) => (
              <li key={f}>
                <span className="feature-list__n">{String(i + 1).padStart(2, '0')}</span>
                {f}
              </li>
            ))}
          </ul>
        </div>
      ),
    },
    {
      label: `${p.title} · Architecture`,
      render: () => (
        <div>
          <Eyebrow>{p.title}</Eyebrow>
          <Title>Architecture and stack</Title>
          {p.architecture ? (
            <ol className="flow">
              {p.architecture.map((step, i) => (
                <li key={step}>
                  <span>{step}</span>
                  {i < p.architecture!.length - 1 && <ChevronDown size={16} strokeWidth={1.4} aria-hidden />}
                </li>
              ))}
            </ol>
          ) : (
            <Slot label="Architecture to be added" hint="List the main components and how they connect." />
          )}
          <h3 className="mini-heading">Technology stack</h3>
          {p.stack.length ? <Chips items={p.stack} /> : <Slot label="Technology stack to be added" className="slot--inline" />}
        </div>
      ),
    },
    {
      label: `${p.title} · Screenshots`,
      render: () => (
        <div>
          <Eyebrow>{p.title}</Eyebrow>
          <Title>Screenshots</Title>
          <div className="figure-grid">
            {(p.media.length ? p.media : [null]).map((m, i) => (
              <Figure key={i} src={m ? m.src : null} caption={m ? m.caption : 'Screenshot of the application'} />
            ))}
          </div>
        </div>
      ),
    },
  ];
}

/* ─────────────────────────── Skills ─────────────────────────── */

function SkillGroups({ from, to }: { from: number; to: number }) {
  return (
    <div className="skills-grid">
      {skills.slice(from, to).map((g) => (
        <section key={g.category} className="skill-group">
          <h3>{g.category}</h3>
          {g.items.length ? (
            <ul>
              {g.items.map((item) => (
                <SkillItem key={item.name} name={item.name} evidence={item.evidence} />
              ))}
            </ul>
          ) : (
            <Slot label="Skills to be added" hint="Add confirmed skills to content.ts" className="slot--inline" />
          )}
        </section>
      ))}
    </div>
  );
}

function SkillItem({ name, evidence }: { name: string; evidence: string }) {
  const [open, setOpen] = useState(false);
  return (
    <li>
      <button type="button" className="skill-btn" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        <span className="skill-btn__dot" aria-hidden />
        <span>{name}</span>
        <ChevronDown size={14} strokeWidth={1.5} className={open ? 'rot' : ''} aria-hidden />
      </button>
      {open && <p className="skill-evidence">Where: {evidence}</p>}
    </li>
  );
}

/* ─────────────────────────── AI & Automation ─────────────────────────── */

function AiIntro() {
  return (
    <div>
      <Eyebrow>AI & automation</Eyebrow>
      <Title>Applied AI and automation</Title>
      <p className="body-lg">{aiAutomation.intro}</p>
      <div className="entry-list">
        {aiAutomation.entries.map((e) => (
          <article key={e.title} className="entry">
            <h3>{e.title}</h3>
            <p>{e.body}</p>
            <Chips items={e.tags} />
          </article>
        ))}
      </div>
    </div>
  );
}

/* ─────────────────────────── Credentials ─────────────────────────── */

function CredentialList({ items, emptyLabel, emptyHint }: { items: Credential[]; emptyLabel: string; emptyHint: string }) {
  if (!items.length) {
    return (
      <div className="slot-stack">
        <Slot label={emptyLabel} hint={emptyHint} />
        <Figure src={null} caption="Certificate image" aspect="4 / 3" />
      </div>
    );
  }
  return (
    <div className="entry-list">
      {items.map((c) => (
        <article key={c.title} className="entry entry--row">
          <div>
            <h3>{c.title}</h3>
            <p className="meta-line">
              {c.issuer ?? 'Issuer to be added'}
              {c.date ? ` · ${c.date}` : ''}
            </p>
            {c.details && (
              <ul className="bullets">
                {c.details.map((d) => (
                  <li key={d}>{d}</li>
                ))}
              </ul>
            )}
          </div>
          <Figure src={c.image} caption={c.title} aspect="4 / 3" />
        </article>
      ))}
    </div>
  );
}

function CertificationsPage() {
  return (
    <div>
      <Eyebrow>Certifications</Eyebrow>
      <Title sub="Upload each certificate image to public/media and add it to content.ts.">Certifications</Title>
      <CredentialList items={certifications} emptyLabel="Certifications to be added" emptyHint="Name, issuer, date and a certificate image." />
    </div>
  );
}

function AiProgramsPage() {
  return (
    <div>
      <Eyebrow>AI learning programmes</Eyebrow>
      <Title>AI learning programmes</Title>
      <CredentialList items={aiPrograms} emptyLabel="AI learning programmes to be added" emptyHint="Programme name, provider, completion and certificate." />
    </div>
  );
}

function EducationPage() {
  return (
    <div>
      <Eyebrow>Educational background</Eyebrow>
      <Title>Education</Title>
      {education.length ? (
        <div className="entry-list">
          {education.map((e, i) => (
            <article className="entry" key={i}>
              <h3>{e.degree ?? 'Degree to be added'}</h3>
              <p className="meta-line">
                {e.institution ?? 'Institution to be added'}
                {e.period ? ` · ${e.period}` : ''}
              </p>
              {e.details && <p>{e.details}</p>}
            </article>
          ))}
        </div>
      ) : (
        <div className="slot-stack">
          <Slot label="Educational background to be added" hint="Institution, degree, period and relevant details." />
        </div>
      )}
    </div>
  );
}

function ProfDevPage() {
  return (
    <div>
      <Eyebrow>Professional development</Eyebrow>
      <Title>Professional development</Title>
      <CredentialList items={professionalDevelopment} emptyLabel="Professional development to be added" emptyHint="Workshops, courses and training you completed." />
    </div>
  );
}

function AchievementsPage() {
  return (
    <div>
      <Eyebrow>Achievements</Eyebrow>
      <Title>Achievements</Title>
      {achievements.length ? (
        <ul className="bullets">
          {achievements.map((a) => (
            <li key={a.title}>
              <strong>{a.title}</strong>
              {a.detail ? ` — ${a.detail}` : ''}
            </li>
          ))}
        </ul>
      ) : (
        <div className="slot-stack">
          <Slot label="Achievements to be added" hint="Only documented achievements belong here." />
        </div>
      )}
    </div>
  );
}

/* ─────────────────────────── Contact ─────────────────────────── */

function ContactForm() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const recipient = profile.email;

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!recipient) return;
    const subject = encodeURIComponent(`Hello from ${name || 'the library'}`);
    const body = encodeURIComponent(`${message}\n\n— ${name}${email ? ` (${email})` : ''}`);
    window.location.href = `mailto:${recipient}?subject=${subject}&body=${body}`;
  };

  return (
    <form className="contact-form" onSubmit={submit}>
      <label>
        <span>Name</span>
        <input value={name} onChange={(e) => setName(e.target.value)} required autoComplete="name" />
      </label>
      <label>
        <span>Your email</span>
        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="email" />
      </label>
      <label className="span-2">
        <span>Message</span>
        <textarea rows={4} value={message} onChange={(e) => setMessage(e.target.value)} required />
      </label>
      <div className="span-2 form-foot">
        <button type="submit" className="btn btn--gold" disabled={!recipient}>
          <Send size={15} strokeWidth={1.6} /> Open in email
        </button>
        {!recipient && <span className="form-note">Add your email address in content.ts to enable this form.</span>}
        {recipient && <span className="form-note">Opens your email app with the message ready to send.</span>}
      </div>
    </form>
  );
}

function ContactPage() {
  return (
    <div className="contact">
      <div className="medallion">
        <span className="medallion__hello">Hello.</span>
        <span className="medallion__line">{profile.tagline}</span>
        <a className="medallion__mail" href={`mailto:${profile.email}`}>
          {profile.email}
        </a>
      </div>
      <Eyebrow>Contact</Eyebrow>
      <Title>Let’s talk</Title>
      <p className="closing">“{contact.closing}”</p>
      <ul className="link-list link-list--contact">
        <li>
          <Mail size={18} strokeWidth={1.5} />
          <ExternalLink href={`mailto:${profile.email}`}>{profile.email}</ExternalLink>
        </li>
        <li>
          <Phone size={18} strokeWidth={1.5} />
          <ExternalLink href={`tel:${profile.phone.replace(/\s/g, '')}`}>{profile.phone}</ExternalLink>
        </li>
        <li>
          <MapPin size={18} strokeWidth={1.5} />
          <span>{profile.location}</span>
        </li>
        <li>
          <Linkedin size={18} strokeWidth={1.5} />
          <ExternalLink href={profile.linkedin}>LinkedIn</ExternalLink>
        </li>
        <li>
          <Github size={18} strokeWidth={1.5} />
          <ExternalLink href={profile.github}>GitHub</ExternalLink>
        </li>
        <li>
          <BookOpen size={18} strokeWidth={1.5} />
          <ExternalLink href={profile.medium}>Medium</ExternalLink>
        </li>
      </ul>
      <ContactForm />
    </div>
  );
}

/* ─────────────────────────── Page map ─────────────────────────── */

export function pagesFor(id: BookId): PageDef[] {
  switch (id) {
    case 'about':
      return [
        { label: 'Introduction', render: () => <AboutIntro /> },
        { label: 'Links', render: () => <AboutLinks /> },
      ];

    case 'internship':
      return [
        { label: 'Contents', render: (ctx) => <InternshipContents {...ctx} /> },
        ...internship.tasks.map((t, i) => ({
          label: t.title,
          render: () => <InternshipTaskPage task={t} n={i + 1} total={internship.tasks.length} />,
        })),
      ];

    case 'projects': {
      // Index pages come first, one per project; each points at its own case study.
      const groups = projects.map((p) => ProjectPages(p));
      let at = projects.length;
      const starts = groups.map((g) => {
        const s0 = at;
        at += g.length;
        return s0;
      });
      return [
        ...projects.map((p, i) => ({
          label: p.title,
          render: (ctx: PageCtx) => <ProjectIndexPage project={p} target={starts[i]} goTo={ctx.goTo} />,
        })),
        ...groups.flat(),
      ];
    }

    case 'skills':
      return [
        { label: 'Skills · Part one', render: () => <SkillsIntro part={1} /> },
        { label: 'Skills · Part two', render: () => <SkillsIntro part={2} /> },
      ];

    case 'ai':
      return [{ label: 'AI & automation', render: () => <AiIntro /> }];

    case 'certifications':
      return [
        { label: 'Certifications', render: () => <CertificationsPage /> },
        { label: 'AI learning programmes', render: () => <AiProgramsPage /> },
      ];

    case 'education':
      return [
        { label: 'Educational background', render: () => <EducationPage /> },
        { label: 'Professional development', render: () => <ProfDevPage /> },
      ];

    case 'achievements':
      return [{ label: 'Achievements', render: () => <AchievementsPage /> }];

    case 'contact':
      return [{ label: 'Contact', render: () => <ContactPage /> }];
  }
}

function SkillsIntro({ part }: { part: 1 | 2 }) {
  const half = Math.ceil(skills.length / 2);
  return (
    <div>
      <Eyebrow>Technical skills</Eyebrow>
      <Title sub="Select a skill to see where I used it.">
        {part === 1 ? 'Languages, frameworks and data' : 'AI, automation, integrations and cloud'}
      </Title>
      {part === 1 ? <SkillGroups from={0} to={half} /> : <SkillGroups from={half} to={skills.length} />}
      <p className="footnote">Skills are listed only where they appear in my projects or internship work.</p>
    </div>
  );
}

/** Icons per book, used on the reader cover. */
export const bookIcon: Partial<Record<BookId, typeof BookOpen>> = {
  about: BookOpen,
  internship: BookOpen,
  projects: BookOpen,
  certifications: Award,
  education: GraduationCap,
  achievements: Trophy,
  contact: Mail,
};
