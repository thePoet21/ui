import {
  AnnouncementBar,
  Badge,
  Button,
  Carousel,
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
  <span className="grid size-9 place-items-center rounded-ctl bg-gradient-to-br from-blue-600 to-blue-700 text-white font-bold">
    E
  </span>
)

/** Eldridge Finance website with carousel hero section. */
export function EldridgeSite({ design }: { design: SiteDesign }) {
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

  // Carousel images for hero section
  const carouselImages = [
    <div key="1" className="w-full h-full bg-gradient-to-br from-green-400 to-green-600 flex items-center justify-center">
      <MediaPlaceholder ratio="4/3" label="Farmer with tablet" className="w-full h-full rounded-none" />
    </div>,
    <div key="2" className="w-full h-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center">
      <MediaPlaceholder ratio="4/3" label="Entrepreneur at work" className="w-full h-full rounded-none" />
    </div>,
    <div key="3" className="w-full h-full bg-gradient-to-br from-purple-400 to-purple-600 flex items-center justify-center">
      <MediaPlaceholder ratio="4/3" label="Financial education" className="w-full h-full rounded-none" />
    </div>,
  ]

  const heroMedia = design.hero === 'split' ? (
    <div className="flex flex-col gap-4">
      <Carousel items={carouselImages.map((image) => ({ image }))} interval={5000} autoRotate={true} showDots={false} showArrows={false} />
    </div>
  ) : undefined

  return (
    <div className="min-h-screen bg-canvas">
      {announce && (
        <AnnouncementBar href="#pricing" onDismiss={() => setAnnounce(false)} icon="bolt" tone={design.sections === 'dark' ? 'dark' : 'brand'}>
          Transforming lives through financial inclusion across Africa
        </AnnouncementBar>
      )}
      <Navbar
        logo={<Logo />}
        brand="Eldridge Finance"
        variant={navVariant}
        sticky
        links={[
          {
            label: 'Services',
            items: [
              { label: 'Microfinance', href: '#services', description: 'Flexible lending for small businesses', icon: 'credit-card' },
              { label: 'Savings', href: '#services', description: 'Secure savings accounts and investment options', icon: 'piggy-bank' },
              { label: 'Education', href: '#services', description: 'Financial literacy training and workshops', icon: 'book' },
              { label: 'Support', href: '#services', description: '24/7 customer support in local languages', icon: 'headset' },
            ],
            footer: <a href="#contact" className="font-semibold text-primary-ink">Need help? Call us →</a>,
          },
          { label: 'Impact', href: '#impact' },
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
        eyebrow="Financial Inclusion for Africa"
        title={
          <>
            Empowering Dreams <Highlight variant={design.hero === 'background' || design.sections === 'dark' ? 'color' : 'underline'}>Transforming Lives</Highlight> through Financial Inclusion
          </>
        }
        description="Eldridge Finance is dedicated to providing accessible financial services and education to underserved communities across Africa, helping entrepreneurs, farmers, and families achieve their dreams."
        actions={
          <>
            <Button size="lg" href="#contact" iconRight="arrow-right">Start your journey</Button>
            <Button size="lg" variant="outline" icon="play" href="#impact">See our impact</Button>
          </>
        }
        media={heroMedia}
        footnote={
          <span className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <span className="flex items-center gap-1.5">★★★★★ <span>4.9 from 2,400+ clients</span></span>
            <span>·</span>
            <span>Operating in 12 African countries</span>
          </span>
        }
      />

      <SiteSection tone={tone('default')} padding="sm">
        <LogoCloud title="Trusted by leading institutions" variant="marquee" logos={['World Bank', 'African Union', 'FSD Africa', 'FinTech Hub', 'Impact Investors', 'NGO Partners'].map((name) => ({ name }))} />
      </SiteSection>

      <SiteSection id="services" tone={tone('default')} eyebrow="Our Services" title="Everything for financial empowerment" description="Comprehensive financial solutions tailored for emerging markets and underserved communities.">
        <FeatureGrid
          columns={3}
          features={[
            { icon: 'credit-card', title: 'Microfinance', description: 'Flexible loans for small businesses without collateral requirements.', href: '#contact' },
            { icon: 'piggy-bank', title: 'Savings Programs', description: 'Safe savings accounts with competitive returns and no hidden fees.', href: '#contact' },
            { icon: 'trending-up', title: 'Investment Options', description: 'Build wealth with diversified investment portfolios.', href: '#contact' },
            { icon: 'book', title: 'Financial Education', description: 'Free training in budgeting, investing, and business management.', href: '#contact' },
            { icon: 'smartphone', title: 'Mobile Banking', description: 'Access your account anytime, anywhere via SMS or app.', href: '#contact' },
            { icon: 'users', title: 'Group Programs', description: 'Community-based lending and savings circles.', href: '#contact' },
          ]}
        />
      </SiteSection>

      <SiteSection tone={tone('muted')} id="impact" eyebrow="Creating Impact" title="Transforming communities across Africa">
        <FeatureRows
          items={[
            {
              eyebrow: 'Empowerment',
              title: 'Real change for real people',
              description: 'We start with listening. Understanding your dreams, challenges, and what financial freedom means for your community.',
              bullets: ['Community needs assessment', 'Culturally appropriate solutions', 'Local partnership approach'],
              media: <MediaPlaceholder ratio="4/3" label="Community workshop" />,
            },
            {
              eyebrow: 'Growth',
              title: 'From ambition to achievement',
              description: 'Beyond loans, we provide mentorship, business training, and connections to market opportunities.',
              bullets: ['Business coaching', 'Market linkages', 'Peer learning networks'],
              media: <MediaPlaceholder ratio="4/3" label="Success story" />,
              actions: <Button variant="outline" href="#contact">Learn more about impact</Button>,
            },
          ]}
        />
      </SiteSection>

      <SiteSection tone={tone('gradient')} padding="md">
        <StatsBand stats={[{ value: '3,200+', label: 'Active borrowers' }, { value: '12', label: 'Countries served' }, { value: '97%', label: 'Repayment rate' }, { value: '$45M', label: 'Capital deployed' }]} />
      </SiteSection>

      <SiteSection tone={tone('default')} eyebrow="Our Approach" title="Four pillars of success">
        <StepsSection
          steps={[
            { title: 'Assess', description: 'Understanding your financial needs and goals.' },
            { title: 'Enable', description: 'Providing accessible products and financial education.' },
            { title: 'Support', description: 'Ongoing mentorship and market connections.' },
            { title: 'Scale', description: 'Help you grow and achieve financial independence.' },
          ]}
        />
      </SiteSection>

      <SiteSection tone={tone('muted')} eyebrow="Client Stories" title="Voices from the field">
        <Testimonials
          items={[
            { quote: 'The loan helped me expand my farming business. Now I employ 8 people from my village.', name: 'Grace Mwale', role: 'Farmer, Malawi', rating: 5 },
            { quote: 'The business training changed everything. My shop revenue tripled in 18 months.', name: 'Juma Hassan', role: 'Shopkeeper, Kenya', rating: 5 },
            { quote: 'For the first time, I could save money safely and earn interest. My children will go to university.', name: 'Amara Diallo', role: 'Mother, Senegal', rating: 5 },
          ]}
        />
      </SiteSection>

      <SiteSection id="pricing" tone={tone('default')} eyebrow="Flexible Terms" title="Accessible pricing for growth" description="Transparent fees. Flexible repayment. No hidden charges.">
        <PricingTable
          currency="USD"
          plans={[
            { name: 'Starter', description: 'For first-time borrowers', price: { monthly: 500, yearly: 5000 }, features: ['Loans up to $500', 'Basic financial training', 'Mobile access', { label: 'Group lending', included: false }], cta: { label: 'Get started', href: '#contact' } },
            { name: 'Growth', description: 'Scale your business', price: { monthly: 1500, yearly: 15000 }, features: ['Loans up to $5,000', 'Business coaching included', 'Mobile and web access', 'Market linkages'], cta: { label: 'Apply now', href: '#contact' }, highlighted: true, badge: 'Most popular' },
            { name: 'Enterprise', description: 'For established businesses', price: { monthly: 'Custom' }, features: ['Loans up to $50,000', 'Dedicated account manager', 'Investment options', 'Group programs'], cta: { label: 'Contact us', href: '#contact' } },
          ]}
        />
      </SiteSection>

      <SiteSection id="team" tone={tone('muted')} eyebrow="Our Team" title="Dedicated to your success">
        <TeamGrid
          members={[
            { name: 'Dr. Kamau Ochieng', role: 'Founder & CEO', socials: [{ icon: 'linkedin', href: '#', label: 'LinkedIn' }] },
            { name: 'Amira Hassan', role: 'Head of Microfinance', socials: [{ icon: 'linkedin', href: '#', label: 'LinkedIn' }] },
            { name: 'Thabo Mthembu', role: 'Technology Director', socials: [{ icon: 'github', href: '#', label: 'GitHub' }, { icon: 'linkedin', href: '#', label: 'LinkedIn' }] },
            { name: 'Zola Nkosi', role: 'Community Impact Officer', socials: [{ icon: 'linkedin', href: '#', label: 'LinkedIn' }] },
          ]}
        />
      </SiteSection>

      <SiteSection tone={tone('default')} eyebrow="From our blog" title="Financial education & insights" align="left" headingAction={<Button variant="outline" iconRight="arrow-right">Read all articles</Button>}>
        <ContentCards
          items={[
            { title: 'Starting a successful micro-business in Africa', excerpt: 'Step-by-step guide to turning your idea into profitable reality.', tag: 'Business', date: '15 Dec 2026', author: 'Kamau Ochieng', href: '#' },
            { title: 'Understanding mobile money in 2026', excerpt: 'The complete guide to safe and effective digital financial services.', tag: 'Technology', date: '8 Dec 2026', author: 'Thabo Mthembu', href: '#' },
            { title: 'Building wealth on a small income', excerpt: 'Practical strategies for saving and investing with limited capital.', tag: 'Finance', date: '1 Dec 2026', author: 'Amira Hassan', href: '#' },
          ]}
        />
      </SiteSection>

      <SiteSection id="faq" tone={tone('muted')} eyebrow="FAQ" title="Common questions answered">
        <FAQ
          defaultOpen={0}
          items={[
            { question: 'What do I need to qualify for a loan?', answer: 'We require identification, proof of income (business records, farming notes, employment), and community references. We work with people without formal credit history.' },
            { question: 'How fast can I get a loan?', answer: 'Most loans are approved within 2-7 business days after assessment. Urgent cases may be faster.' },
            { question: 'What if I cannot repay on time?', answer: 'We work with you on repayment schedules. Contact us immediately if you face difficulties – we explore options rather than penalties.' },
            { question: 'Do you offer training?', answer: 'Yes! All clients get free training in business management, financial literacy, and use of our mobile platform.' },
            { question: 'Can I save money with Eldridge?', answer: 'Yes. We offer secure savings accounts with competitive interest rates, no minimum balance.' },
          ]}
        />
      </SiteSection>

      <SiteSection tone={tone('default')} padding="sm">
        <CtaBand
          title="Ready to transform your financial future?"
          description="Take the first step toward financial empowerment. Our team is ready to support your journey."
          actions={
            <>
              <Button size="lg" href="#contact">Start your application</Button>
              <Button size="lg" variant="outline" icon="phone" href="tel:+1234567890">Call us now</Button>
            </>
          }
        />
      </SiteSection>

      <SiteSection id="contact" tone={tone('muted')} eyebrow="Get in touch" title="Let us help you" align="left">
        <ContactSection
          details={[
            { icon: 'pin', label: 'Headquarters', value: 'Nairobi, Kenya' },
            { icon: 'phone', label: 'Call', value: '+254 (0) 712 345 678', href: 'tel:+254712345678' },
            { icon: 'mail', label: 'Email', value: 'hello@eldridgefinance.com', href: 'mailto:hello@eldridgefinance.com' },
            { icon: 'clock', label: 'Hours', value: 'Mon–Fri, 8:00–18:00 EAT' },
          ]}
          onSubmit={() => new Promise((r) => setTimeout(r, 600))}
        />
      </SiteSection>

      <Footer
        logo={<Logo />}
        brand="Eldridge Finance"
        variant={design.footer}
        tone={design.footerTone}
        description="Empowering communities across Africa through accessible financial services and education."
        socials={[
          { icon: 'facebook', href: 'https://facebook.com', label: 'Facebook' },
          { icon: 'instagram', href: 'https://instagram.com', label: 'Instagram' },
          { icon: 'linkedin', href: 'https://linkedin.com', label: 'LinkedIn' },
          { icon: 'twitter', href: 'https://twitter.com', label: 'Twitter' },
          { icon: 'whatsapp', href: 'https://wa.me/254712345678', label: 'WhatsApp' },
        ]}
        extra={
          <div className="max-w-sm">
            <p className="mb-3 text-sm font-semibold">Monthly impact updates</p>
            <Newsletter note="Unsubscribe anytime." onSubscribe={() => new Promise((r) => setTimeout(r, 500))} />
          </div>
        }
        columns={[
          { title: 'Services', links: [{ label: 'Microfinance', href: '#services' }, { label: 'Savings', href: '#services' }, { label: 'Education', href: '#services' }, { label: 'Support', href: '#services' }] },
          { title: 'Company', links: [{ label: 'About', href: '#team' }, { label: 'Impact', href: '#impact' }, { label: 'Blog', href: '#' }, { label: 'Careers', href: '#' }] },
          { title: 'Support', links: [{ label: 'Contact', href: '#contact' }, { label: 'FAQ', href: '#faq' }, { label: 'Pricing', href: '#pricing' }] },
        ]}
        legal={[{ label: 'Privacy Policy', href: '#' }, { label: 'Terms of Service', href: '#' }]}
      />
      <span className="sr-only"><Badge>demo</Badge></span>
    </div>
  )
}
