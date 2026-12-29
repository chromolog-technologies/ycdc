import { defineConfig, loadEnv, type HtmlTagDescriptor, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import { PAGE_PATHS } from './src/routes/pageRoutes.ts'

/**
 * Production SEO, analytics, and AI agent-readiness wiring driven by env:
 * - VITE_SITE_URL: public site origin, used for canonical/OG URLs, JSON-LD, robots.txt, sitemap.xml, llms.txt, MCP card
 * - VITE_GA_ID:    Google Analytics 4 measurement ID; the tag is only added when it is set
 */
function siteMeta(siteUrl: string, gaId?: string): Plugin {
  const publicPaths = Object.entries(PAGE_PATHS)
    .filter(([page]) => page !== 'admin')
    .map(([, path]) => path)

  const today = new Date().toISOString().split('T')[0]

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': ['MedicalClinic', 'LocalBusiness', 'Organization'],
        '@id': `${siteUrl}/#organization`,
        name: 'Yogiraj Centre for Dermatology & Cosmetology (YCDC)',
        alternateName: 'YCDC',
        url: `${siteUrl}/`,
        logo: `${siteUrl}/ycdc-logo.png`,
        image: `${siteUrl}/hero/hero-desktop.jpg`,
        description:
          'NABH accredited (Trivandrum) and ISO 9001:2015 certified clinical and cosmetic dermatology institution providing evidence-based skin, hair, and laser therapies since 1980 under Dr. K. Yogiraj.',
        foundingDate: '1980',
        telephone: '+91-88842-54545',
        email: ['ycdcmail@yahoo.com', 'care.ycdcblr@gmail.com'],
        medicalSpecialty: ['Dermatology', 'Cosmetic Dermatology', 'Trichology'],
        sameAs: [
          'https://www.instagram.com/ycdc_in/',
          'https://www.instagram.com/ycdc_india/',
          'https://www.youtube.com/@YCDC_INDIA',
          'https://www.facebook.com',
        ],
        founder: {
          '@type': 'Person',
          name: 'Dr. K. Yogiraj',
          jobTitle: 'Chairman & Managing Director',
        },
        contactPoint: [
          {
            '@type': 'ContactPoint',
            telephone: '+91-471-2554545',
            contactType: 'customer service',
            areaServed: 'IN',
            availableLanguage: ['English', 'Malayalam'],
          },
          {
            '@type': 'ContactPoint',
            telephone: '+91-88842-54545',
            contactType: 'appointments',
            areaServed: 'IN',
            availableLanguage: ['English', 'Kannada', 'Hindi', 'Malayalam'],
          },
        ],
        department: [
          {
            '@type': 'MedicalClinic',
            name: 'YCDC — Pattom, Thiruvananthapuram',
            telephone: '+91-471-2554545',
            email: 'ycdcmail@yahoo.com',
            address: {
              '@type': 'PostalAddress',
              streetAddress: 'Opp. Vydyuthi Bhavan, Pattom',
              addressLocality: 'Thiruvananthapuram',
              addressRegion: 'Kerala',
              postalCode: '695004',
              addressCountry: 'IN',
            },
            openingHoursSpecification: [
              {
                '@type': 'OpeningHoursSpecification',
                dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
                opens: '08:00',
                closes: '20:00',
              },
              {
                '@type': 'OpeningHoursSpecification',
                dayOfWeek: ['Sunday'],
                opens: '09:00',
                closes: '14:00',
              },
            ],
          },
          {
            '@type': 'MedicalClinic',
            name: 'YCDC — Whitefield, Bengaluru',
            telephone: '+91-88842-54545',
            email: 'care.ycdcblr@gmail.com',
            address: {
              '@type': 'PostalAddress',
              streetAddress: '2nd Floor, ACE Odyssey, Doddanekkundi Industrial Area, Graphite India Main Road, Mahadevapura',
              addressLocality: 'Bengaluru',
              addressRegion: 'Karnataka',
              postalCode: '560048',
              addressCountry: 'IN',
            },
            openingHoursSpecification: [
              {
                '@type': 'OpeningHoursSpecification',
                dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
                opens: '10:00',
                closes: '20:00',
              },
              {
                '@type': 'OpeningHoursSpecification',
                dayOfWeek: ['Sunday'],
                opens: '10:00',
                closes: '14:00',
              },
            ],
          },
        ],
        hasOfferCatalog: {
          '@type': 'OfferCatalog',
          name: 'Dermatology & Cosmetology Services',
          itemListElement: [
            { '@type': 'Offer', itemOffered: { '@type': 'MedicalProcedure', name: 'Clinical Dermatology' } },
            { '@type': 'Offer', itemOffered: { '@type': 'MedicalProcedure', name: 'Hair & Scalp Restoration' } },
            { '@type': 'Offer', itemOffered: { '@type': 'MedicalProcedure', name: 'Advanced Laser Therapies' } },
            { '@type': 'Offer', itemOffered: { '@type': 'MedicalProcedure', name: 'Aesthetic Cosmetology' } },
          ],
        },
      },
      {
        '@type': 'WebSite',
        '@id': `${siteUrl}/#website`,
        url: `${siteUrl}/`,
        name: 'YCDC | Yogiraj Centre for Dermatology & Cosmetology',
        publisher: { '@id': `${siteUrl}/#organization` },
        potentialAction: {
          '@type': 'SearchAction',
          target: `${siteUrl}/treatments?search={search_term_string}`,
          'query-input': 'required name=search_term_string',
        },
      },
      {
        '@type': 'WebPage',
        '@id': `${siteUrl}/#webpage`,
        url: `${siteUrl}/`,
        name: 'YCDC | Yogiraj Centre for Dermatology & Cosmetology',
        isPartOf: { '@id': `${siteUrl}/#website` },
        about: { '@id': `${siteUrl}/#organization` },
        description:
          'Premium skin, hair and aesthetic care in Bengaluru and Thiruvananthapuram, led by Dr. K. Yogiraj with 45+ years of excellence.',
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${siteUrl}/` },
          { '@type': 'ListItem', position: 2, name: 'About Us', item: `${siteUrl}/about-us` },
          { '@type': 'ListItem', position: 3, name: 'Treatments', item: `${siteUrl}/treatments` },
          { '@type': 'ListItem', position: 4, name: 'Our Team', item: `${siteUrl}/our-team` },
          { '@type': 'ListItem', position: 5, name: 'Contact Us', item: `${siteUrl}/contact-us` },
        ],
      },
    ],
  }

  const llmsTxt = `# YCDC — Yogiraj Centre for Dermatology & Cosmetology

> NABH accredited (Trivandrum) and ISO 9001:2015 certified clinical and cosmetic dermatology centre providing evidence-based skin, hair, and laser care in Bengaluru and Thiruvananthapuram since 1980, led by Dr. K. Yogiraj.

## Key Pages

- [Home](${siteUrl}/): Overview of YCDC, structured clinical & aesthetic care categories, four stages of patient care, clinical governance, centres, and virtual diagnosis.
- [About YCDC](${siteUrl}/about-us): Heritage since 1980, accreditations (NABH Trivandrum, ISO 9001:2015), and clinical philosophy.
- [Treatments & Lasers](${siteUrl}/treatments): Full catalog of dermatic and cosmetic procedures across Bengaluru and Thiruvananthapuram branches.
- [Specialist Doctors](${siteUrl}/our-team): Dermatologists, trichologists, and hair transplant surgeons led by Dr. K. Yogiraj.
- [Before & After Results](${siteUrl}/before-after): Verified clinical case studies, Hair Restoration Archive, and Skin & Trichology Evidence.
- [Facility Gallery](${siteUrl}/gallery): Clinic suites, laser rooms, and infrastructure photos and videos.
- [Clinical Blog](${siteUrl}/blog): Evidence-based dermatology and hair care articles.
- [Contact Us](${siteUrl}/contact-us): Branch addresses, phone numbers, hours, and enquiry form.
- [Privacy Policy & Terms of Care](${siteUrl}/privacy-policy): Patient confidentiality, DPDP Act compliance, and terms of care.

## Clinical Centres & Contact

- **Pattom, Thiruvananthapuram (NABH Accredited):** Opp. Vydyuthi Bhavan, Pattom, Thiruvananthapuram, Kerala 695004 — Tel: 0471 2554545 / 2444315 / 4248545 / 4252545 — Email: ycdcmail@yahoo.com — Mon–Sat 8:00 AM–8:00 PM, Sun 9:00 AM–2:00 PM.
- **Whitefield, Bengaluru:** 2nd Floor, ACE Odyssey, Doddanekkundi Industrial Area, Graphite India Main Road, Mahadevapura, Bengaluru, Karnataka 560048 — Tel: +91 88842 54545 — Email: care.ycdcblr@gmail.com — Mon–Sat 10:00 AM–8:00 PM, Sun 10:00 AM–2:00 PM.
- **Email:** Trivandrum ycdcmail@yahoo.com; Bangalore care.ycdcblr@gmail.com

## Machine-Readable Resources

- [Sitemap](${siteUrl}/sitemap.xml): Complete XML sitemap of public pages.
- [Markdown Homepage](${siteUrl}/index.md): Plain Markdown representation of the homepage.
- [MCP Server Card](${siteUrl}/.well-known/mcp/server-card.json): SEP-1649 server metadata for agents.
- [Public Treatments API](${siteUrl}/api/services): JSON list of active clinical and cosmetic procedures.
- [Public Doctors API](${siteUrl}/api/doctors): JSON list of active medical specialists.
- [Public Care Categories API](${siteUrl}/api/care-categories): JSON list of home page care categories.
`

  const indexMd = `# Yogiraj Centre for Dermatology & Cosmetology (YCDC)

> NABH accredited (Trivandrum) and ISO 9001:2015 certified clinical and cosmetic dermatology centre in Bengaluru and Thiruvananthapuram, serving patients since 1980 under Dr. K. Yogiraj.

## Structured Clinical & Aesthetic Care

- **Clinical Dermatology:** Acne & scar revision, medical chemical peels, microdermabrasion, eczema & psoriasis protocols, allergy testing, biopsies.
- **Hair & Scalp Restoration:** FUE hair transplant, autologous GFC scalp rejuvenation, digital trichoscopy, alopecia areata protocols.
- **Advanced Laser Therapies:** RevLite Q-Switched laser toning, ResurFX fractional non-ablative laser, triple-wavelength laser hair reduction, vascular laser.
- **Aesthetic Cosmetology:** Anti-aging wrinkle correction, hyaluronic dermal fillers, medical hydration & radiance infusion, jawline contouring.

## Clinical Centres

### Pattom, Thiruvananthapuram (NABH Accredited & ISO 9001:2015)
- Address: Opp. Vydyuthi Bhavan, Pattom, Thiruvananthapuram, Kerala 695004
- Phone: 0471 2554545 / 2444315 / 4248545 / 4252545
- Email: [ycdcmail@yahoo.com](mailto:ycdcmail@yahoo.com)
- Hours: Mon–Sat 8:00 AM–8:00 PM, Sunday 9:00 AM–2:00 PM

### Whitefield, Bengaluru
- Address: 2nd Floor, ACE Odyssey, Doddanekkundi Industrial Area, Graphite India Main Road, Mahadevapura, Bengaluru, Karnataka 560048
- Phone: [+91 88842 54545](tel:+918884254545)
- Email: [care.ycdcblr@gmail.com](mailto:care.ycdcblr@gmail.com)
- Hours: Mon–Sat 10:00 AM–8:00 PM, Sunday 10:00 AM–2:00 PM

## Contact & Links

- Email (Trivandrum): [ycdcmail@yahoo.com](mailto:ycdcmail@yahoo.com)
- Email (Bangalore): [care.ycdcblr@gmail.com](mailto:care.ycdcblr@gmail.com)
- [About Us](${siteUrl}/about-us)
- [Treatments](${siteUrl}/treatments)
- [Our Team](${siteUrl}/our-team)
- [Before & After Results](${siteUrl}/before-after)
- [Gallery](${siteUrl}/gallery)
- [Blog](${siteUrl}/blog)
- [Contact Us](${siteUrl}/contact-us)
- [Privacy Policy & Terms of Care](${siteUrl}/privacy-policy)
`

  const mcpServerCard = {
    name: 'ycdc-clinic-api',
    version: '1.0.0',
    description:
      'Public read-only clinical catalog, doctor directory, care categories, and appointment enquiry endpoints for Yogiraj Centre for Dermatology & Cosmetology (YCDC).',
    endpoint: `${siteUrl}/api`,
    protocolVersion: '2025-03-26',
    documentation: `${siteUrl}/llms.txt`,
    provider: {
      name: 'Yogiraj Centre for Dermatology & Cosmetology (YCDC)',
      url: `${siteUrl}/`,
      contactEmail: 'care.ycdcblr@gmail.com',
    },
    capabilities: {
      tools: true,
      resources: true,
      prompts: false,
    },
    resources: [
      { uri: `${siteUrl}/api/services`, name: 'treatments', mimeType: 'application/json' },
      { uri: `${siteUrl}/api/doctors`, name: 'doctors', mimeType: 'application/json' },
      { uri: `${siteUrl}/api/care-categories`, name: 'care_categories', mimeType: 'application/json' },
      { uri: `${siteUrl}/api/case-studies`, name: 'case_studies', mimeType: 'application/json' },
      { uri: `${siteUrl}/api/result-archives`, name: 'result_archives', mimeType: 'application/json' },
      { uri: `${siteUrl}/api/blog`, name: 'blog_posts', mimeType: 'application/json' },
      { uri: `${siteUrl}/llms.txt`, name: 'llms_txt', mimeType: 'text/plain' },
    ],
  }

  const notFoundHtml = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>404 — Page Not Found | YCDC</title>
    <meta name="description" content="The requested page could not be found on YCDC." />
    <meta name="robots" content="noindex, follow" />
    <link rel="canonical" href="${siteUrl}/" />
    <style>
      body { font-family: system-ui, -apple-system, sans-serif; background: #F7F3ED; color: #242923; margin: 0; display: grid; place-items: center; min-height: 100vh; padding: 24px; text-align: center; }
      main { max-width: 520px; background: #fff; padding: 40px 32px; border-radius: 16px; border: 1px solid #E2DCD2; box-shadow: 0 12px 30px rgba(83,107,76,0.08); }
      h1 { color: #536B4C; margin: 0 0 12px; font-size: 2rem; }
      p { color: #5E6E60; line-height: 1.6; margin: 0 0 24px; }
      nav { display: flex; flex-wrap: wrap; gap: 10px; justify-content: center; }
      a { display: inline-block; padding: 10px 18px; border-radius: 999px; background: #536B4C; color: #fff; text-decoration: none; font-size: 0.9rem; font-weight: 600; }
      a.alt { background: transparent; color: #536B4C; border: 1px solid #536B4C; }
    </style>
  </head>
  <body>
    <main>
      <h1>404 — Page Not Found</h1>
      <p>Sorry, the page you are looking for does not exist or has moved.</p>
      <nav>
        <a href="/">Home</a>
        <a class="alt" href="/treatments">Treatments</a>
        <a class="alt" href="/about-us">About Us</a>
        <a class="alt" href="/contact-us">Contact Us</a>
      </nav>
    </main>
  </body>
</html>
`

  return {
    name: 'ycdc-site-meta',
    transformIndexHtml() {
      const tags: HtmlTagDescriptor[] = [
        { tag: 'link', attrs: { rel: 'canonical', href: `${siteUrl}/` } },
        { tag: 'link', attrs: { rel: 'alternate', type: 'text/markdown', href: `${siteUrl}/index.md`, title: 'Markdown Summary' } },
        { tag: 'link', attrs: { rel: 'describedby', type: 'text/plain', href: `${siteUrl}/llms.txt`, title: 'LLM Guide' } },
        { tag: 'meta', attrs: { property: 'og:type', content: 'website' } },
        { tag: 'meta', attrs: { property: 'og:site_name', content: 'YCDC' } },
        { tag: 'meta', attrs: { property: 'og:title', content: 'YCDC | Yogiraj Centre for Dermatology & Cosmetology' } },
        { tag: 'meta', attrs: { property: 'og:description', content: 'Premium skin, hair and aesthetic care in Bengaluru and Thiruvananthapuram, led by Dr. K. Yogiraj with 45+ years of excellence.' } },
        { tag: 'meta', attrs: { property: 'og:url', content: `${siteUrl}/` } },
        { tag: 'meta', attrs: { property: 'og:image', content: `${siteUrl}/hero/hero-desktop.jpg` } },
        { tag: 'meta', attrs: { name: 'twitter:card', content: 'summary_large_image' } },
        {
          tag: 'script',
          attrs: { type: 'application/ld+json' },
          children: JSON.stringify(jsonLd),
        },
      ]

      if (gaId) {
        tags.push(
          { tag: 'script', attrs: { async: true, src: `https://www.googletagmanager.com/gtag/js?id=${gaId}` } },
          {
            tag: 'script',
            // Page views are sent manually on route changes (see App.tsx)
            children: `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${gaId}',{send_page_view:false});`,
          },
        )
      }

      return tags.map((t) => ({ ...t, injectTo: 'head' as const }))
    },
    generateBundle() {
      this.emitFile({
        type: 'asset',
        fileName: 'robots.txt',
        source: `User-agent: *\nAllow: /\nDisallow: /admin\nContent-Signal: search=yes, ai-train=no\n\nSitemap: ${siteUrl}/sitemap.xml\n`,
      })
      this.emitFile({
        type: 'asset',
        fileName: 'sitemap.xml',
        source:
          '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
          publicPaths
            .map((path) => `  <url><loc>${siteUrl}${path === '/' ? '/' : path}</loc><lastmod>${today}</lastmod></url>`)
            .join('\n') +
          '\n</urlset>\n',
      })
      this.emitFile({
        type: 'asset',
        fileName: 'llms.txt',
        source: llmsTxt,
      })
      this.emitFile({
        type: 'asset',
        fileName: 'index.md',
        source: indexMd,
      })
      this.emitFile({
        type: 'asset',
        fileName: '.well-known/mcp/server-card.json',
        source: JSON.stringify(mcpServerCard, null, 2) + '\n',
      })
      this.emitFile({
        type: 'asset',
        fileName: '404.html',
        source: notFoundHtml,
      })
    },
  }
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const siteUrl = (env.VITE_SITE_URL || 'https://ycdc.in').replace(/\/+$/, '')

  return {
    plugins: [react(), siteMeta(siteUrl, env.VITE_GA_ID)],
  }
})
