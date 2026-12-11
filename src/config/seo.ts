const SITE_URL = (typeof process !== 'undefined' && process.env?.SITE_URL) ? process.env.SITE_URL : 'https://www.maxiii.app';

export const SEO_CONFIG = {
  title: 'Maxiii: Calorie & Macro Tracker',
  description: 'Maxiii is your nutrition and fitness companion. Track calories, macros, and micronutrients accurately, even in home-cooked meals. With adaptive daily targets that adjust to your progress, Maxiii helps you build healthier habits, stay consistent, and become the best version of yourself.',
  featuresTitle: 'Features | Maxiii',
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
        'name': 'Maxiii',
        'operatingSystem': 'iOS, Android',
        'applicationCategory': 'HealthApplication',
        'description': 'Maxiii is your nutrition and fitness companion. Track calories, macros, and micronutrients accurately, even in home-cooked meals. With adaptive daily targets that adjust to your progress, Maxiii helps you build healthier habits, stay consistent, and become the best version of yourself.',
        'url': `${SITE_URL}/`,
        'publisher': {
          '@id': `${SITE_URL}/#organization`
        }
      }
    ]
  }
};
