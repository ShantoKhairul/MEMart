import { Link } from 'react-router-dom';
import { FaWhatsapp } from 'react-icons/fa6';
import {
  BRAND_NAME, TAGLINE, DEVELOPER_NAME, DEVELOPER_ROLE, GITHUB_URL, LINKEDIN_URL,
  DEVELOPER_WHATSAPP, DEVELOPER_WHATSAPP_URL,
} from '../utils/brand';
import { GithubIcon, LinkedinIcon } from './SocialIcons';
import ContactList from './ContactList';

const developerLinks = [
  [GITHUB_URL, 'GitHub', GithubIcon],
  [LINKEDIN_URL, 'LinkedIn', LinkedinIcon],
  [DEVELOPER_WHATSAPP_URL, DEVELOPER_WHATSAPP, FaWhatsapp],
];
const links = [['/', 'Store'], ['/cart', 'Cart'], ['/orders', 'My Orders'], ['/about', 'About Us']];

export default function Footer() {
  return (
    <footer className="bg-plum text-white">
      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-10 px-4 py-12 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <Link to="/" className="inline-flex items-center gap-3">
            <img src="/logo.png" alt={`${BRAND_NAME} logo`} className="h-12 w-12 rounded-lg bg-white object-cover" />
            <span className="text-xl font-bold">{BRAND_NAME}</span>
          </Link>
          <p lang="bn" className="mt-4 max-w-xs text-sm leading-relaxed text-slate-200">{TAGLINE}</p>
        </div>

        <div className="lg:mx-auto">
          <h3 className="mb-4 text-sm font-semibold uppercase tracking-wide">Quick Links</h3>
          <ul className="space-y-2 text-sm">
            {links.map(([to, label]) => (
              <li key={to}><Link to={to} className="text-slate-200 hover:text-white hover:underline">{label}</Link></li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="mb-4 text-sm font-semibold uppercase tracking-wide">Contact Us</h3>
          <ContactList className="text-slate-200" />
        </div>

        <div>
          <h3 className="mb-4 text-sm font-semibold uppercase tracking-wide">Developer</h3>
          <div className="flex items-center gap-3">
            <img src="/developer.jpg" alt={DEVELOPER_NAME} loading="lazy"
              onError={(e) => { e.currentTarget.style.display = 'none'; }}
              className="h-14 w-14 shrink-0 rounded-full border-2 border-brand object-cover" />
            <div>
              <p className="font-semibold">{DEVELOPER_NAME}</p>
              <p className="text-sm leading-snug text-slate-300">{DEVELOPER_ROLE}</p>
            </div>
          </div>
          <ul className="mt-4 space-y-3 text-sm">
            {developerLinks.map(([href, label, Icon]) => (
              <li key={href}>
                <a href={href} target="_blank" rel="noopener noreferrer" aria-label={`${DEVELOPER_NAME} on ${label}`}
                  className="inline-flex items-center gap-3 text-slate-200 hover:text-white hover:underline">
                  <Icon size={18} /> {label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="border-t border-white/20 py-4 text-center text-xs text-slate-200">
        <p>© {new Date().getFullYear()} {BRAND_NAME}. All rights reserved.</p>
        <p className="mt-1">
          Developed by{' '}
          <a href="https://wa.me/8801845759793" target="_blank" rel="noopener noreferrer" className="hover:underline">{DEVELOPER_NAME}</a>
        </p>
      </div>
    </footer>
  );
}