/**
 * Central High-CTR Metadata Builder for Magnevents SEO Pages
 * Enforces title <= 60 chars and description <= 155 chars.
 */

export function extractMinPrice(priceRange) {
  if (!priceRange) return '₹5,999';
  const match = String(priceRange).match(/₹[\d,]+/);
  return match ? match[0] : '₹5,999';
}

export function buildHighCtrTitle({ categoryName, cityName, minPrice }) {
  const cat = categoryName || 'Live Artists';
  const price = minPrice || '₹5,999';

  if (cityName) {
    const full = `Book Verified ${cat} in ${cityName} from ${price} | 0% Fee`;
    if (full.length <= 60) return full;

    const noPrice = `Book Verified ${cat} in ${cityName} | 0% Fee`;
    if (noPrice.length <= 60) return noPrice;

    const compact = `${cat} in ${cityName} from ${price} | 0% Fee`;
    if (compact.length <= 60) return compact;

    return `${cat} in ${cityName} | Magnevents`.slice(0, 60);
  }

  const national = `Book Verified ${cat} from ${price} | 0% Fee`;
  if (national.length <= 60) return national;
  return `Book Verified ${cat} | 0% Fee`.slice(0, 60);
}

export function buildHighCtrDescription({ categoryName, cityName }) {
  const catLower = (categoryName || 'live artists').toLowerCase();
  const locPart = cityName ? ` in ${cityName}` : ' across India';
  const full = `Hire top-rated, verified ${catLower}${locPart} for weddings, corporate & private events. Compare prices, watch videos & book directly with 0% agency fee.`;
  if (full.length <= 155) return full;

  const compact = `Hire verified ${catLower}${locPart} for weddings & events. Compare prices, watch videos & book directly with 0% agency fee.`;
  return compact.slice(0, 155);
}
