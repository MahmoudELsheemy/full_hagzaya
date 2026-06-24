// ─────────────────────────────────────────────────────────────────────────────
// Mirrors backend Hagzaya.Domain.Enums exactly (string-keyed, serialized as
// strings by the API). Project rule: no `enum` keyword — use `as const`
// objects + derived union types instead, so they survive isolatedModules /
// verbatimModuleSyntax cleanly and tree-shake like plain values.
// ─────────────────────────────────────────────────────────────────────────────

export const PaymentMethod = {
    VodafoneCash: 0,
    InstaPay: 1,
} as const;
export type PaymentMethod = (typeof PaymentMethod)[keyof typeof PaymentMethod];

export const BookingStatus = {
    Pending: 0,
    PendingPayment: 1,
    PaymentSubmitted: 2,
    AwaitingAdminApproval: 3,
    Confirmed: 4,
    Cancelled: 5,
    Rejected: 6,
    Expired: 7,
} as const;
export type BookingStatus = (typeof BookingStatus)[keyof typeof BookingStatus];

export const SlotStatus = {
    Available: 0,
    Reserved: 1,
    Booked: 2,
    PaymentSent: 3,
    UnderReview: 4,
} as const;
export type SlotStatus = (typeof SlotStatus)[keyof typeof SlotStatus];

export const ApprovalStatus = {
    Pending: 'Pending',
    Approved: 'Approved',
    Rejected: 'Rejected',
} as const;
export type ApprovalStatus = (typeof ApprovalStatus)[keyof typeof ApprovalStatus];

// ─── Display helpers (Arabic labels + badge tokens for status pills) ───────

export const BOOKING_STATUS_LABELS: Record<BookingStatus, string> = {
    [BookingStatus.Pending]: 'قيد الإنشاء',
    [BookingStatus.PendingPayment]: 'بانتظار الدفع',
    [BookingStatus.PaymentSubmitted]: 'تم إرسال الإيصال',
    [BookingStatus.AwaitingAdminApproval]: 'قيد المراجعة',
    [BookingStatus.Confirmed]: 'مؤكد',
    [BookingStatus.Cancelled]: 'ملغي',
    [BookingStatus.Rejected]: 'مرفوض',
    [BookingStatus.Expired]: 'منتهي الصلاحية',
};

// Tailwind token pairs per status — bg / text — kept centralized so badge
// colors never drift between pages.
export const BOOKING_STATUS_STYLES: Record<BookingStatus, { bg: string; text: string }> = {
    [BookingStatus.Pending]: { bg: 'bg-[#f0f2f0]', text: 'text-[#3e4a3c]' },
    [BookingStatus.PendingPayment]: { bg: 'bg-[#fff3e0]', text: 'text-[#b86a00]' },
    [BookingStatus.PaymentSubmitted]: { bg: 'bg-[#e3f2fd]', text: 'text-[#0d6cb0]' },
    [BookingStatus.AwaitingAdminApproval]: { bg: 'bg-[#e3f2fd]', text: 'text-[#0d6cb0]' },
    [BookingStatus.Confirmed]: { bg: 'bg-[#e8f5e9]', text: 'text-[#006b20]' },
    [BookingStatus.Cancelled]: { bg: 'bg-[#f0f2f0]', text: 'text-[#3e4a3c]/60' },
    [BookingStatus.Rejected]: { bg: 'bg-[#fdecea]', text: 'text-[#c62828]' },
    [BookingStatus.Expired]: { bg: 'bg-[#f0f2f0]', text: 'text-[#3e4a3c]/60' },
};

export const PAYMENT_METHOD_LABELS: Record<PaymentMethod, string> = {
    [PaymentMethod.VodafoneCash]: 'فودافون كاش',
    [PaymentMethod.InstaPay]: 'إنستا باي',
};