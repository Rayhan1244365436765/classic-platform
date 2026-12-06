import { PageShell } from '../components/PageShell';
import { TELEGRAM_URL, WHATSAPP_URL } from '../utils/support';

const FAQ: { q: string; a: string }[] = [
  {
    q: 'How do I deposit?',
    a: 'Open the Lobby, tap Deposit, enter an amount and send the request. An operator reviews it and credits your balance once approved.',
  },
  {
    q: 'How do I withdraw?',
    a: 'Tap Withdraw in the Cashier. The amount is held from your balance right away and refunded automatically if the request is rejected.',
  },
  {
    q: 'Are the games fair?',
    a: 'Every round is provably fair: the server commits to a hash of its seed before you play, so results cannot be changed afterwards.',
  },
  {
    q: 'I forgot my password.',
    a: 'Contact customer service on WhatsApp or Telegram with your registered phone number.',
  },
];

export default function Support() {
  return (
    <PageShell title="Customer Service">
      <section className="pg__contacts" aria-label="Contact us">
        <a className="pg__contact pg__contact--wa" href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer">
          <span aria-hidden="true">💬</span>
          <strong>WhatsApp</strong>
          <small>Chat with support</small>
        </a>

        <a className="pg__contact pg__contact--tg" href={TELEGRAM_URL} target="_blank" rel="noopener noreferrer">
          <span aria-hidden="true">✈️</span>
          <strong>Telegram</strong>
          <small>Chat with support</small>
        </a>
      </section>

      <section className="pg__card" aria-label="FAQ">
        <h2 className="pg__h2">FAQ</h2>
        {FAQ.map((item) => (
          <details key={item.q} className="pg__faq">
            <summary>{item.q}</summary>
            <p>{item.a}</p>
          </details>
        ))}
      </section>
    </PageShell>
  );
}
