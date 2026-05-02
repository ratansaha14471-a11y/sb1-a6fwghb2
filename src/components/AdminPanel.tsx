import { useState, useRef } from 'react';
import { useAuth } from '../hooks/useAuth';
import { usePhotos } from '../hooks/usePhotos';
import { supabase } from '../lib/supabase';
import { Trash2, LogOut, Image, Video, Loader2, Upload, CheckCircle } from 'lucide-react';
const CloudUpload = Upload;
import type { Photo } from '../lib/types';

export default function AdminPanel() {
  const { user, signOut } = useAuth();
  const { photos, refetch } = usePhotos();
  const [uploading, setUploading] = useState(false);
  const [deleting, setDeleting] = useState<string | null>(null);
  const [caption, setCaption] = useState('');
  const [isVideo, setIsVideo] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<string>('');
  const [uploadSuccess, setUploadSuccess] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const uploadFiles = async (files: FileList) => {
    if (!user || files.length === 0) return;
    setUploading(true);
    setUploadSuccess(false);
    const total = files.length;
    let completed = 0;

    try {
      for (const file of Array.from(files)) {
        const isVideoFile = file.type.startsWith('video/');
        const fileExt = file.name.split('.').pop();
        const fileName = `${Date.now()}-${Math.random().toString(36).slice(2)}.${fileExt}`;
        const filePath = `${user.id}/${fileName}`;

        setUploadProgress(`Uploading ${completed + 1} of ${total}...`);

        const { error: uploadError } = await supabase.storage
          .from('wedding-photos')
          .upload(filePath, file, { cacheControl: '3600', upsert: false });

        if (uploadError) throw uploadError;

        const { data: urlData } = supabase.storage
          .from('wedding-photos')
          .getPublicUrl(filePath);

        const url = urlData.publicUrl;
        const thumbnailUrl = isVideoFile ? null : url;

        const { error: dbError } = await supabase.from('photos').insert({
          url,
          thumbnail_url: thumbnailUrl,
          caption: caption || '',
          is_video: isVideoFile,
          file_size: file.size,
          mime_type: file.type,
          uploaded_by: user.id,
        });

        if (dbError) throw dbError;
        completed++;
      }

      setCaption('');
      setIsVideo(false);
      setUploadSuccess(true);
      setTimeout(() => setUploadSuccess(false), 3000);
      refetch();
    } catch (err) {
      console.error('Upload error:', err);
      alert('Upload failed. Please try again.');
    } finally {
      setUploading(false);
      setUploadProgress('');
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      uploadFiles(e.target.files);
      e.target.value = '';
    }
  };

  const deletePhoto = async (photo: Photo) => {
    if (!confirm('Delete this photo permanently?')) return;
    setDeleting(photo.id);

    try {
      const urlObj = new URL(photo.url);
      const pathParts = urlObj.pathname.split('/storage/v1/object/public/wedding-photos/');
      const storagePath = pathParts[1] || '';

      if (storagePath) {
        await supabase.storage.from('wedding-photos').remove([storagePath]);
      }

      const { error } = await supabase.from('photos').delete().eq('id', photo.id);
      if (error) throw error;

      refetch();
    } catch (err) {
      console.error('Delete error:', err);
      alert('Delete failed. Please try again.');
    } finally {
      setDeleting(null);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    if (e.dataTransfer.files.length > 0) {
      uploadFiles(e.dataTransfer.files);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-serif text-gray-900">Photo Management</h2>
          <p className="text-sm text-gray-400 mt-0.5">{photos.length} photos in gallery</p>
        </div>
        <button
          onClick={signOut}
          className="flex items-center gap-2 px-4 py-2 text-sm text-gray-500 hover:text-gray-800 border border-gray-200 rounded-lg hover:border-gray-300 transition-all"
        >
          <LogOut className="w-4 h-4" />
          Sign Out
        </button>
      </div>

      {/* Upload Section */}
      <div className="bg-white rounded-xl border border-gray-200/80 p-5 sm:p-6 shadow-sm">
        <h3 className="text-base font-serif text-gray-900 mb-4">Upload Photos</h3>

        <div className="flex flex-col sm:flex-row gap-3 mb-4">
          <input
            type="text"
            placeholder="Caption (applies to all files in this batch)"
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            className="flex-1 px-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-gold-300 focus:border-transparent transition-shadow"
          />
          <label className="flex items-center gap-2 px-4 py-2.5 border border-gray-200 rounded-lg cursor-pointer hover:border-gray-300 transition-colors shrink-0">
            <input
              type="checkbox"
              checked={isVideo}
              onChange={(e) => setIsVideo(e.target.checked)}
              className="w-4 h-4 text-gold-500 border-gray-300 rounded focus:ring-gold-400"
            />
            <span className="text-sm text-gray-600">Video</span>
            {isVideo ? <Video className="w-4 h-4 text-gray-400" /> : <Image className="w-4 h-4 text-gray-400" />}
          </label>
        </div>

        <div
          onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
          onDragLeave={() => setDragOver(false)}
          onDrop={handleDrop}
          onClick={() => !uploading && fileInputRef.current?.click()}
          className={`relative border-2 border-dashed rounded-xl p-8 sm:p-10 text-center cursor-pointer transition-all duration-200 overflow-hidden ${
            dragOver
              ? 'border-gold-400 bg-gold-50/50'
              : 'border-gray-200 hover:border-gold-300 hover:bg-cream-50/50'
          } ${uploading ? 'pointer-events-none' : ''}`}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept={isVideo ? 'video/*' : 'image/*'}
            multiple
            onChange={handleFileSelect}
            className="hidden"
          />

          {uploading ? (
            <div className="flex flex-col items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-gold-50 flex items-center justify-center">
                <Loader2 className="w-6 h-6 text-gold-500 animate-spin" />
              </div>
              <p className="text-sm text-gray-600 font-medium">{uploadProgress}</p>
              <div className="w-48 h-1 bg-gray-100 rounded-full overflow-hidden">
                <div className="h-full bg-gradient-to-r from-gold-400 to-gold-500 rounded-full shimmer-bg" />
              </div>
            </div>
          ) : uploadSuccess ? (
            <div className="flex flex-col items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-green-50 flex items-center justify-center">
                <CheckCircle className="w-6 h-6 text-green-500" />
              </div>
              <p className="text-sm text-green-600 font-medium">Upload complete!</p>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-cream-100 flex items-center justify-center">
                <CloudUpload className="w-6 h-6 text-gold-400" />
              </div>
              <div>
                <p className="text-sm text-gray-600">
                  Drag & drop files here, or{' '}
                  <span className="text-gold-600 font-medium">click to browse</span>
                </p>
                <p className="text-xs text-gray-400 mt-1">
                  {isVideo ? 'MP4, MOV, WebM' : 'JPG, PNG, WebP'} -- Multiple files supported
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Photo Grid */}
      <div className="bg-white rounded-xl border border-gray-200/80 p-5 sm:p-6 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-base font-serif text-gray-900">Manage Photos</h3>
          <span className="text-xs text-gray-400">{photos.length} items</span>
        </div>

        {photos.length === 0 ? (
          <div className="text-center py-12">
            <Image className="w-10 h-10 text-gray-200 mx-auto mb-3" />
            <p className="text-sm text-gray-400">No photos uploaded yet.</p>
          </div>
        ) : (
          <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-5 gap-2 sm:gap-3">
            {photos.map((photo) => (
              <div key={photo.id} className="group relative aspect-square rounded-lg overflow-hidden bg-cream-100">
                <img
                  src={photo.thumbnail_url || photo.url}
                  alt={photo.caption || 'Photo'}
                  loading="lazy"
                  className="w-full h-full object-cover"
                />
                {photo.is_video && (
                  <div className="absolute top-1.5 left-1.5 px-1.5 py-0.5 bg-black/60 rounded text-white text-[10px] flex items-center gap-0.5 font-medium">
                    <Video className="w-2.5 h-2.5" /> VID
                  </div>
                )}
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-colors duration-200 flex items-center justify-center">
                  <button
                    onClick={(e) => { e.stopPropagation(); deletePhoto(photo); }}
                    disabled={deleting === photo.id}
                    className="opacity-0 group-hover:opacity-100 transition-opacity duration-200 w-8 h-8 rounded-full bg-red-500 hover:bg-red-600 flex items-center justify-center shadow-lg"
                  >
                    {deleting === photo.id ? (
                      <Loader2 className="w-3.5 h-3.5 text-white animate-spin" />
                    ) : (
                      <Trash2 className="w-3.5 h-3.5 text-white" />
                    )}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
