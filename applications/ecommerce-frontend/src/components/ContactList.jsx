import { MapPin, Phone, Mail } from 'lucide-react';
import { FaFacebook, FaFacebookMessenger } from 'react-icons/fa6';
import { CONTACT_ADDRESS, CONTACT_PHONE, CONTACT_EMAIL, FACEBOOK_PAGE_URL, MESSENGER_URL } from '../utils/brand';

const rows = [
  [MapPin, CONTACT_ADDRESS],
  [Phone, CONTACT_PHONE, `tel:${CONTACT_PHONE}`],
  [Mail, CONTACT_EMAIL, `mailto:${CONTACT_EMAIL}`],
  [FaFacebook, 'facebook.com/memart400', FACEBOOK_PAGE_URL],
  [FaFacebookMessenger, 'Message us on Messenger', MESSENGER_URL],
];

export default function ContactList({ className = '' }) {
  return (
    <ul className={`space-y-3 text-sm ${className}`}>
      {rows.map(([Icon, text, href]) => (
        <li key={text} className="flex items-center gap-3">
          <Icon size={18} className="shrink-0" />
          {href ? (
            <a href={href} className="break-all hover:underline"
              {...(href.startsWith('http') && { target: '_blank', rel: 'noopener noreferrer' })}>
              {text}
            </a>
          ) : (
            <span>{text}</span>
          )}
        </li>
      ))}
    </ul>
  );
}
