import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Compass,
  HeartHandshake,
  Library,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import BookCard from '../components/BookCard';

export default function Home() {
  const { publishedBooks, settings } = useStore();

  const featuredBooks = useMemo(() => {
    const flagged = publishedBooks.filter((b) => b.featured);
    return (flagged.length > 0 ? flagged : publishedBooks).slice(0, 4);
  }, [publishedBooks]);

  const recentBooks = useMemo(() => {
    const sorted = [...publishedBooks].sort(
      (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
    );
    return sorted.slice(0, 4);
  }, [publishedBooks]);

  const whyChooseUs = [
    {
      icon: Library,
      title: 'Thoughtfully Curated Titles',
      description:
        'Every book is carefully selected or published to foster rational thinking, ethical character, and social awareness.',
    },
    {
      icon: HeartHandshake,
      title: 'Accessible Non-Profit Pricing',
      description:
        'Books are priced responsibly so students, educators, and community libraries can build meaningful collections.',
    },
    {
      icon: ShieldCheck,
      title: 'Direct & Trustworthy Service',
      description:
        'Operated directly by MANAVA VIKASA VEDIKA with transparent UPI payment verification and attentive support.',
    },
    {
      icon: Compass,
      title: 'Purpose-Driven Publishing',
      description:
        'Your order supports educational outreach, reading circles, and literary publications across communities.',
    },
  ];

  return (
    <div>
      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-ivory-300 bg-gradient-to-b from-ivory-100 to-ivory-50">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-14 sm:px-6 sm:py-20 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-gold-300 bg-gold-50 px-3.5 py-1 text-xs font-semibold uppercase tracking-widest text-gold-600">
              <BookOpen className="h-3.5 w-3.5" />
              <span>{settings.organisationName}</span>
            </div>

            <h1 className="font-serif text-4xl font-bold leading-[1.12] tracking-tight text-maroon-900 sm:text-5xl lg:text-[3.4rem]">
              Explore Books That Inspire Knowledge and Growth
            </h1>

            <p className="max-w-2xl text-base leading-relaxed text-charcoal-600 sm:text-lg">
              {settings.aboutContent}
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <Link
                to="/books"
                className="inline-flex items-center gap-2 rounded-xl bg-maroon-800 px-6 py-3.5 text-sm font-semibold text-ivory-50 shadow-soft transition-all hover:bg-maroon-700"
              >
                <span>Browse Books</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/about"
                className="inline-flex items-center gap-2 rounded-xl border border-maroon-800/20 bg-white px-6 py-3.5 text-sm font-semibold text-maroon-800 transition-colors hover:bg-maroon-50"
              >
                <span>About the Organisation</span>
              </Link>
            </div>
          </div>

          {/* Curated Book Showcase Visual */}
          <div className="lg:col-span-5">
            <div className="relative rounded-3xl border border-ivory-300 bg-white p-6 shadow-card sm:p-8">
              <div className="mb-4 flex items-center justify-between border-b border-ivory-200 pb-3">
                <span className="text-xs font-semibold uppercase tracking-widest text-gold-600">
                  Official Book Editions
                </span>
                <span className="text-xs font-medium text-charcoal-500">
                  {publishedBooks.length} Published Titles
                </span>
              </div>

              <div className="grid grid-cols-2 gap-4">
                {featuredBooks.slice(0, 2).map((book) => (
                  <Link
                    key={book.id}
                    to={`/books/${book.id}`}
                    className="group rounded-xl border border-ivory-200 bg-ivory-50 p-3 transition-all hover:border-gold-400 hover:shadow-sm"
                  >
                    <div className="aspect-[3/4] overflow-hidden rounded-md bg-white p-2">
                      <img
                        src={book.coverImage}
                        alt={book.title}
                        className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-105"
                      />
                    </div>
                    <p className="mt-2.5 truncate font-serif text-sm font-bold text-charcoal-900">
                      {book.title}
                    </p>
                    <p className="truncate text-xs text-charcoal-500">{book.author}</p>
                  </Link>
                ))}
              </div>

              <div className="mt-5 flex items-center gap-2.5 rounded-xl bg-ivory-100 px-4 py-3 text-xs text-charcoal-700">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-maroon-800" />
                <span>
                  Simple online ordering with direct UPI payment verification.
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Books */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 border-b border-ivory-300 pb-5 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-gold-600">
              Editor&apos;s Selection
            </p>
            <h2 className="mt-1 font-serif text-3xl font-bold text-maroon-900 sm:text-4xl">
              Featured Books
            </h2>
          </div>
          <Link
            to="/books"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-maroon-800 hover:text-maroon-600"
          >
            <span>View Full Catalogue</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {featuredBooks.map((book) => (
            <BookCard key={book.id} book={book} />
          ))}
        </div>
      </section>

      {/* Recently Added Books */}
      <section className="border-y border-ivory-300 bg-ivory-100/70 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 border-b border-ivory-300 pb-5 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-gold-600">
                Fresh on the Shelf
              </p>
              <h2 className="mt-1 font-serif text-3xl font-bold text-maroon-900 sm:text-4xl">
                Recently Added Books
              </h2>
            </div>
            <Link
              to="/books?sort=newest"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-maroon-800 hover:text-maroon-600"
            >
              <span>Explore Latest Editions</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {recentBooks.map((book) => (
              <BookCard key={book.id} book={book} />
            ))}
          </div>
        </div>
      </section>

      {/* About the Organisation */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid items-center gap-10 rounded-3xl border border-ivory-300 bg-white p-8 shadow-soft lg:grid-cols-12 lg:p-12">
          <div className="lg:col-span-7 space-y-4">
            <p className="text-xs font-semibold uppercase tracking-widest text-gold-600">
              About Our Organisation
            </p>
            <h2 className="font-serif text-3xl font-bold text-maroon-900 sm:text-4xl">
              {settings.organisationName}
            </h2>
            <p className="text-base leading-relaxed text-charcoal-600">
              {settings.aboutContent}
            </p>
            <p className="text-base leading-relaxed text-charcoal-600">
              {settings.missionStatement}
            </p>
            <div className="pt-2">
              <Link
                to="/about"
                className="inline-flex items-center gap-2 text-sm font-semibold text-maroon-800 hover:text-maroon-600"
              >
                <span>Read Our Mission &amp; Vision</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-2xl border border-gold-300/60 bg-ivory-50 p-6 space-y-4">
              <h3 className="font-serif text-2xl font-bold text-maroon-900">
                Our Vision
              </h3>
              <p className="text-sm leading-relaxed text-charcoal-700 italic">
                &ldquo;{settings.visionStatement}&rdquo;
              </p>
              <div className="border-t border-ivory-300 pt-4 text-xs text-charcoal-500">
                Dedicated to ethical reading, community libraries, and accessible humanist literature.
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="border-t border-ivory-300 bg-ivory-100/60 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-semibold uppercase tracking-widest text-gold-600">
              Our Commitment
            </p>
            <h2 className="mt-1 font-serif text-3xl font-bold text-maroon-900 sm:text-4xl">
              Why Readers Trust Us
            </h2>
          </div>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {whyChooseUs.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-2xl border border-ivory-300 bg-white p-6 shadow-soft"
                >
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-maroon-50 text-maroon-800">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 font-serif text-xl font-bold text-charcoal-900">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-charcoal-600">
                    {item.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Contact Information Band */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-8 rounded-3xl border border-maroon-800/15 bg-maroon-800 p-8 text-ivory-50 sm:p-10 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-6 space-y-3">
            <p className="text-xs font-semibold uppercase tracking-widest text-gold-300">
              Get in Touch
            </p>
            <h2 className="font-serif text-3xl font-bold text-white">
              Have Questions About Books or Bulk Orders?
            </h2>
            <p className="text-sm leading-relaxed text-ivory-200">
              Reach out to our publications desk for book inquiries, institutional library requests, or order assistance.
            </p>
          </div>

          <div className="lg:col-span-6 grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl bg-maroon-900/70 p-4 border border-ivory-100/10">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-gold-300">
                <Mail className="h-4 w-4" />
                <span>Email</span>
              </div>
              <p className="mt-1.5 break-all text-sm text-ivory-100">
                {settings.contactEmail}
              </p>
            </div>

            <div className="rounded-2xl bg-maroon-900/70 p-4 border border-ivory-100/10">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-gold-300">
                <Phone className="h-4 w-4" />
                <span>Phone</span>
              </div>
              <p className="mt-1.5 text-sm text-ivory-100">{settings.contactPhone}</p>
            </div>

            <div className="rounded-2xl bg-maroon-900/70 p-4 border border-ivory-100/10 sm:col-span-2 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold-300" />
                <p className="text-sm text-ivory-100">{settings.contactAddress}</p>
              </div>
              <Link
                to="/contact"
                className="shrink-0 rounded-xl bg-gold-400 px-4 py-2 text-center text-xs font-bold uppercase tracking-wider text-charcoal-900 transition-colors hover:bg-gold-300"
              >
                Contact Form
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
