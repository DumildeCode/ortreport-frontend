export interface Testimonial {
  readonly id: string;
  readonly quote: string;
  readonly rating: number;
  readonly authorName: string;
  readonly authorPhotoUrl?: string;
  readonly sourceUrl?: string;
  readonly company?: string;
  readonly role?: string;
  // Legacy compat for earlier demo data
  readonly author?: string;
}
