/**
 * Striking Distance (GSC Positions 5–15) Keyword & FAQ Configuration
 * Paste your exact Google Search Console queries per slug below.
 */

export const GSC_STRIKING_DISTANCE_MAP = {
  // Example:
  // 'delhi/singers': {
  //   h2s: ['Book Live Singers in Delhi for House Parties & Weddings'],
  //   extraFaqs: [
  //     {
  //       q: 'How much does a live singer for a house party in Delhi cost?',
  //       a: 'Verified acoustic and Bollywood singers for house parties in Delhi start from ₹5,999 with 0% agency commission.',
  //     },
  //   ],
  // },
};

export function getStrikingDistanceContent({ cityName, categoryName, slug, priceRange = '₹5,999–₹45,000' }) {
  const cat = categoryName || 'Live Artists';
  const catLower = cat.toLowerCase();
  const loc = cityName || 'India';
  const override = (slug && GSC_STRIKING_DISTANCE_MAP[slug]) || {};

  const defaultH2s = [
    `Top Verified ${cat} in ${loc} for Weddings, House Parties & Corporate Events`,
    `${cat} Pricing & Packages in ${loc} (0% Agency Fee)`,
  ];

  const defaultFaqs = [
    {
      q: `How much does it cost to book ${catLower} in ${loc}?`,
      a: `Verified ${catLower} in ${loc} typically range from ${priceRange} depending on event duration, sound setup, and date. You book directly with 0% agency commission.`,
    },
    {
      q: `How do I book verified ${catLower} in ${loc} on Magnevents?`,
      a: `Compare artist profiles, watch live performance videos, check transparent pricing, and lock your event date in under 60 seconds with our 100% Artist Arrival Guarantee.`,
    },
    {
      q: `Can I book ${catLower} in ${loc} for private house parties and sangeet nights?`,
      a: `Yes! Our ${loc} roster includes acoustic soloists, Bollywood/Sufi singers, DJs, and full live bands tailored for intimate house parties, sangeet, mehendi, and corporate galas.`,
    },
  ];

  return {
    h2s: override.h2s && override.h2s.length > 0 ? override.h2s : defaultH2s,
    faqs: [...(override.extraFaqs || []), ...defaultFaqs],
  };
}
