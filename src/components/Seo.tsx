import { Helmet } from 'react-helmet-async';

type SeoProps = {
  title: string;
  description: string;
  path: string;
  noindex?: boolean;
};

export default function Seo({ title, description, path, noindex = false }: SeoProps) {
  const url = `https://www.maxiii.app${path}`;
  return (
    <Helmet>
      <title>{title}</title>
      <meta name="description" content={description} />
      <link rel="canonical" href={url} />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content={url} />
      <meta name="robots" content={noindex ? 'noindex, follow' : 'index, follow'} />
    </Helmet>
  );
}

