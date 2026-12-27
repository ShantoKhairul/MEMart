import { useEffect, useState } from 'react';
import { FaFacebookMessenger } from 'react-icons/fa6';
import { messengerLink } from '../utils/messenger';

const GREETING = 'Assalamu Alaikum ME Mart! I want to know more about your hijab collection.';

export default function MessengerButton() {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let timer;
    const show = () => {
      setCopied(true);
      clearTimeout(timer);
      timer = setTimeout(() => setCopied(false), 8000);
    };
    window.addEventListener('order-text-copied', show);
    return () => {
      window.removeEventListener('order-text-copied', show);
      clearTimeout(timer);
    };
  }, []);

  return (
    <>
      {copied && (
        <div role="status" className="fixed bottom-24 left-4 z-[70] max-w-xs rounded-xl bg-gray-900 px-4 py-3 text-sm text-white shadow-lg">
          Order text copied. If the Messenger box is empty, paste it and press send.
        </div>
      )}

      <a
        href={messengerLink(GREETING)}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Order or chat on Messenger"
        className="group fixed bottom-6 right-6 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-[#0084FF] text-white shadow-lg transition hover:scale-105"
      >
        <span className="absolute inset-0 rounded-full bg-[#0084FF] opacity-30 motion-safe:animate-ping" />
        <FaFacebookMessenger size={28} className="relative" />
        <span className="pointer-events-none absolute right-16 whitespace-nowrap rounded-lg bg-gray-900 px-3 py-1.5 text-xs font-medium opacity-0 transition group-hover:opacity-100 group-focus-visible:opacity-100">
          Order / Chat on Messenger
        </span>
      </a>
    </>
  );
}
