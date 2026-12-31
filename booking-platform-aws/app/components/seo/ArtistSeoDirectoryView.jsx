import Link from 'next/link';
import CityHeroBookingForm from '@/app/components/city/CityHeroBookingForm';
import SeoFaqSection from '@/app/components/seo/SeoFaqSection';
import RelatedLinksSection from '@/app/components/seo/RelatedLinksSection';
import '@/app/seo-pages.css';

export default function ArtistSeoDirectoryView({
  breadcrumbs = [],
  badge = 'Verified Direct Artist Booking',
  h1,
  leadDescription,
  cityName = 'India',
  highlights = [],
  categories = [],
  genres = [],
  artists = [],
  artistsHeading = 'Verified Performers Available',
  priceNote = '',
  logisticsNotes = [],
  faqs = [],
  relatedLinks = [],
  schemas = [],
  emptyInventoryNotice = '',
}) {
  return (
    <main className="city-landing-page">
      {schemas.length > 0 && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(schemas) }}
        />
      )}

      <section
        className="city-hero"
        style={{
          background:
            'radial-gradient(1200px 520px at 15% 15%, rgba(168, 48, 76, 0.34), transparent 60%), radial-gradient(900px 460px at 85% 20%, rgba(232, 185, 67, 0.14), transparent 55%), linear-gradient(160deg, #1b0f14 0%, #241219 48%, #140c10 100%)',
          borderBottom: '1px solid rgba(232, 185, 67, 0.22)',
          padding: '44px 0 56px',
        }}
      >
        <div className="city-hero-inner" style={{ maxWidth: '1400px', margin: '0 auto', padding: '0 20px', alignItems: 'center', gap: '36px' }}>
          <div className="city-hero-left" style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>
            <nav aria-label="Breadcrumb" style={{ fontSize: '0.84rem', marginBottom: '16px', color: 'rgba(245, 236, 230, 0.68)' }}>
              {breadcrumbs.map((bc, idx) => (
                <span key={bc.href || bc.name}>
                  {idx > 0 && <span style={{ margin: '0 6px', opacity: 0.5 }}>/</span>}
                  {idx < breadcrumbs.length - 1 ? (
                    <Link href={bc.href} style={{ color: '#f3c669', textDecoration: 'none', fontWeight: 500 }}>
                      {bc.name}
                    </Link>
                  ) : (
                    <span style={{ color: '#ffffff', fontWeight: 600 }}>{bc.name}</span>
                  )}
                </span>
              ))}
            </nav>

            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                width: 'fit-content',
                padding: '6px 14px',
                borderRadius: '999px',
                background: 'rgba(228, 95, 96, 0.16)',
                border: '1px solid rgba(228, 95, 96, 0.42)',
                color: '#ffb4b5',
                fontSize: '0.76rem',
                fontWeight: 700,
                letterSpacing: '0.07em',
                textTransform: 'uppercase',
                marginBottom: '16px',
              }}
            >
              <span style={{ width: '7px', height: '7px', borderRadius: '999px', background: '#E45F60', boxShadow: '0 0 8px rgba(228,95,96,0.9)' }} />
              {badge}
            </span>

            <h1 style={{ fontSize: 'clamp(2rem, 3.6vw, 3.1rem)', lineHeight: 1.12, fontWeight: 800, color: '#ffffff', margin: '0 0 16px', letterSpacing: '-0.02em' }}>
              {h1}
            </h1>

            <p style={{ fontSize: '1.05rem', lineHeight: 1.68, color: 'rgba(245, 236, 230, 0.84)', maxWidth: '64ch', margin: '0 0 22px' }}>
              {leadDescription}
            </p>

            {highlights.length > 0 && (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', marginBottom: '22px' }}>
                {highlights.map((h) => (
                  <span
                    key={h}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                      padding: '8px 14px',
                      borderRadius: '10px',
                      background: 'rgba(255, 255, 255, 0.08)',
                      border: '1px solid rgba(255, 255, 255, 0.16)',
                      backdropFilter: 'blur(6px)',
                      fontSize: '0.84rem',
                      fontWeight: 600,
                      color: '#fff7f2',
                    }}
                  >
                    <span style={{ color: '#f3c669', fontSize: '0.8rem' }}>✦</span>
                    {h}
                  </span>
                ))}
              </div>
            )}

            {priceNote && (
              <div
                style={{
                  fontSize: '0.93rem',
                  lineHeight: 1.55,
                  color: '#fdecc8',
                  background: 'rgba(232, 185, 67, 0.12)',
                  border: '1px solid rgba(232, 185, 67, 0.38)',
                  borderLeft: '4px solid #E8B943',
                  borderRadius: '12px',
                  padding: '12px 16px',
                  maxWidth: '62ch',
                }}
              >
                <strong style={{ color: '#f3c669' }}>Direct Pricing Transparency:</strong> {priceNote}
              </div>
            )}
          </div>

          <div className="city-hero-right">
            <CityHeroBookingForm cityName={cityName} />
          </div>
        </div>
      </section>

      {categories.length > 0 && (
        <section style={{ maxWidth: '1400px', margin: '0 auto', padding: '36px 20px 10px' }}>
          <h2 style={{ fontSize: '1.5rem', fontWeight: 800, color: '#241219', marginBottom: '16px', letterSpacing: '-0.01em' }}>
            Available Artist Categories in {cityName}
          </h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: '14px' }}>
            {categories.map((cat) => (
              <Link
                key={cat.href}
                href={cat.href}
                style={{
                  display: 'block',
                  background: '#ffffff',
                  border: '1px solid #e4d4ca',
                  borderTop: '3px solid #7E3044',
                  borderRadius: '14px',
                  padding: '16px 18px',
                  textDecoration: 'none',
                  color: '#241219',
                  boxShadow: '0 4px 14px rgba(36, 18, 25, 0.05)',
                }}
              >
                <div style={{ fontWeight: 700, fontSize: '1.02rem', color: '#7E3044', marginBottom: '6px' }}>
                  {cat.name}
                </div>
                <div style={{ fontSize: '0.84rem', color: '#5c4b46', fontWeight: 500 }}>
                  {cat.count > 0 ? `${cat.count} verified ${cat.count === 1 ? 'performer' : 'performers'}` : 'Regional availability'}
                  {cat.priceRange ? ` • ${cat.priceRange}` : ''}
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {genres.length > 0 && (
        <section style={{ maxWidth: '1400px', margin: '0 auto', padding: '28px 20px 8px' }}>
          <div
            style={{
              background: '#ffffff',
              border: '1px solid #e4d4ca',
              borderRadius: '16px',
              padding: '20px 22px',
              boxShadow: '0 4px 16px rgba(36, 18, 25, 0.04)',
            }}
          >
            <h2 style={{ fontSize: '1.15rem', fontWeight: 800, color: '#241219', margin: '0 0 12px' }}>
              Popular Genres &amp; Performance Styles
            </h2>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
              {genres.slice(0, 18).map((g) => (
                <span
                  key={g}
                  style={{
                    padding: '6px 14px',
                    borderRadius: '999px',
                    background: 'linear-gradient(180deg, #fff5f5 0%, #f9ecee 100%)',
                    border: '1px solid #e3bfc6',
                    color: '#7E3044',
                    fontSize: '0.83rem',
                    fontWeight: 700,
                  }}
                >
                  {g}
                </span>
              ))}
            </div>
          </div>
        </section>
      )}

      <section style={{ maxWidth: '1400px', margin: '0 auto', padding: '32px 20px 40px' }}>
        <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px', marginBottom: '20px' }}>
          <h2 style={{ fontSize: '1.65rem', fontWeight: 800, color: '#241219', margin: 0, letterSpacing: '-0.015em' }}>
            {artistsHeading}
          </h2>
          {artists.length > 0 && (
            <span style={{ fontSize: '0.85rem', fontWeight: 700, color: '#7E3044', background: 'rgba(126, 48, 68, 0.1)', padding: '5px 12px', borderRadius: '999px' }}>
              {artists.length} Verified {artists.length === 1 ? 'Match' : 'Matches'}
            </span>
          )}
        </div>

        {emptyInventoryNotice && (
          <p style={{ marginBottom: '18px', padding: '14px 18px', background: '#fff8ec', border: '1px solid #ebd19a', borderRadius: '12px', color: '#5c4318', fontWeight: 500 }}>
            {emptyInventoryNotice}
          </p>
        )}

        {artists.length > 0 ? (
          <>
            <style>{`
              .seo-artist-grid {
                display: grid;
                grid-template-columns: repeat(auto-fill, minmax(275px, 1fr));
                gap: 20px;
              }
              .seo-mobile-swipe-hint {
                display: none;
              }
              @media (max-width: 768px) {
                .seo-mobile-swipe-hint {
                  display: inline-flex;
                  align-items: center;
                  gap: 4px;
                  font-size: 0.78rem;
                  font-weight: 700;
                  color: #7E3044;
                  margin-bottom: 10px;
                }
                .seo-artist-grid {
                  display: flex;
                  overflow-x: auto;
                  scroll-snap-type: x mandatory;
                  -webkit-overflow-scrolling: touch;
                  gap: 14px;
                  padding: 4px 2px 12px;
                  scrollbar-width: none;
                }
                .seo-artist-grid::-webkit-scrollbar {
                  display: none;
                }
                .seo-artist-card {
                  flex: 0 0 82vw;
                  max-width: 300px;
                  scroll-snap-align: start;
                }
              }
            `}</style>
            <div className="seo-mobile-swipe-hint">Swipe to explore artists →</div>
            <div className="seo-artist-grid">
              {artists.slice(0, 8).map((artist) => (
                <article
                  key={artist.slug || artist.id}
                  className="seo-artist-card"
                  style={{
                    background: '#ffffff',
                    border: '1px solid #e4d4ca',
                    borderRadius: '16px',
                    overflow: 'hidden',
                    display: 'flex',
                    flexDirection: 'column',
                    boxShadow: '0 8px 24px rgba(36, 18, 25, 0.07)',
                  }}
                >
                  <Link href={`/artist/${artist.slug}`} style={{ textDecoration: 'none', color: 'inherit', display: 'flex', flexDirection: 'column', height: '100%' }}>
                  {artist.img && (
                    <div style={{ position: 'relative', width: '100%', height: '210px', overflow: 'hidden', background: '#1e1217' }}>
                      <img
                        src={artist.img}
                        alt={`${artist.public_alias || artist.name} - ${artist.category} in ${artist.city}`}
                        loading="lazy"
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                      />
                      <span
                        style={{
                          position: 'absolute',
                          top: '12px',
                          left: '12px',
                          padding: '4px 10px',
                          borderRadius: '999px',
                          background: 'rgba(20, 12, 16, 0.78)',
                          border: '1px solid rgba(255, 255, 255, 0.2)',
                          color: '#f3c669',
                          fontSize: '0.72rem',
                          fontWeight: 700,
                          letterSpacing: '0.03em',
                          backdropFilter: 'blur(4px)',
                        }}
                      >
                        ✓ VERIFIED
                      </span>
                    </div>
                  )}
                  <div style={{ padding: '16px 18px', display: 'flex', flexDirection: 'column', flexGrow: 1 }}>
                    <h3 style={{ fontSize: '1.15rem', fontWeight: 800, color: '#241219', margin: '0 0 4px' }}>
                      {artist.public_alias || artist.name}
                    </h3>
                    <div style={{ fontSize: '0.85rem', fontWeight: 700, color: '#7E3044', marginBottom: '6px' }}>
                      {artist.category}{artist.subCategory ? ` • ${artist.subCategory}` : ''}
                    </div>
                    <div style={{ fontSize: '0.84rem', color: '#5c4b46', marginBottom: '14px' }}>
                      📍 {artist.city}{artist.state ? `, ${artist.state}` : ''}
                    </div>
                    <div
                      style={{
                        marginTop: 'auto',
                        paddingTop: '12px',
                        borderTop: '1px solid #f0e6df',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '8px',
                      }}
                    >
                      <div style={{ fontSize: '0.94rem', fontWeight: 800, color: '#241219' }}>
                        {artist.price_min ? `₹${Number(artist.price_min).toLocaleString('en-IN')}+` : 'On Request'}
                      </div>
                      <span
                        style={{
                          padding: '6px 12px',
                          borderRadius: '8px',
                          background: '#E45F60',
                          color: '#ffffff',
                          fontSize: '0.8rem',
                          fontWeight: 700,
                        }}
                      >
                        View Profile →
                      </span>
                    </div>
                  </div>
                </Link>
              </article>
            ))}
          </div>
          </>
        ) : (
          <div style={{ background: '#ffffff', border: '1px solid #e4d4ca', borderRadius: '14px', padding: '24px', color: '#453e3b', boxShadow: '0 4px 14px rgba(36, 18, 25, 0.04)' }}>
            No verified artists currently listed in this exact filter. Browse all{' '}
            <Link href="/artists" style={{ color: '#E45F60', fontWeight: 700 }}>
              verified artists across India
            </Link>{' '}
            or submit an inquiry above for regional availability.
          </div>
        )}
      </section>

      {logisticsNotes.length > 0 && (
        <section style={{ maxWidth: '1400px', margin: '0 auto', padding: '8px 20px 32px' }}>
          <h2 style={{ fontSize: '1.4rem', fontWeight: 800, color: '#241219', marginBottom: '14px' }}>
            Local Booking Logistics &amp; Venue Notes — {cityName}
          </h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '16px' }}>
            {logisticsNotes.map((note) => (
              <div
                key={note.title}
                style={{
                  background: '#ffffff',
                  border: '1px solid #e4d4ca',
                  borderLeft: '4px solid #7E3044',
                  borderRadius: '14px',
                  padding: '18px 20px',
                  boxShadow: '0 4px 14px rgba(36, 18, 25, 0.04)',
                }}
              >
                <h3 style={{ fontSize: '1rem', fontWeight: 800, color: '#7E3044', margin: '0 0 6px' }}>{note.title}</h3>
                <p style={{ fontSize: '0.9rem', lineHeight: 1.6, color: '#4a3d39', margin: 0 }}>{note.body}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {faqs.length > 0 && (
        <section style={{ maxWidth: '1400px', margin: '0 auto', padding: '12px 20px 40px' }}>
          <h2 style={{ fontSize: '1.45rem', fontWeight: 800, color: '#241219', marginBottom: '16px' }}>
            Frequently Asked Questions
          </h2>
          <div style={{ display: 'grid', gap: '12px' }}>
            {faqs.map((faq) => (
              <details
                key={faq.q}
                open
                style={{
                  background: '#ffffff',
                  border: '1px solid #e4d4ca',
                  borderRadius: '12px',
                  padding: '16px 20px',
                  boxShadow: '0 4px 12px rgba(36, 18, 25, 0.04)',
                }}
              >
                <summary style={{ fontWeight: 700, fontSize: '1rem', color: '#241219', cursor: 'pointer' }}>
                  {faq.q}
                </summary>
                <p style={{ marginTop: '10px', marginBottom: 0, fontSize: '0.93rem', lineHeight: 1.65, color: '#4a3d39' }}>
                  {faq.a}
                </p>
              </details>
            ))}
          </div>
        </section>
      )}

      {relatedLinks.length > 0 && (
        <section style={{ maxWidth: '1400px', margin: '0 auto', padding: '8px 20px 56px' }}>
          <h2 style={{ fontSize: '1.3rem', fontWeight: 800, color: '#241219', marginBottom: '14px' }}>
            Explore Nearby Locations &amp; Artist Categories
          </h2>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
            {relatedLinks.map((lnk) => (
              <Link
                key={lnk.href}
                href={lnk.href}
                style={{
                  padding: '9px 15px',
                  background: '#ffffff',
                  border: '1px solid #e3bfc6',
                  borderRadius: '999px',
                  fontSize: '0.86rem',
                  fontWeight: 700,
                  color: '#7E3044',
                  textDecoration: 'none',
                  boxShadow: '0 2px 8px rgba(36, 18, 25, 0.04)',
                }}
              >
                {lnk.label} →
              </Link>
            ))}
          </div>
        </section>
      )}
      <SeoFaqSection
        cityName={cityName}
        categoryName={badge || 'Live Artists'}
        priceRange="₹5,999–₹45,000"
      />
      <RelatedLinksSection
        cityName={cityName}
        citySlug={String(cityName || 'delhi').toLowerCase().replace(/\s+/g, '-')}
        categoryName="Singers"
        categorySlug="singers"
      />
    </main>
  );
}
