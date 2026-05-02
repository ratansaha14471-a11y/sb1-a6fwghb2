export interface Photo {
  id: string;
  url: string;
  thumbnail_url: string | null;
  caption: string;
  is_video: boolean;
  file_size: number;
  mime_type: string;
  created_at: string;
  uploaded_by: string | null;
}

export type Page = 'gallery' | 'admin';
