import { Helmet } from 'react-helmet-async'

const SITE_NAME = import.meta.env.VITE_SITE_NAME ?? 'RasoiSetu'
const SITE_URL  = import.meta.env.VITE_SITE_URL  ?? 'https://rasoiSetu.com'

interface SEOProps {
  title: string
  description: string
  canonical?: string
  image?: string
  type?: 'website' | 'article'
  noIndex?: boolean
  schema?: object | object[]
  children?: React.ReactNode
}

export function SEO({
  title,
  description,
  canonical,
  image,
  type = 'website',
  noIndex = false,
  schema,
  children,
}: SEOProps) {
  const fullTitle = `${title} | ${SITE_NAME}`
  const ogImage  = image ?? `${SITE_URL}/og-default.jpg`
  const canonUrl = canonical ?? (typeof window !== 'undefined' ? window.location.href : SITE_URL)

  const schemaArray = schema
    ? Array.isArray(schema)
      ? schema
      : [schema]
    : []

  return (
    <Helmet>
      {/* Primary */}
      <title>{fullTitle}</title>
      <meta name="description" content={description} />
      <link rel="canonical" href={canonUrl} />
      {noIndex && <meta name="robots" content="noindex,nofollow" />}

      {/* Open Graph */}
      <meta property="og:type"        content={type} />
      <meta property="og:title"       content={fullTitle} />
      <meta property="og:description" content={description} />
      <meta property="og:image"       content={ogImage} />
      <meta property="og:url"         content={canonUrl} />
      <meta property="og:site_name"   content={SITE_NAME} />
      <meta property="og:locale"      content="en_IN" />

      {/* Twitter */}
      <meta name="twitter:card"        content="summary_large_image" />
      <meta name="twitter:title"       content={fullTitle} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image"       content={ogImage} />
      <meta name="twitter:site"        content="@rasoiSetu" />

      {/* JSON-LD */}
      {schemaArray.map((s, i) => (
        <script key={i} type="application/ld+json">
          {JSON.stringify(s)}
        </script>
      ))}

      {children}
    </Helmet>
  )
}
