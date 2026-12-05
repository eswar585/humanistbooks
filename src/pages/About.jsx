import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, Compass, Target } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export default function About() {
  const { settings } = useStore();

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="border-b border-ivory-300 pb-6">
        <p className="text-xs font-semibold uppercase tracking-widest text-gold-600">
          Who We Are
        </p>
        <h1 className="mt-1 font-serif text-4xl font-bold text-maroon-900 sm:text-5xl">
          About {settings.organisationName}
        </h1>
      </div>

      <div className="mt-8 space-y-8">
        <section className="rounded-3xl border border-ivory-300 bg-white p-8 shadow-soft">
          <div className="flex items-center gap-3 text-maroon-800">
            <BookOpen className="h-6 w-6" />
            <h2 className="font-serif text-2xl font-bold text-maroon-900">
              Organisation Introduction
            </h2>
          </div>
          <p className="mt-4 text-base leading-relaxed text-charcoal-700">
            {settings.aboutContent}
          </p>
          <p className="mt-4 text-base leading-relaxed text-charcoal-700">
            Founded with a deep belief in the transformative power of thoughtful reading, our organisation collaborates with scholars, educators, and social thinkers to publish and curate books that encourage intellectual curiosity, ethical awareness, and community dialogue.
          </p>
        </section>

        <div className="grid gap-6 md:grid-cols-2">
          <section className="rounded-3xl border border-ivory-300 bg-ivory-100/70 p-8">
            <div className="flex items-center gap-3 text-maroon-800">
              <Target className="h-6 w-6" />
              <h2 className="font-serif text-2xl font-bold text-maroon-900">
                Our Mission
              </h2>
            </div>
            <p className="mt-4 text-base leading-relaxed text-charcoal-700">
              {settings.missionStatement}
            </p>
          </section>

          <section className="rounded-3xl border border-ivory-300 bg-ivory-100/70 p-8">
            <div className="flex items-center gap-3 text-maroon-800">
              <Compass className="h-6 w-6" />
              <h2 className="font-serif text-2xl font-bold text-maroon-900">
                Our Vision
              </h2>
            </div>
            <p className="mt-4 text-base leading-relaxed text-charcoal-700">
              {settings.visionStatement}
            </p>
          </section>
        </div>

        <section className="rounded-3xl border border-maroon-800/15 bg-white p-8 shadow-soft">
          <h2 className="font-serif text-2xl font-bold text-maroon-900">
            Purpose of This Bookstore
          </h2>
          <p className="mt-3 text-base leading-relaxed text-charcoal-700">
            This online bookstore serves as a direct bridge between {settings.organisationName} and readers across towns and cities. Every order helps sustain independent educational publishing, community reading circles, and student outreach programmes.
          </p>
          <div className="mt-6 flex flex-wrap gap-4">
            <Link
              to="/books"
              className="inline-flex items-center gap-2 rounded-xl bg-maroon-800 px-6 py-3 text-sm font-semibold text-ivory-50 hover:bg-maroon-700"
            >
              <span>Browse Our Books</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/contact"
              className="inline-flex items-center rounded-xl border border-ivory-300 bg-ivory-50 px-6 py-3 text-sm font-semibold text-charcoal-800 hover:bg-ivory-200"
            >
              Contact Us
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
