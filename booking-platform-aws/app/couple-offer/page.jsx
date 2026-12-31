import CoupleOfferForm from '@/app/components/campaign/CoupleOfferForm';

export const metadata = {
  title: 'Feb Special Couple Offer | Extra 20% OFF + 1 Free Dedicated Song | Magnevents',
  description:
    'Book a live singer, guitarist, violinist, or DJ for your February couple celebration, wedding, proposal, or anniversary. Use code COUPLE20 for extra 20% OFF + 1 free dedicated song.',
  alternates: {
    canonical: 'https://www.magnevents.in/couple-offer',
  },
};

export default function CoupleOfferPage() {
  return (
    <main
      style={{
        minHeight: '80vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '48px 16px 64px',
        background: 'radial-gradient(circle at top, #2E1518 0%, #110B0C 60%)',
      }}
    >
      <div style={{ textAlign: 'center', maxWidth: '520px', marginBottom: '24px' }}>
        <h1
          style={{
            margin: '0 0 10px',
            fontSize: 'clamp(1.6rem, 4vw, 2.25rem)',
            fontWeight: 800,
            color: '#FFFFFF',
            lineHeight: 1.2,
          }}
        >
          Feb Special <span style={{ color: '#FDE08D' }}>Couple Offer</span>
        </h1>
        <p style={{ margin: 0, fontSize: '14.5px', color: 'rgba(245, 240, 233, 0.82)', lineHeight: 1.5 }}>
          Lock your February date with just your phone number and event date to unlock{' '}
          <strong>Extra 20% OFF + 1 Complimentary Dedicated Song</strong> performed just for you.
        </p>
      </div>

      <CoupleOfferForm />
    </main>
  );
}
