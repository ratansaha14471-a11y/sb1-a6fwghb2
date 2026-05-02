import { useEffect, useState, useCallback, useRef } from 'react';
import { supabase } from '../lib/supabase';
import type { Photo } from '../lib/types';

const PAGE_SIZE = 20;

export function usePhotos() {
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [loading, setLoading] = useState(true);
  const [hasMore, setHasMore] = useState(true);
  const offsetRef = useRef(0);

  const fetchPhotos = useCallback(async (offset = 0, append = false) => {
    const { data, error } = await supabase
      .from('photos')
      .select('*')
      .order('created_at', { ascending: false })
      .range(offset, offset + PAGE_SIZE - 1);

    if (!error && data) {
      if (append) {
        setPhotos((prev) => {
          const existingIds = new Set(prev.map((p) => p.id));
          const newPhotos = data.filter((p) => !existingIds.has(p.id));
          return [...prev, ...newPhotos];
        });
      } else {
        setPhotos(data);
      }
      setHasMore(data.length === PAGE_SIZE);
      offsetRef.current = offset + data.length;
    }
    setLoading(false);
  }, []);

  const loadMore = useCallback(() => {
    if (hasMore && !loading) {
      fetchPhotos(offsetRef.current, true);
    }
  }, [hasMore, loading, fetchPhotos]);

  useEffect(() => {
    fetchPhotos(0);
  }, [fetchPhotos]);

  useEffect(() => {
    const channel = supabase
      .channel('photos-realtime')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'photos' }, () => {
        fetchPhotos(0);
      })
      .on('postgres_changes', { event: 'DELETE', schema: 'public', table: 'photos' }, () => {
        fetchPhotos(0);
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [fetchPhotos]);

  return { photos, loading, hasMore, loadMore, refetch: fetchPhotos };
}
