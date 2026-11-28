// Email types for Convex email actions
// Duplicated from types/email.ts to work within Convex Node actions

export interface CustomerInfo {
  name: string;
  email: string;
  phone: string;
  message?: string;
  flightNumber?: string;
}

export interface VehicleInfo {
  make: string;
  model: string;
  year?: number;
  type?: "sedan" | "suv" | "hatchback" | "sports" | "truck" | "van";
  seats?: number;
  transmission?: "automatic" | "manual";
  fuelType?: "diesel" | "electric" | "hybrid" | "benzina";
  features?: string[];
}

export interface RentalDetails {
  startDate: string; // Formatted date string
  endDate: string; // Formatted date string
  pickupTime: string;
  restitutionTime: string;
  pickupLocation: string;
  restitutionLocation: string;
  numberOfDays: number;
  // Base included-km allowance (rentalDays × INCLUDED_KM_PER_DAY)
  includedKm?: number;
  // Extra kilometers purchased (50km packages; absent on legacy bookings
  // that only carry the prose additional-charge line)
  extraKilometers?: number;
}

export interface PricingDetails {
  pricePerDay: number;
  totalPrice: number;
  paymentMethod: "cash_on_delivery" | "card_on_delivery" | "card_online";
  promoCode?: string;
  discountAmount?: number;
  isReferralDiscount?: boolean;
  /** Wallet credit spent; `totalPrice` above is always the pre-credit price. */
  walletCreditApplied?: number;
  additionalCharges?: Array<{
    description?: string;
    code?:
      | "pickupLocationFee"
      | "returnLocationFee"
      | "snowChains"
      | "childSeat1to4"
      | "childSeat5to12"
      | "extraKm";
    params?: Record<string, string | number>;
    amount: number;
  }>;
  isSCDWSelected?: boolean;
  deductibleAmount?: number;
  protectionCost?: number;
}

/**
 * "Recommend a friend" block in the customer's confirmation email: the
 * booker's own referral code, or an invitation to create an account when they
 * booked as a guest. Absent while the referral program is off.
 */
export type ReferralEmailBlockData =
  | { kind: "affiliate"; code: string }
  | { kind: "guest" };

export interface ReservationEmailData {
  reservationNumber: number;
  customerInfo: CustomerInfo;
  vehicleInfo: VehicleInfo;
  rentalDetails: RentalDetails;
  pricingDetails: PricingDetails;
  referral?: ReferralEmailBlockData;
  locale?: "en" | "ro";
}

// Transfer email types

export interface TransferLocation {
  address: string;
}

export interface TransferVehicleInfo {
  make: string;
  model: string;
  year?: number;
  type?: "sedan" | "suv" | "hatchback" | "sports" | "truck" | "van";
  seats?: number;
  transmission?: "automatic" | "manual";
  fuelType?: "diesel" | "electric" | "hybrid" | "benzina";
}

export interface TransferPricingDetails {
  baseFare: number;
  distancePrice: number;
  totalPrice: number;
  pricePerKm: number;
  promoCode?: string;
  discountAmount?: number;
  isReferralDiscount?: boolean;
  /** Wallet credit spent; `totalPrice` above is always the pre-credit price. */
  walletCreditApplied?: number;
}

export interface TransferEmailData {
  transferNumber: number;
  customerInfo: CustomerInfo;
  vehicleInfo: TransferVehicleInfo;
  pickupLocation: TransferLocation;
  dropoffLocation: TransferLocation;
  pickupDate: string;
  pickupTime: string;
  returnDate?: string;
  returnTime?: string;
  transferType: "one_way" | "round_trip";
  passengers: number;
  luggageCount?: number;
  distanceKm: number;
  estimatedDurationMinutes: number;
  pricingDetails: TransferPricingDetails;
  paymentMethod: "cash_on_delivery" | "card_on_delivery" | "card_online";
  referral?: ReferralEmailBlockData;
  locale?: "en" | "ro";
}

export type CustomerMessageEmailType =
  | "confirmation"
  | "modification"
  | "cancellation"
  | "reminder";

export interface CustomerMessageEmailData {
  emailType: CustomerMessageEmailType;
  subject: string;
  message: string;
  summary: {
    reference: string;
    vehicle: string;
    dates: string;
    pickup: string;
    return: string;
    totalPrice: number;
  };
}
