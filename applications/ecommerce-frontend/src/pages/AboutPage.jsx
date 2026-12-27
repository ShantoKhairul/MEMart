import { FaWhatsapp } from 'react-icons/fa';
import { Link } from 'react-router-dom';
import ContactList from '../components/ContactList';
import {
  Atom, Server, Route, Database, CreditCard, Globe, Container,
  Search, ShieldCheck, Wallet, Truck, ArrowRight,
} from 'lucide-react';
import { GithubIcon, LinkedinIcon } from '../components/SocialIcons';
import { BRAND_NAME, TAGLINE, DEVELOPER_NAME, GITHUB_URL, LINKEDIN_URL } from '../utils/brand';

// Full class names are written out (not built from pieces) so Tailwind can detect them.
const techStack = [
  { name: 'React', icon: Atom, role: 'The storefront UI, built with Vite and Tailwind CSS', color: 'bg-sky-50 text-sky-600 ring-sky-100' },
  { name: 'Node.js', icon: Server, role: 'The JavaScript runtime that powers the backend', color: 'bg-green-50 text-green-600 ring-green-100' },
  { name: 'Express.js', icon: Route, role: 'REST API routes, controllers and JWT-protected middleware', color: 'bg-slate-100 text-slate-700 ring-slate-200' },
  { name: 'MongoDB', icon: Database, role: 'Document database for products, carts and orders', color: 'bg-emerald-50 text-emerald-600 ring-emerald-100' },
  { name: 'Stripe', icon: CreditCard, role: 'Secure card payments through hosted Checkout', color: 'bg-violet-50 text-violet-600 ring-violet-100' },
  { name: 'Nginx', icon: Globe, role: 'Serves the frontend and routes traffic to the API', color: 'bg-lime-50 text-lime-700 ring-lime-100' },
  { name: 'Docker', icon: Container, role: 'Containers that run the whole stack the same way everywhere', color: 'bg-blue-50 text-blue-600 ring-blue-100' },
];

const features = [
  { icon: Search, title: 'Easy discovery', text: 'Search by name and filter by category to find products quickly.' },
  { icon: Wallet, title: 'Pay your way', text: 'Pay by card with Stripe, or choose Cash on Delivery.' },
  { icon: Truck, title: 'Track your orders', text: 'Follow every order from processing to shipped to delivered.' },
  { icon: ShieldCheck, title: 'Secure by design', text: 'Hashed passwords and server-side checks on every protected action.' },
];

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      {/* Hero */}
      <section className="text-center">
        <img src="/logo.png" alt={`${BRAND_NAME} logo`} className="mx-auto h-24 w-24 object-contain" />
        <h1 className="mt-4 text-4xl font-bold tracking-tight">
          About <span className="text-[#FF6B00]">{BRAND_NAME}</span>
        </h1>
        <p lang="bn" className="mt-3 text-lg text-slate-600">{TAGLINE}</p>
      </section>

      {/* Story */}
      <section className="mx-auto mt-12 max-w-3xl text-center">
        <h2 className="text-2xl font-bold">Our story</h2>
        <p lang="bn" className="mt-4 leading-relaxed text-slate-600">
          একটি সহজ বিশ্বাস থেকেই ME Mart-এর যাত্রা শুরু—প্রতিটি নারীই এমন শালীন ও রুচিশীল পোশাকের দাবিদার, যা প্রতিদিনের ব্যস্ততায় দেবে সর্বোচ্চ আরাম, স্বস্তি এবং আভিজাত্য। প্রিমিয়াম মানের কাপড় আর স্নিগ্ধ ডিজাইনের সমন্বয়ে পর্দাকে আরও সহজ ও সুন্দর করে তোলার ছোট্ট একটি স্বপ্ন থেকেই আজকের এই প্ল্যাটফর্ম।
        </p>
        <p lang="bn" className="mt-4 leading-relaxed text-slate-600">
          আমাদের প্রতিটি কালেকশন অত্যন্ত যত্ন ও ভালোবাসার সাথে বাছাই করা। ME Mart শুধু পণ্য পৌঁছে দেয় না, বরং প্রতিটি নারীর প্রতিদিনের আত্মবিশ্বাস ও স্নিগ্ধতার বিশ্বস্ত সঙ্গী হয়ে থাকতে চায়।
        </p>
      </section>

      {/* Contact */}
      <section className="mx-auto mt-12 max-w-xl rounded-2xl border border-[#B76E79]/40 bg-white p-6 shadow-sm">
        <h2 className="mb-4 text-center text-2xl font-bold text-[#9E5863]">Contact Us</h2>
        <ContactList className="text-slate-700" />
      </section>

      {/* Features */}
      <section className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {features.map(({ icon: Icon, title, text }) => (
          <div key={title} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
              <Icon size={22} />
            </div>
            <h3 className="mt-4 font-semibold">{title}</h3>
            <p className="mt-1 text-sm text-slate-500">{text}</p>
          </div>
        ))}
      </section>

      {/* Tech stack */}
      <section className="mt-16">
        <div className="text-center">
          <h2 className="text-2xl font-bold">Built with</h2>
          <p className="mt-2 text-slate-500">The technologies behind {BRAND_NAME}</p>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {techStack.map(({ name, icon: Icon, role, color }) => (
            <div
              key={name}
              className="flex gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
            >
              <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ring-1 ${color}`}>
                <Icon size={22} />
              </div>
              <div>
                <h3 className="font-semibold">{name}</h3>
                <p className="mt-0.5 text-sm text-slate-500">{role}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Developer profile card */}
      <section className="mt-16">
        <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
          <div className="h-24 bg-gradient-to-r from-indigo-600 via-indigo-500 to-sky-500" />

          <div className="-mt-14 flex flex-col items-center gap-6 px-6 pb-10 text-center md:flex-row md:items-start md:text-left">
            <img
              src="/developer.jpg"
              alt={`${DEVELOPER_NAME}, developer of ${BRAND_NAME}`}
              className="h-36 w-36 shrink-0 rounded-full object-cover shadow-lg ring-4 ring-white"
            />

            <div className="flex-1 md:pt-16">
              <p className="text-sm font-medium uppercase tracking-wide text-indigo-600">Meet the developer</p>
              <h2 className="mt-1 text-2xl font-bold">Developed by {DEVELOPER_NAME}</h2>
              <p className="mt-1 font-medium text-slate-500">DevOps Engineer</p>
              <p className="mt-3 max-w-2xl text-slate-600">
                I enjoy turning ideas into working products: designing React interfaces, building
                Node.js APIs and shipping everything in containers. {BRAND_NAME} is a hands-on
                project that brings those skills together.
              </p>

              <div className="mt-5 flex flex-wrap justify-center gap-3 md:justify-start">
                <a
                  href={GITHUB_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-slate-700"
                >
                  <GithubIcon size={18} /> GitHub
                </a>
                <a
                  href={LINKEDIN_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-lg bg-[#0A66C2] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-[#084e96]"
                >
                  <LinkedinIcon size={18} /> LinkedIn
                </a>
                <a
                  href="https://wa.me/8801845759793"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-lg bg-green-700 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-green-800"
                >
                  <FaWhatsapp size={18} /> WhatsApp
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Call to action */}
      <div className="mt-12 text-center">
        <Link
          to="/"
          className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-6 py-3 font-medium text-white transition hover:bg-indigo-700"
        >
          Start shopping <ArrowRight size={18} />
        </Link>
      </div>
    </div>
  );
}
