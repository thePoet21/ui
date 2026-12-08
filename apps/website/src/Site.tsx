import {
  AnnouncementBar,
  BackToTop,
  Badge,
  BrowserMockup,
  Button,
  ContactSection,
  ContentCards,
  CookieBanner,
  CtaBand,
  FAQ,
  FeatureGrid,
  FeatureRows,
  Footer,
  Hero,
  Highlight,
  LogoCloud,
  MediaPlaceholder,
  Navbar,
  Newsletter,
  PricingTable,
  SiteSection,
  StatCard,
  StatsBand,
  StepsSection,
  TeamGrid,
  Testimonials,
  type SiteTone,
} from '@thepoet21/ui'
import { useState } from 'react'

export interface SiteDesign {
  navbar: 'transparent' | 'solid' | 'blur' | 'floating' | 'brand'
  hero: 'background' | 'split' | 'centered' | 'minimal'
  sections: 'mixed' | 'light' | 'dark'
  footer: 'columns' | 'simple' | 'centered'
  footerTone: 'dark' | 'brand' | 'muted' | 'default'
  font: 'modern' | 'editorial'
}

const Logo = () => (
  <span className="grid size-9 place-items-center rounded-ctl bg-primary text-primary-fg">
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M3 17l5-6 4 4 5-7 4 5" />
    </svg>
  </span>
)

/** A complete one-page website built only from the pack's site blocks. */
export function Site({ design }: { design: SiteDesign }) {
  const [announce, setAnnounce] = useState(true)
  const tone = (mixed: SiteTone): SiteTone => (design.sections === 'light' ? 'default' : design.sections === 'dark' ? 'dark' : mixed)
  const heroTone: SiteTone | undefined = design.sections === 'dark' ? 'dark' : undefined
  const overHero = (design.navbar === 'transparent' && (design.hero === 'background' || design.sections === 'dark')) || design.navbar === 'floating'
  const navVariant = design.navbar === 'transparent' && !overHero ? 'blur' : design.navbar

  const actions = (
    <>
      <Button variant="ghost" href="#contact">Contact</Button>
      <Button href="#pricing" iconRight="arrow-right">Get started</Button>
    </>
  )

  const heroMedia =
    design.hero === 'centered' ? (
      <BrowserMockup url="lakeview.studio/dashboard">
        <div className="grid gap-4 bg-canvas p-5 sm:grid-cols-3">
          <StatCard label="Visitors" value="48.2k" delta={0.18} icon="users" trend={[3, 5, 4, 6, 7, 6, 9]} />
          <StatCard label="Leads" value="1,284" delta={0.09} tone="green" icon="mail" trend={[2, 3, 3, 4, 5, 5, 6]} />
          <StatCard label="Conversion" value="4.6%" delta={0.012} tone="blue" icon="chart-line" />
        </div>
      </BrowserMockup>
    ) : design.hero === 'split' ? (
      <div className="relative">
        <MediaPlaceholder ratio="4/3" label="Your photo here" className="shadow-2xl" />
        <div className="absolute -bottom-6 -left-4 hidden rounded-card border border-line bg-surface p-4 text-fg shadow-xl sm:block">
          <p className="text-xs text-muted">Projects delivered</p>
          <p className="font-display text-2xl font-semibold">320+</p>
        </div>
      </div>
    ) : undefined

  return (
    <div className="min-h-screen bg-canvas">
      {announce && (
        <AnnouncementBar href="#pricing" onDismiss={() => setAnnounce(false)} icon="bolt" tone={design.sections === 'dark' ? 'dark' : 'brand'}>
          New: website and mobile app packages from MWK 1.2M.
        </AnnouncementBar>
      )}
      <Navbar
        logo={<Logo />}
        brand="Lakeview Studio"
        variant={navVariant}
        sticky
        links={[
          {
            label: 'Services',
            items: [
              { label: 'Websites', href: '#services', description: 'Fast, accessible sites your team can edit.', icon: 'globe' },
              { label: 'Mobile apps', href: '#services', description: 'iOS and Android apps from one codebase.', icon: 'phone' },
              { label: 'Admin systems', href: '#services', description: 'Dashboards, records, approvals, exports.', icon: 'dashboard' },
              { label: 'Branding', href: '#services', description: 'Logo, colours and a design system.', icon: 'palette' },
            ],
            footer: <a href="#contact" className="font-semibold text-primary-ink">Not sure? Book a free call →</a>,
          },
          { label: 'Work', href: '#work' },
          { label: 'Pricing', href: '#pricing' },
          { label: 'About', href: '#team' },
          { label: 'FAQ', href: '#faq' },
        ]}
        actions={actions}
      />

      <Hero
        variant={design.hero}
        tone={heroTone}
        underNav={overHero}
        fullHeight={design.hero === 'background'}
        eyebrow="Design & build studio · Lilongwe"
        title={
          <>
            Websites and apps that <Highlight variant={design.hero === 'background' || design.sections === 'dark' ? 'color' : 'underline'}>work as hard</Highlight> as you do
          </>
        }
        description="We plan, design and build websites, mobile apps and business systems for organisations across Malawi and the region — and hand them over ready to grow."
        actions={
          <>
            <Button size="lg" href="#contact" iconRight="arrow-right">Start a project</Button>
            <Button size="lg" variant="outline" icon="play" href="#work">See our work</Button>
          </>
        }
        media={heroMedia}
        footnote={
          <span className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <span className="flex items-center gap-1.5">★★★★★ <span>4.9 from 120 clients</span></span>
            <span>·</span>
            <span>Delivered in 6–10 weeks</span>
          </span>
        }
      />

      <SiteSection tone={tone('default')} padding="sm">
        <LogoCloud title="Trusted by teams at" variant="marquee" logos={['Shire Logistics', 'Zomba Health', 'Mzuzu Agro', 'Lake Lodges', 'Kasungu Co.', 'Dedza Pottery', 'Salima Fish'].map((name) => ({ name }))} />
      </SiteSection>

      <SiteSection id="services" tone={tone('default')} eyebrow="What we do" title="Everything you need to launch and grow online" description="One team for strategy, design, development and support, so nothing falls between the cracks.">
        <FeatureGrid
          columns={3}
          features={[
            { icon: 'globe', title: 'Websites', description: 'Marketing sites, portals and online shops that load fast on any phone.', href: '#contact' },
            { icon: 'phone', title: 'Mobile apps', description: 'Android and iOS apps that share one codebase and one design.', href: '#contact' },
            { icon: 'dashboard', title: 'Business systems', description: 'Admin dashboards, approvals, payroll, stock and reports.', href: '#contact' },
            { icon: 'palette', title: 'Brand & design', description: 'Logos, colour systems and UI kits your team can reuse.', href: '#contact' },
            { icon: 'chart-line', title: 'Growth & analytics', description: 'Know what works: tracking, dashboards and monthly reviews.', href: '#contact' },
            { icon: 'safety', title: 'Hosting & care', description: 'Secure hosting, backups, updates and a team on call.', href: '#contact' },
          ]}
        />
      </SiteSection>

      <SiteSection tone={tone('muted')} id="work" eyebrow="How we work" title="From first call to launch day">
        <FeatureRows
          items={[
            {
              eyebrow: 'Discover',
              title: 'We start with your goals, not a template',
              description: 'Workshops with your team to understand who you serve, what they need, and what success looks like.',
              bullets: ['Stakeholder interviews', 'Sitemap and user journeys', 'Clear scope and timeline'],
              media: <MediaPlaceholder ratio="4/3" label="Workshop photo" />,
            },
            {
              eyebrow: 'Design & build',
              title: 'Design you can click through before we code',
              description: 'Interactive prototypes, then a build on a proven component system — so it looks right on day one and stays consistent.',
              bullets: ['Clickable prototype', 'Weekly demos', 'Accessible on every device'],
              media: <MediaPlaceholder ratio="4/3" label="Prototype screens" />,
              actions: <Button variant="outline" href="#contact">Book a discovery call</Button>,
            },
          ]}
        />
      </SiteSection>

      <SiteSection tone={tone('gradient')} padding="md">
        <StatsBand stats={[{ value: '320+', label: 'Projects delivered' }, { value: '9 yrs', label: 'In business' }, { value: '98%', label: 'Clients who return' }, { value: '24h', label: 'Support response' }]} />
      </SiteSection>

      <SiteSection tone={tone('default')} eyebrow="Process" title="Four steps, no surprises">
        <StepsSection
          steps={[
            { title: 'Discovery call', description: 'A free 30-minute call to understand what you need.' },
            { title: 'Proposal', description: 'Fixed scope, timeline and price within three days.' },
            { title: 'Design & build', description: 'Weekly demos so you see progress as it happens.' },
            { title: 'Launch & care', description: 'Training for your team and ongoing support.' },
          ]}
        />
      </SiteSection>

      <SiteSection tone={tone('muted')} eyebrow="Testimonials" title="What our clients say">
        <Testimonials
          items={[
            { quote: 'They rebuilt our booking site in six weeks. Enquiries doubled in the first month.', name: 'Tadala Chirwa', role: 'Manager, Lake Lodges', rating: 5 },
            { quote: 'Our field teams finally have an app that works offline. Reporting is now same-day.', name: 'Kondwani Gondwe', role: 'Operations, Shire Logistics', rating: 5 },
            { quote: 'Clear, honest and on time. The admin system saves our finance team hours every week.', name: 'Thoko Phiri', role: 'Finance Director', rating: 5 },
          ]}
        />
      </SiteSection>

      <SiteSection id="pricing" tone={tone('default')} eyebrow="Pricing" title="Simple packages" description="Fixed prices. Pay in milestones. Cancel care plans any time.">
        <PricingTable
          currency="MWK"
          plans={[
            { name: 'Starter site', description: 'For small businesses and NGOs', price: { monthly: 450000, yearly: 4500000 }, features: ['Up to 6 pages', 'Contact form & WhatsApp button', 'Basic SEO', { label: 'Online payments', included: false }], cta: { label: 'Choose Starter', href: '#contact' } },
            { name: 'Growth', description: 'Sites that bring in leads', price: { monthly: 950000, yearly: 9500000 }, features: ['Up to 20 pages', 'Blog & news', 'Analytics dashboard', 'Online payments'], cta: { label: 'Choose Growth', href: '#contact' }, highlighted: true, badge: 'Most popular' },
            { name: 'Platform', description: 'Web + mobile + admin', price: { monthly: 'Custom' }, features: ['Website and mobile app', 'Admin system & reports', 'Excel/PDF exports', 'Priority support'], cta: { label: 'Talk to us', href: '#contact' } },
          ]}
        />
      </SiteSection>

      <SiteSection id="team" tone={tone('muted')} eyebrow="Team" title="The people behind the work">
        <TeamGrid
          members={[
            { name: 'Chikondi Banda', role: 'Founder & lead designer', socials: [{ icon: 'linkedin', href: '#', label: 'LinkedIn' }, { icon: 'x', href: '#', label: 'X' }] },
            { name: 'Mphatso Mwale', role: 'Engineering lead', socials: [{ icon: 'github', href: '#', label: 'GitHub' }, { icon: 'linkedin', href: '#', label: 'LinkedIn' }] },
            { name: 'Limbani Nyirenda', role: 'Mobile developer', socials: [{ icon: 'github', href: '#', label: 'GitHub' }] },
            { name: 'Thandiwe Kamanga', role: 'Project manager', socials: [{ icon: 'linkedin', href: '#', label: 'LinkedIn' }] },
          ]}
        />
      </SiteSection>

      <SiteSection tone={tone('default')} eyebrow="Insights" title="From the blog" align="left" headingAction={<Button variant="outline" iconRight="arrow-right">All articles</Button>}>
        <ContentCards
          items={[
            { title: 'How fast should a website load in 2026?', excerpt: 'What “fast” means on mobile networks, and the three fixes that matter most.', tag: 'Performance', date: '12 Nov 2026', author: 'Mphatso Mwale', href: '#' },
            { title: 'Mobile money on your website, step by step', excerpt: 'Accepting Airtel Money and TNM Mpamba without the headaches.', tag: 'Payments', date: '30 Oct 2026', author: 'Chikondi Banda', href: '#' },
            { title: 'One design system for web and app', excerpt: 'Why sharing colours, icons and components saves months.', tag: 'Design', date: '18 Oct 2026', author: 'Thandiwe Kamanga', href: '#' },
          ]}
        />
      </SiteSection>

      <SiteSection id="faq" tone={tone('muted')} eyebrow="FAQ" title="Questions, answered">
        <FAQ
          defaultOpen={0}
          items={[
            { question: 'How long does a website take?', answer: 'Most sites launch in 6–10 weeks. Smaller sites can be ready in 3 weeks.' },
            { question: 'Can my team update the content?', answer: 'Yes. Every site comes with an editor and a short training session.' },
            { question: 'Do you build mobile apps too?', answer: 'Yes — Android and iOS from one codebase, sharing the same design as your website.' },
            { question: 'What happens after launch?', answer: 'Our care plans cover hosting, backups, updates and support with a 24-hour response.' },
          ]}
        />
      </SiteSection>

      <SiteSection tone={tone('default')} padding="sm">
        <CtaBand
          title="Ready to start your project?"
          description="Tell us what you're planning. We'll reply within one working day with next steps."
          actions={
            <>
              <Button size="lg" href="#contact">Get a quote</Button>
              <Button size="lg" variant="outline" icon="whatsapp" href="#contact">Chat on WhatsApp</Button>
            </>
          }
        />
      </SiteSection>

      <SiteSection id="contact" tone={tone('muted')} eyebrow="Contact" title="Let's talk" align="left">
        <ContactSection
          details={[
            { icon: 'pin', label: 'Visit', value: 'Area 47, Lilongwe, Malawi' },
            { icon: 'phone', label: 'Call', value: '+265 999 000 000', href: 'tel:+265999000000' },
            { icon: 'mail', label: 'Email', value: 'hello@lakeview.studio', href: 'mailto:hello@lakeview.studio' },
            { icon: 'clock', label: 'Hours', value: 'Mon–Fri, 8:00–17:00' },
          ]}
          onSubmit={() => new Promise((r) => setTimeout(r, 600))}
        />
      </SiteSection>

      <Footer
        logo={<Logo />}
        brand="Lakeview Studio"
        variant={design.footer}
        tone={design.footerTone}
        description="Websites, mobile apps and business systems for organisations that want to grow."
        socials={[
          { icon: 'facebook', href: 'https://facebook.com', label: 'Facebook' },
          { icon: 'instagram', href: 'https://instagram.com', label: 'Instagram' },
          { icon: 'linkedin', href: 'https://linkedin.com', label: 'LinkedIn' },
          { icon: 'x', href: 'https://x.com', label: 'X' },
          { icon: 'whatsapp', href: 'https://wa.me/265999000000', label: 'WhatsApp' },
        ]}
        extra={
          <div className="max-w-sm">
            <p className="mb-3 text-sm font-semibold">Monthly tips, no spam</p>
            <Newsletter note="Unsubscribe any time." onSubscribe={() => new Promise((r) => setTimeout(r, 500))} />
          </div>
        }
        columns={[
          { title: 'Services', links: [{ label: 'Websites', href: '#services' }, { label: 'Mobile apps', href: '#services' }, { label: 'Admin systems', href: '#services' }, { label: 'Branding', href: '#services' }] },
          { title: 'Company', links: [{ label: 'About', href: '#team' }, { label: 'Work', href: '#work' }, { label: 'Careers', href: '#', badge: 'Hiring' }, { label: 'Blog', href: '#' }] },
          { title: 'Support', links: [{ label: 'Contact', href: '#contact' }, { label: 'FAQ', href: '#faq' }, { label: 'Pricing', href: '#pricing' }] },
        ]}
        legal={[{ label: 'Privacy', href: '#' }, { label: 'Terms', href: '#' }]}
      />
      <BackToTop />
      <CookieBanner policyHref="#" storageKey="lakeview:cookies" />
      <span className="sr-only"><Badge>demo</Badge></span>
    </div>
  )
}
