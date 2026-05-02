import { useState, useCallback, useEffect, useRef } from 'react';
import { usePhotos } from '../hooks/usePhotos';
import { X, ChevronLeft, ChevronRight, Download, Play, Pause, ExternalLink, Loader2 } from 'lucide-react';
import type { Photo } from '../lib/types';

export default function Gallery() {
  const { photos, loading, hasMore, loadMore } = usePhotos();
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [slideshow, setSlideshow] = useState(false);
  const [imageLoaded, setImageLoaded] = useState<Record<string, boolean>>({});
  const sentinelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!hasMore) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) loadMore();
      },
      { rootMargin: '200px' }
    );
    if (sentinelRef.current) observer.observe(sentinelRef.current);
    return () => observer.disconnect();
  }, [hasMore, loadMore]);

  useEffect(() => {
    if (!slideshow || lightboxIndex === null) return;
    const timer = setInterval(() => {
      setLightboxIndex((prev) => (prev !== null ? (prev + 1) % photos.length : null));
    }, 5000);
    return () => clearInterval(timer);
  }, [slideshow, lightboxIndex, photos.length]);

  const openLightbox = useCallback((index: number) => {
    setLightboxIndex(index);
    setSlideshow(false);
    document.body.style.overflow = 'hidden';
  }, []);

  const closeLightbox = useCallback(() => {
    setLightboxIndex(null);
    setSlideshow(false);
    document.body.style.overflow = '';
  }, []);

  const navigate = useCallback(
    (dir: number) => {
      if (lightboxIndex === null) return;
      setLightboxIndex((lightboxIndex + dir + photos.length) % photos.length);
    },
    [lightboxIndex, photos.length]
  );

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (lightboxIndex === null) return;
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowLeft') navigate(-1);
      if (e.key === 'ArrowRight') navigate(1);
      if (e.key === ' ') { e.preventDefault(); setSlideshow((s) => !s); }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [lightboxIndex, closeLightbox, navigate]);

  const downloadPhoto = (photo: Photo) => {
    const link = document.createElement('a');
    link.href = photo.url;
    link.download = `ratan-saha-wedding-${photo.id.slice(0, 8)}.${photo.is_video ? 'mp4' : 'jpg'}`;
    link.target = '_blank';
    link.click();
  };

  const handleImageLoad = (id: string) => {
    setImageLoaded((prev) => ({ ...prev, [id]: true }));
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-32">
        <div className="flex flex-col items-center gap-4">
          <div className="w-8 h-8 border-2 border-gold-400 border-t-transparent rounded-full animate-spin-slow" />
          <p className="text-sm text-gray-400 font-light">Loading gallery...</p>
        </div>
      </div>
    );
  }

  if (photos.length === 0) {
    return (
      <div className="text-center py-32">
        <div className="w-20 h-20 mx-auto mb-6 rounded-2xl bg-cream-100 flex items-center justify-center">
          <svg className="w-10 h-10 text-gold-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
        </div>
        <h3 className="text-xl font-serif text-gray-700 mb-2">No Photos Yet</h3>
        <p className="text-gray-400 text-sm font-light">Photos will appear here once they are uploaded.</p>
      </div>
    );
  }

  return (
    <>
      {/* Photo Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2 sm:gap-3">
        {photos.map((photo, index) => (
          <div
            key={photo.id}
            className="group relative overflow-hidden rounded-lg cursor-pointer bg-cream-100 animate-fade-in"
            style={{ animationDelay: `${Math.min(index * 30, 300)}ms` }}
            onClick={() => openLightbox(index)}
          >
            <div className="aspect-square">
              {!imageLoaded[photo.id] && (
                <div className="absolute inset-0 shimmer-bg" />
              )}
              <img
                src={photo.thumbnail_url || photo.url}
                alt={photo.caption || 'Wedding photo'}
                loading="lazy"
                onLoad={() => handleImageLoad(photo.id)}
                className={`w-full h-full object-cover transition-all duration-500 group-hover:scale-105 ${
                  imageLoaded[photo.id] ? 'opacity-100' : 'opacity-0'
                }`}
              />
            </div>

            {photo.is_video && (
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-11 h-11 rounded-full bg-white/90 shadow-lg flex items-center justify-center backdrop-blur-sm">
                  <Play className="w-4 h-4 text-gray-800 ml-0.5" fill="currentColor" />
                </div>
              </div>
            )}

            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/0 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

            {photo.caption && (
              <p className="absolute bottom-0 left-0 right-0 px-3 py-2.5 text-white text-xs font-light opacity-0 group-hover:opacity-100 transition-opacity duration-300 truncate">
                {photo.caption}
              </p>
            )}
          </div>
        ))}
      </div>

      {/* Infinite scroll sentinel */}
      {hasMore && (
        <div ref={sentinelRef} className="flex justify-center py-10">
          <Loader2 className="w-5 h-5 text-gold-400 animate-spin-slow" />
        </div>
      )}

      {/* Lightbox */}
      {lightboxIndex !== null && photos[lightboxIndex] && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center"
          onClick={(e) => { if (e.target === e.currentTarget) closeLightbox(); }}
        >
          <div className="absolute inset-0 bg-black/95 animate-fade-in" />

          {/* Close */}
          <button
            onClick={closeLightbox}
            className="absolute top-4 right-4 z-10 w-10 h-10 rounded-full glass-dark hover:bg-white/20 flex items-center justify-center transition-colors"
          >
            <X className="w-5 h-5 text-white" />
          </button>

          {/* Nav Left */}
          <button
            onClick={() => navigate(-1)}
            className="absolute left-2 sm:left-6 top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full glass-dark hover:bg-white/20 flex items-center justify-center transition-colors"
          >
            <ChevronLeft className="w-5 h-5 text-white" />
          </button>

          {/* Nav Right */}
          <button
            onClick={() => navigate(1)}
            className="absolute right-2 sm:right-6 top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full glass-dark hover:bg-white/20 flex items-center justify-center transition-colors"
          >
            <ChevronRight className="w-5 h-5 text-white" />
          </button>

          {/* Image */}
          <div className="relative max-w-5xl max-h-[80vh] px-14 flex items-center justify-center animate-fade-in-scale">
            {photos[lightboxIndex].is_video ? (
              <video
                src={photos[lightboxIndex].url}
                controls
                autoPlay
                className="max-w-full max-h-[75vh] rounded-lg"
              />
            ) : (
              <img
                src={photos[lightboxIndex].url}
                alt={photos[lightboxIndex].caption || 'Wedding photo'}
                className="max-w-full max-h-[75vh] object-contain rounded-lg"
              />
            )}
          </div>

          {/* Bottom Controls */}
          <div className="absolute bottom-5 left-1/2 -translate-x-1/2 flex items-center gap-2 z-10">
            <button
              onClick={() => setSlideshow(!slideshow)}
              className="w-9 h-9 rounded-full glass-dark hover:bg-white/20 flex items-center justify-center transition-colors"
              title={slideshow ? 'Pause slideshow' : 'Play slideshow'}
            >
              {slideshow ? <Pause className="w-3.5 h-3.5 text-white" /> : <Play className="w-3.5 h-3.5 text-white ml-0.5" />}
            </button>
            <button
              onClick={() => downloadPhoto(photos[lightboxIndex])}
              className="w-9 h-9 rounded-full glass-dark hover:bg-white/20 flex items-center justify-center transition-colors"
              title="Download"
            >
              <Download className="w-3.5 h-3.5 text-white" />
            </button>
            <a
              href={photos[lightboxIndex].url}
              target="_blank"
              rel="noopener noreferrer"
              className="w-9 h-9 rounded-full glass-dark hover:bg-white/20 flex items-center justify-center transition-colors"
              title="Open full size"
            >
              <ExternalLink className="w-3.5 h-3.5 text-white" />
            </a>
          </div>

          {/* Counter */}
          <div className="absolute bottom-5 right-5 text-white/40 text-xs font-light tabular-nums">
            {lightboxIndex + 1} / {photos.length}
          </div>

          {/* Caption */}
          {photos[lightboxIndex].caption && (
            <div className="absolute bottom-14 left-1/2 -translate-x-1/2 text-center">
              <p className="text-white/70 text-sm font-light max-w-md truncate">
                {photos[lightboxIndex].caption}
              </p>
            </div>
          )}
        </div>
      )}
    </>
  );
}
