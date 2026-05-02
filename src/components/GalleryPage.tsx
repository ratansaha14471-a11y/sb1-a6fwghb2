import Gallery from './Gallery';
import { Camera, Sparkles } from 'lucide-react';

export default function GalleryPage() {
  return (
    <div className="pt-16 min-h-screen bg-white">
      {/* Hero Section */}
      <header className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-cream-100/60 via-cream-50/30 to-transparent" />
        <div className="absolute top-20 left-1/4 w-64 h-64 bg-gold-200/20 rounded-full blur-3xl" />
        <div className="absolute top-32 right-1/4 w-48 h-48 bg-gold-100/30 rounded-full blur-3xl" />

        <div className="relative max-w-4xl mx-auto px-4 sm:px-6 pt-16 sm:pt-24 pb-12 sm:pb-16 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/80 border border-gold-200/60 text-gold-700 text-xs font-medium tracking-widest uppercase mb-8 animate-fade-in shadow-sm">
            <Sparkles className="w-3.5 h-3.5" />
            Premium Wedding Photography
          </div>

          <h1 className="animate-fade-in animation-delay-100">
            <span className="block text-5xl sm:text-6xl lg:text-7xl font-serif text-gray-900 tracking-tight leading-none">
              Ratan Saha
            </span>
            <span className="block text-2xl sm:text-3xl lg:text-4xl font-serif italic text-gold-600 mt-3 tracking-tight">
              Wedding Shoot
            </span>
          </h1>

          <div className="flex items-center justify-center gap-4 mt-8 animate-fade-in animation-delay-200">
            <div className="w-12 h-px bg-gradient-to-r from-transparent to-gold-300" />
            <Camera className="w-5 h-5 text-gold-400" />
            <div className="w-12 h-px bg-gradient-to-l from-transparent to-gold-300" />
          </div>

          <p className="mt-6 text-gray-500 text-sm sm:text-base max-w-lg mx-auto leading-relaxed font-light animate-fade-in animation-delay-300">
            Every love story is beautiful, and yours deserves to be told with
            elegance, artistry, and timeless grace.
          </p>
        </div>
      </header>

      {/* Gallery */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 pb-20">
        <Gallery />
      </main>

      {/* Footer */}
      <footer className="border-t border-gray-100 py-10 text-center bg-cream-50/50">
        <p className="text-xs text-gray-400 tracking-widest uppercase font-light">
          Ratan Saha Wedding Shoot
        </p>
        <p className="text-xs text-gray-300 mt-2 font-light">
          Capturing moments, creating memories
        </p>
      </footer>
    </div>
  );
}
