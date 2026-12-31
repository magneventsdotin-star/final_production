import React from 'react';
import { getStrikingDistanceContent } from '@/lib/seo/seoKeywordsConfig';

export default function SeoFaqSection({ cityName, categoryName, slug, priceRange }) {
  const { h2s, faqs } = getStrikingDistanceContent({
    cityName,
    categoryName,
    slug,
    priceRange,
  });

  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((item) => ({
      '@type': 'Question',
      name: item.q,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.a,
      },
    })),
  };

  return (
    <section
      aria-label="Frequently Asked Questions"
      style={{
        maxWidth: '1160px',
        margin: '32px auto 0',
        padding: '28px 20px',
        borderRadius: '18px',
        background: 'rgba(255, 255, 255, 0.03)',
        border: '1px solid rgba(255, 255, 255, 0.08)',
      }}
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />

      {h2s.map((heading, idx) => (
        <h2
          key={idx}
          style={{
            fontSize: idx === 0 ? '20px' : '16px',
            fontWeight: 700,
            color: '#F5F0E9',
            margin: idx === 0 ? '0 0 12px' : '0 0 18px',
            lineHeight: 1.35,
          }}
        >
          {heading}
        </h2>
      ))}

      <div style={{ display: 'grid', gap: '12px' }}>
        {faqs.map((item, idx) => (
          <details
            key={idx}
            open={idx === 0}
            style={{
              padding: '14px 16px',
              borderRadius: '12px',
              background: 'rgba(255, 255, 255, 0.025)',
              border: '1px solid rgba(255, 255, 255, 0.07)',
            }}
          >
            <summary
              style={{
                cursor: 'pointer',
                fontWeight: 600,
                fontSize: '14.5px',
                color: '#FDE08D',
                listStyle: 'none',
              }}
            >
              {item.q}
            </summary>
            <p
              style={{
                margin: '8px 0 0',
                fontSize: '13.5px',
                color: 'rgba(245, 240, 233, 0.82)',
                lineHeight: 1.6,
              }}
            >
              {item.a}
            </p>
          </details>
        ))}
      </div>
    </section>
  );
}
