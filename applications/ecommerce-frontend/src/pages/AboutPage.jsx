import { Link } from 'react-router-dom';
import ContactList from '../components/ContactList';
import { Search, Wallet, Truck, ArrowRight } from 'lucide-react';
import { BRAND_NAME, TAGLINE } from '../utils/brand';

const features = [
  { icon: Search, title: 'Easy discovery', text: 'Search by name and filter by category to find products quickly.' },
  { icon: Wallet, title: 'Pay your way', text: 'Cash on Delivery, bKash or Nagad.' },
  { icon: Truck, title: 'Track your orders', text: 'Follow every order from processing to shipped to delivered.' },
];

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      {/* Hero */}
      <section className="text-center">
        <img src="/logo.png" alt={`${BRAND_NAME} logo`} className="mx-auto h-24 w-24 object-contain" />
        <h1 className="mt-4 text-4xl font-bold tracking-tight">
          About <span className="text-brand">{BRAND_NAME}</span>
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
      <section className="mt-12 grid gap-5 sm:grid-cols-3">
        {features.map(({ icon: Icon, title, text }) => (
          <div key={title} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand/10 text-brand-dark">
              <Icon size={22} />
            </div>
            <h3 className="mt-4 font-semibold">{title}</h3>
            <p className="mt-1 text-sm text-slate-500">{text}</p>
          </div>
        ))}
      </section>

      {/* Call to action */}
      <div className="mt-12 text-center">
        <Link
          to="/"
          className="inline-flex items-center gap-2 rounded-lg bg-brand px-6 py-3 font-medium text-white transition hover:bg-brand-dark"
        >
          Start shopping <ArrowRight size={18} />
        </Link>
      </div>
    </div>
  );
}
