const SITE_URL = (typeof process !== 'undefined' && process.env?.SITE_URL) ? process.env.SITE_URL : 'https://www.maxiii.app';

export const SEO_CONFIG = {
  title: 'MAXIII: Calorie & Macro Tracker',
  description: 'MAXIII is a mobile calorie and macro tracker. Carbohydrates and fibre included by default, cooking yield calculations, and adaptive targets.',
  featuresTitle: 'Features | MAXIII',
  featuresDescription: 'Complete calorie and macro tracker features: raw to cooked yield calculations, adaptive daily targets, barcode scanning, customisation, and weight and progress tracking.',
  canonical: `${SITE_URL}/`,
  ogImage: `${SITE_URL}/preview-img.png`,
  twitterHandle: '@maxiiiapp',
  jsonLd: {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite',
        '@id': `${SITE_URL}/#website`,
        'name': 'Maxiii',
        'url': `${SITE_URL}/`,
        'publisher': {
          '@id': `${SITE_URL}/#organization`
        }
      },
      {
        '@type': 'Organization',
        '@id': `${SITE_URL}/#organization`,
        'name': 'Maxiii',
        'url': `${SITE_URL}/`,
        'logo': `${SITE_URL}/favicon.svg`
      },
      {
        '@type': 'MobileApplication',
        '@id': `${SITE_URL}/#app`,
        'name': 'MAXIII',
        'operatingSystem': 'iOS, Android',
        'applicationCategory': 'HealthApplication',
        'description': 'Mobile calorie and macro tracker with carbohydrates and fibre included by default, cooking yield calculations, and adaptive daily targets.',
        'publisher': {
          '@id': `${SITE_URL}/#organization`
        }
      }
    ]
  }
};
