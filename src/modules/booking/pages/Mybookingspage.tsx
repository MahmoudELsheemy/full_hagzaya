import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { bookingApi } from '../api/booking.api';
import { BookingStatusBadge } from '../components/Bookingstatusbadge';
import type { MyBooking } from '../types/booking.types';
import { BookingStatus } from '../types/Booking.enums';

function formatTime(timeStr: string) {
    try {
        if (!timeStr) return '--:--';
        if (timeStr.includes('T')) {
            return new Date(timeStr).toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' });
        }
        return timeStr;
    } catch {
        return timeStr || '--:--';
    }
}

function formatDisplayDate(dateStr: string) {
    if (!dateStr) return '--';
    try {
        return new Date(dateStr).toLocaleDateString('ar-EG', {
            weekday: 'short',
            month: 'short',
            day: 'numeric',
        });
    } catch {
        return dateStr;
    }
}

/** Statuses a player can still cancel from. Once confirmed/paid-review or
 * past, cancellation is no longer offered in this UI. */
const CANCELLABLE_STATUSES: BookingStatus[] = [
    BookingStatus.Pending,
    BookingStatus.PendingPayment,
    BookingStatus.PaymentSubmitted,
];

export function MyBookingsPage() {
    const navigate = useNavigate();
    const [bookings, setBookings] = useState<MyBooking[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [loadError, setLoadError] = useState<string | null>(null);
    const [cancelingId, setCancelingId] = useState<number | null>(null);
    const [cancelTarget, setCancelTarget] = useState<MyBooking | null>(null);
    const [cancelReason, setCancelReason] = useState('');
    const [cancelError, setCancelError] = useState<string | null>(null);

    const loadBookings = () => {
        setIsLoading(true);
        setLoadError(null);
        bookingApi
            .getMyBookings()
            .then(setBookings)
            .catch((err) => {
                console.error('Failed to load bookings:', err);
                setLoadError('تعذر تحميل حجوزاتك. حاول مرة أخرى.');
            })
            .finally(() => setIsLoading(false));
    };

    useEffect(() => {
        loadBookings();
    }, []);

    const handleConfirmCancel = async () => {
        if (!cancelTarget) return;
        setCancelingId(cancelTarget.bookingId);
        setCancelError(null);
        try {
            await bookingApi.cancelBooking({
                bookingId: cancelTarget.bookingId,
                reason: cancelReason.trim() || 'ألغى اللاعب الحجز',
            });
            setBookings((prev) =>
                prev.map((b) =>
                    b.bookingId === cancelTarget.bookingId ? { ...b, status: BookingStatus.Cancelled } : b
                )
            );
            setCancelTarget(null);
            setCancelReason('');
        } catch (err) {
            console.error('Cancel failed:', err);
            setCancelError('تعذر إلغاء الحجز. يرجى المحاولة مرة أخرى.');
        } finally {
            setCancelingId(null);
        }
    };

    return (
        <div className="min-h-screen bg-[#f6f8f7] pb-16 font-ar" dir="rtl">
            <div className="max-w-3xl mx-auto px-4 md:px-8 pt-8 space-y-6">
                <div className="flex items-center justify-between">
                    <h1 className="text-xl font-black text-[#191c1c]">حجوزاتي</h1>
                    <button
                        onClick={() => navigate('/fields')}
                        className="text-xs font-bold text-[#006b20] flex items-center gap-1"
                    >
                        <span>حجز جديد</span>
                        <span className="material-symbols-outlined text-base">add_circle</span>
                    </button>
                </div>

                {isLoading ? (
                    <div className="flex items-center justify-center py-16">
                        <span className="material-symbols-outlined animate-spin text-3xl text-[#006b20]">
                            progress_activity
                        </span>
                    </div>
                ) : loadError ? (
                    <div className="bg-white rounded-2xl border border-[#e1e3e1] p-8 text-center space-y-3">
                        <p className="text-xs font-bold text-[#c62828]">{loadError}</p>
                        <button
                            onClick={loadBookings}
                            className="text-xs font-bold text-[#006b20] underline"
                        >
                            إعادة المحاولة
                        </button>
                    </div>
                ) : bookings.length === 0 ? (
                    <div className="bg-white rounded-2xl border border-[#e1e3e1] p-10 text-center space-y-3">
                        <span className="material-symbols-outlined text-4xl text-[#3e4a3c]/30">event_busy</span>
                        <h3 className="font-bold text-sm text-[#191c1c]">لا توجد حجوزات حتى الآن</h3>
                        <p className="text-xs text-[#3e4a3c]">ابدأ بحجز ملعبك الأول الآن</p>
                        <button
                            onClick={() => navigate('/fields')}
                            className="bg-[#006b20] text-white py-2.5 px-6 rounded-xl text-xs font-bold"
                        >
                            تصفح الملاعب
                        </button>
                    </div>
                ) : (
                    <div className="space-y-3">
                        {bookings.map((booking) => {
                            const canCancel = CANCELLABLE_STATUSES.includes(booking.status);
                            return (
                                <div
                                    key={booking.bookingId}
                                    className="bg-white rounded-2xl border border-[#e1e3e1] p-5 shadow-sm space-y-3"
                                >
                                    <div className="flex items-start justify-between gap-3">
                                        <div className="space-y-1">
                                            <h3 className="font-extrabold text-sm text-[#191c1c]">
                                                {booking.fieldName}
                                            </h3>
                                            <div className="flex items-center gap-2 text-xs text-[#3e4a3c] font-semibold">
                                                <span className="material-symbols-outlined text-sm text-[#006b20]">
                                                    calendar_month
                                                </span>
                                                <span>{formatDisplayDate(booking.date)}</span>
                                                <span className="text-[#e1e3e1]">|</span>
                                                <span>
                                                    {formatTime(booking.startTime)} — {formatTime(booking.endTime)}
                                                </span>
                                            </div>
                                        </div>
                                        <BookingStatusBadge status={booking.status} />
                                    </div>

                                    <div className="flex items-center justify-between pt-3 border-t border-[#f0f2f0]">
                                        <span className="text-sm font-black text-[#006b20]">
                                            EGP {booking.totalAmount}
                                        </span>
                                        {canCancel && (
                                            <button
                                                onClick={() => setCancelTarget(booking)}
                                                disabled={cancelingId === booking.bookingId}
                                                className="text-xs font-bold text-rose-600 hover:text-rose-700 flex items-center gap-1 disabled:opacity-50"
                                            >
                                                <span className="material-symbols-outlined text-base">cancel</span>
                                                <span>إلغاء الحجز</span>
                                            </button>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>

            {/* ─── Cancel Confirmation Modal ─── */}
            {cancelTarget && (
                <div
                    className="fixed inset-0 bg-black/40 flex items-center justify-center px-4 z-50"
                    onClick={() => !cancelingId && setCancelTarget(null)}
                >
                    <div
                        className="bg-white rounded-2xl border border-[#e1e3e1] shadow-xl p-6 max-w-sm w-full space-y-4"
                        dir="rtl"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="space-y-1">
                            <h3 className="font-extrabold text-base text-[#191c1c]">تأكيد إلغاء الحجز</h3>
                            <p className="text-xs text-[#3e4a3c]">
                                هل أنت متأكد من إلغاء حجز {cancelTarget.fieldName}؟ لا يمكن التراجع عن هذا الإجراء.
                            </p>
                        </div>

                        <div className="space-y-1.5">
                            <label className="text-xs font-bold text-[#3e4a3c]">سبب الإلغاء (اختياري)</label>
                            <input
                                type="text"
                                value={cancelReason}
                                onChange={(e) => setCancelReason(e.target.value)}
                                placeholder="مثال: تغيرت الخطط"
                                className="w-full text-xs font-semibold px-3 h-10 border border-[#e1e3e1] rounded-xl focus:outline-none focus:border-[#006b20] transition-colors"
                            />
                        </div>

                        {cancelError && (
                            <div className="bg-[#fdecea] rounded-xl p-3 text-xs font-bold text-[#c62828]">
                                {cancelError}
                            </div>
                        )}

                        <div className="flex gap-3">
                            <button
                                onClick={handleConfirmCancel}
                                disabled={cancelingId === cancelTarget.bookingId}
                                className="flex-1 bg-rose-600 hover:bg-rose-700 disabled:bg-rose-300 text-white py-2.5 rounded-xl font-bold text-xs transition-colors flex items-center justify-center gap-2"
                            >
                                {cancelingId === cancelTarget.bookingId ? (
                                    <span className="material-symbols-outlined animate-spin text-base">
                                        progress_activity
                                    </span>
                                ) : (
                                    <span>تأكيد الإلغاء</span>
                                )}
                            </button>
                            <button
                                onClick={() => setCancelTarget(null)}
                                disabled={cancelingId === cancelTarget.bookingId}
                                className="flex-1 bg-[#f0f2f0] hover:bg-[#e1e3e1] text-[#191c1c] py-2.5 rounded-xl font-bold text-xs transition-colors"
                            >
                                تراجع
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}