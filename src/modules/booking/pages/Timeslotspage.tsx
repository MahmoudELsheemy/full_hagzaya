import { useEffect, useRef, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { bookingApi } from '../api/booking.api';
import { BookingStepper } from '../components/BookingStepper';
import type { Slot } from '../types/booking.types';
import { useBookingFlow } from '../hooks/useBookingFlow';
import { PaymentMethod } from '../types/Booking.enums';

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
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric',
        });
    } catch {
        return dateStr;
    }
}

export function TimeSlotsPage() {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const { state, updateState } = useBookingFlow();
    const date = state.date ?? '';

    const [slots, setSlots] = useState<Slot[]>([]);
    const [slotsLoading, setSlotsLoading] = useState(false);
    const [slotsError, setSlotsError] = useState<string | null>(null);
    const [selectedSlot, setSelectedSlot] = useState<Slot | null>(null);
    const [confirming, setConfirming] = useState(false);
    const [confirmError, setConfirmError] = useState<string | null>(null);

    const fetchedRef = useRef(false); // ← guard بـ useRef

    useEffect(() => {
        if (!id || !date) {
            if (id) navigate(`/booking/date/${id}`, { replace: true });
            return;
        }

        if (fetchedRef.current) return; // ← منع التكرار
        fetchedRef.current = true;

        setSlotsLoading(true);
        bookingApi
            .getAvailableSlots(Number(id), date)
            .then(setSlots)
            .catch((err) => {
                console.error(err);
                setSlotsError('تعذر تحميل الفترات.');
            })
            .finally(() => setSlotsLoading(false));
    }, [id, date, navigate]);

    const handleConfirmSlot = async () => {
        if (!selectedSlot || !id) return;
        setConfirming(true);
        setConfirmError(null);
        try {
            const result = await bookingApi.createBooking({
                slotIds: [selectedSlot.id],
                paymentMethod: PaymentMethod.VodafoneCash,
                usePoints: false,
            });

            updateState({
                slot: selectedSlot,
                bookingId: result.bookingId,
                totalAmount: result.totalAmount ?? selectedSlot.price,
            });

            navigate('/booking/payment');
        } catch (err) {
            console.error('Booking creation failed:', err);
            setConfirmError('تعذر تأكيد الفترة، قد تكون محجوزة بالفعل. يرجى اختيار فترة أخرى.');
            fetchedRef.current = false; // ← نسمح بـ refresh للـ slots بعد الخطأ
            bookingApi
                .getAvailableSlots(Number(id), date)
                .then(setSlots)
                .catch(() => { });
        } finally {
            setConfirming(false);
        }
    };

    return (
        <div className="min-h-screen bg-[#f6f8f7] pb-16 font-ar" dir="rtl">
            <div className="max-w-2xl mx-auto px-4 md:px-8 pt-8 space-y-6">
                <BookingStepper current={2} />

                <div className="bg-white rounded-2xl border border-[#e1e3e1] p-6 shadow-sm space-y-6">
                    <div className="flex items-center gap-3">
                        <button
                            onClick={() => navigate(`/booking/date/${id}`)}
                            className="w-9 h-9 rounded-lg bg-white border border-[#e1e3e1] flex items-center justify-center hover:bg-[#f0f2f0] transition-colors shrink-0"
                            aria-label="رجوع"
                        >
                            <span className="material-symbols-outlined text-[#3e4a3c] text-base">arrow_forward</span>
                        </button>
                        <div>
                            <h1 className="font-extrabold text-lg text-[#191c1c]">اختر الفترة</h1>
                            <p className="text-xs text-[#3e4a3c]">{formatDisplayDate(date)}</p>
                        </div>
                    </div>

                    {slotsLoading ? (
                        <div className="flex items-center justify-center py-12">
                            <span className="material-symbols-outlined animate-spin text-3xl text-[#006b20]">
                                progress_activity
                            </span>
                        </div>
                    ) : slotsError ? (
                        <div className="py-8 text-center bg-[#fdecea] rounded-xl">
                            <p className="text-xs font-bold text-[#c62828]">{slotsError}</p>
                        </div>
                    ) : slots.length === 0 ? (
                        <div className="py-12 text-center bg-[#f0f2f0]/50 rounded-xl border border-dashed border-[#e1e3e1]">
                            <span className="material-symbols-outlined text-3xl text-[#3e4a3c]/30 mb-2">
                                event_busy
                            </span>
                            <p className="text-xs font-bold text-[#3e4a3c]/50">لا توجد فترات متاحة لهذا اليوم</p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                            {slots.map((slot) => (
                                <button
                                    key={slot.id}
                                    disabled={!slot.isAvailable}
                                    onClick={() => setSelectedSlot(slot)}
                                    className={`relative p-3 rounded-xl border-2 text-center text-xs font-bold transition-all ${!slot.isAvailable
                                            ? 'border-transparent bg-[#f0f2f0] text-[#3e4a3c]/40 cursor-not-allowed'
                                            : selectedSlot?.id === slot.id
                                                ? 'border-[#006b20] bg-[#e8f5e9]/40 text-[#191c1c]'
                                                : 'border-[#e1e3e1] hover:border-[#006b20] text-[#191c1c] bg-white'
                                        }`}
                                >
                                    <div className="flex items-center justify-center gap-1 mb-1">
                                        <span className="material-symbols-outlined text-sm">schedule</span>
                                        <span>{formatTime(slot.startTime)}</span>
                                    </div>
                                    <div className="text-[10px] font-semibold opacity-60">
                                        {formatTime(slot.endTime)}
                                    </div>
                                    {slot.isAvailable ? (
                                        <div className="text-[#006b20] mt-1">EGP {slot.price}</div>
                                    ) : (
                                        <span className="inline-block mt-1 bg-[#3e4a3c]/10 text-[#3e4a3c]/50 text-[10px] px-2 py-0.5 rounded-full">
                                            محجوز
                                        </span>
                                    )}
                                </button>
                            ))}
                        </div>
                    )}

                    {confirmError && (
                        <div className="bg-[#fdecea] rounded-xl p-3 text-xs font-bold text-[#c62828]">
                            {confirmError}
                        </div>
                    )}

                    <button
                        onClick={handleConfirmSlot}
                        disabled={!selectedSlot || confirming}
                        className="w-full bg-[#006b20] hover:bg-[#005318] disabled:bg-[#3e4a3c]/30 disabled:cursor-not-allowed text-white py-3.5 rounded-xl font-black text-sm transition-colors shadow-sm flex items-center justify-center gap-2"
                    >
                        {confirming ? (
                            <span className="material-symbols-outlined animate-spin text-lg">progress_activity</span>
                        ) : (
                            <span>تأكيد الفترة</span>
                        )}
                    </button>
                </div>
            </div>
        </div>
    );
}