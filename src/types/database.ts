export type ProtectionMode = 'verified_local' | 'deposit_50';
export type FulfillmentMode = 'pickup' | 'delivery';
export type MangaStatus = 'available' | 'rented' | 'maintenance';
export type RentalStatus =
  | 'pending_payment'
  | 'paid_awaiting_handoff'
  | 'active'
  | 'returned'
  | 'overdue'
  | 'damaged_charged'
  | 'cancelled';

export interface Manga {
  id: string;
  slug: string;
  title: string;
  volume_number: number;
  author: string;
  genre: string;
  language: string;
  synopsis: string;
  condition_notes: string;
  weekly_price_bani: number;
  replacement_value_bani: number;
  cover_url: string | null;
  accent_color: string;
  status: MangaStatus;
  next_available_at: string | null;
}

export interface Profile {
  id: string;
  email: string;
  full_name: string | null;
  phone: string | null;
  ci_visually_verified: boolean;
  ci_verified_at: string | null;
  stripe_customer_id: string | null;
  default_payment_method_id: string | null;
  is_admin: boolean;
}

export interface Rental {
  id: string;
  user_id: string | null;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  manga_id: string;
  protection_mode: ProtectionMode;
  fulfillment_mode: FulfillmentMode;
  pickup_spot: string | null;
  pickup_slot: string | null;
  delivery_address: string | null;
  weeks: number;
  rental_fee_bani: number;
  deposit_bani: number;
  delivery_fee_bani: number;
  total_paid_bani: number;
  status: RentalStatus;
  stripe_checkout_session_id: string | null;
  stripe_payment_intent_id: string | null;
  stripe_deposit_refund_id: string | null;
  stripe_damage_charge_id: string | null;
  due_at: string | null;
  handed_off_at: string | null;
  returned_at: string | null;
  handoff_condition_notes: string | null;
  return_condition_notes: string | null;
  created_at: string;
  mangas?: Pick<Manga, 'title' | 'volume_number' | 'slug' | 'replacement_value_bani'>;
  profiles?: Pick<Profile, 'ci_visually_verified' | 'default_payment_method_id' | 'stripe_customer_id'> | null;
}

export interface PollOptionCount {
  title_option: string;
  votes: number;
}
