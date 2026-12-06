import { CUSTOMER_SERVICE_URL, TELEGRAM_URL, WHATSAPP_URL } from '../utils/support';
import { HeadsetIcon, TelegramIcon, WhatsAppIcon } from './Icons';

/**
 * Fixed bottom-right contact buttons: WhatsApp, Telegram and customer service.
 * Each one is a real link that opens in a new tab.
 */
export function FloatingSupport() {
  return (
    <div className="support" aria-label="Support">
      <a
        className="support__btn support__btn--wa"
        href={WHATSAPP_URL}
        target="_blank"
        rel="noopener noreferrer"
        title="WhatsApp"
        aria-label="Chat with support on WhatsApp"
      >
        <WhatsAppIcon className="support__icon" />
      </a>
      <a
        className="support__btn support__btn--tg"
        href={TELEGRAM_URL}
        target="_blank"
        rel="noopener noreferrer"
        title="Telegram"
        aria-label="Chat with support on Telegram"
      >
        <TelegramIcon className="support__icon" />
      </a>
      <a
        className="support__btn support__btn--cs"
        href={CUSTOMER_SERVICE_URL}
        target="_blank"
        rel="noopener noreferrer"
        title="Customer support"
        aria-label="Contact customer support"
      >
        <HeadsetIcon className="support__icon" />
      </a>
    </div>
  );
}

export default FloatingSupport;
