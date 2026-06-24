import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BookingStepper } from '../components/BookingStepper';
import { useBookingFlow } from '../hooks/useBookingFlow';
import { PaymentMethod } from '../types/Booking.enums';
import type { PaymentFlowContext } from '../types/booking.types';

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

const WALLET_INFO: Record<PaymentMethod, { icon: string; iconColor: string; label: string; value: string; hint: string }> = {
    [PaymentMethod.VodafoneCash]: {
        icon: 'phone_android',
        iconColor: 'text-red-500',
        label: 'فودافون كاش',
        value: '01012345678',
        hint: 'يرجى تحويل المبلغ إلى الرقم التالي',
    },
    [PaymentMethod.InstaPay]: {
        icon: 'send_money',
        iconColor: 'text-blue-500',
        label: 'إنستا باي',
        value: 'hagzaya@instapay',
        hint: 'يرجى التحويل إلى العنوان التالي',
    },
};

/**
 * Step 3 — Payment Methods Page.
 * Receives BookingFlowContext via router state (the booking already exists
 * and the slot is already locked at this point). Player picks a wallet,
 * reads the dynamic transfer info, then proceeds to the receipt upload page.
 */
export function PaymentMethodsPage() {
    const navigate = useNavigate();
    const { state, updateState } = useBookingFlow();

    const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(state.paymentMethod ?? PaymentMethod.VodafoneCash);

    if (!state.bookingId || !state.slot) {
        // Direct navigation / refresh with no context — the booking lock step
        // can't be skipped, so send the player back to start the flow over.
        return (
            <div className="min-h-screen flex flex-col items-center justify-center bg-[#f6f8f7] gap-4 px-4 text-center" dir="rtl">
                <span className="material-symbols-outlined text-4xl text-[#3e4a3c]/40">error_outline</span>
                <h3 className="font-bold text-base text-[#191c1c]">انتهت صلاحية بيانات الحجز</h3>
                <p className="text-xs text-[#3e4a3c]">يرجى إعادة اختيار التاريخ والفترة لإكمال الحجز.</p>
                <button
                    onClick={() => navigate('/fields')}
                    className="bg-[#006b20] text-white py-2.5 px-6 rounded-xl text-xs font-bold"
                >
                    البدء من جديد
                </button>
            </div>
        );
    }

    const wallet = WALLET_INFO[paymentMethod];

    const handleNext = () => {
        updateState({ paymentMethod });
        navigate('/booking/receipt');
    };

    return (
        <div className="min-h-screen bg-[#f6f8f7] pb-16 font-ar" dir="rtl">
            <div className="max-w-2xl mx-auto px-4 md:px-8 pt-8 space-y-6">
                <BookingStepper current={3} />

                <div className="bg-white rounded-2xl border border-[#e1e3e1] p-6 shadow-sm space-y-6">
                    <div className="flex items-center gap-3">
                        <button
                            onClick={() => navigate(`/booking/slots/${state.fieldId}`)}
                            className="w-9 h-9 rounded-lg bg-white border border-[#e1e3e1] flex items-center justify-center hover:bg-[#f0f2f0] transition-colors shrink-0"
                            aria-label="رجوع"
                        >
                            <span className="material-symbols-outlined text-[#3e4a3c] text-base">arrow_forward</span>
                        </button>
                        <div>
                            <h1 className="font-extrabold text-lg text-[#191c1c]">وسيلة الدفع</h1>
                            <p className="text-xs text-[#3e4a3c]">
                                {formatTime(state.slot.startTime)} — {formatTime(state.slot.endTime)} · EGP{' '}
                                {state.totalAmount}
                            </p>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                        <button
                            onClick={() => setPaymentMethod(PaymentMethod.VodafoneCash)}
                            className={`p-4 rounded-xl border-2 text-center transition-all flex flex-col items-center gap-2 ${paymentMethod === PaymentMethod.VodafoneCash
                                ? 'border-[#006b20] bg-[#e8f5e9]/30'
                                : 'border-[#e1e3e1] bg-white hover:border-[#3e4a3c]/30'
                                }`}
                        >
                            <span className="material-symbols-outlined text-2xl text-red-500">phone_android</span>
                            <p className="text-xs font-black text-[#191c1c]">فودافون كاش</p>
                        </button>
                        <button
                            onClick={() => setPaymentMethod(PaymentMethod.InstaPay)}
                            className={`p-4 rounded-xl border-2 text-center transition-all flex flex-col items-center gap-2 ${paymentMethod === PaymentMethod.InstaPay
                                ? 'border-[#006b20] bg-[#e8f5e9]/30'
                                : 'border-[#e1e3e1] bg-white hover:border-[#3e4a3c]/30'
                                }`}
                        >
                            <span className="material-symbols-outlined text-2xl text-blue-500">send_money</span>
                            <p className="text-xs font-black text-[#191c1c]">إنستا باي</p>
                        </button>
                    </div>

                    <div className="bg-[#e8f5e9]/50 border border-[#006b20]/20 rounded-xl p-4 flex items-start gap-2.5">
                        <span className={`material-symbols-outlined text-[#006b20] text-base shrink-0 mt-0.5`}>
                            info
                        </span>
                        <div className="text-xs font-bold text-[#006b20] leading-relaxed">
                            <p>
                                {wallet.hint}:{' '}
                                <span className="bg-[#006b20] text-white px-2 py-0.5 rounded mx-0.5 font-black inline-block mt-1">
                                    {wallet.value}
                                </span>
                            </p>
                        </div>
                    </div>

                    <div className="bg-[#f0f2f0] rounded-xl p-4 space-y-2 text-xs font-bold text-[#3e4a3c]">
                        <div className="flex justify-between">
                            <span>المبلغ المطلوب تحويله</span>
                            <span className="text-[#006b20] text-sm font-black">EGP {state.totalAmount}</span>
                        </div>
                    </div>

                    <button
                        onClick={handleNext}
                        className="w-full bg-[#006b20] hover:bg-[#005318] text-white py-3.5 rounded-xl font-black text-sm transition-colors shadow-sm flex items-center justify-center gap-2"
                    >
                        <span>الانتقال لرفع الإيصال</span>
                        <span className="material-symbols-outlined text-lg">arrow_back</span>
                    </button>
                </div>
            </div>
        </div>
    );
}