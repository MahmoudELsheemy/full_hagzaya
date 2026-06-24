import { useNavigate } from 'react-router-dom';
import { useBookingFlow } from '../hooks/useBookingFlow';

export function BookingSuccessPage() {
    const navigate = useNavigate();
    const { state, clearState } = useBookingFlow();

    const handleGoToBookings = () => {
        clearState();
        navigate('/my-bookings');
    };

    const handleBookAnother = () => {
        const fieldId = state.fieldId;
        clearState();
        navigate(fieldId ? `/fields/${fieldId}` : '/fields');
    };

    return (
        <div className="min-h-screen bg-[#f6f8f7] flex items-center justify-center px-4" dir="rtl">
            <div className="bg-white rounded-3xl border border-[#e1e3e1] shadow-xl p-10 max-w-md w-full text-center space-y-6">
                <div className="w-20 h-20 bg-[#e8f5e9] rounded-full flex items-center justify-center mx-auto">
                    <span className="material-symbols-outlined text-4xl text-[#006b20]">check_circle</span>
                </div>
                <div className="space-y-2">
                    <h2 className="text-xl font-black text-[#191c1c]">تم إرسال إيصال الدفع بنجاح</h2>
                    <p className="text-sm text-[#3e4a3c]">
                        سيتم مراجعة الإيصال والتأكيد خلال دقائق. ستتلقى إشعاراً فور تأكيد الحجز.
                    </p>
                </div>
                {state.bookingId && (
                    <div className="bg-[#f0f2f0] rounded-xl p-4 text-xs font-bold text-[#3e4a3c] space-y-1">
                        <div className="flex justify-between">
                            <span>رقم الحجز</span>
                            <span className="text-[#006b20]">#{state.bookingId}</span>
                        </div>
                        <div className="flex justify-between">
                            <span>المبلغ</span>
                            <span className="text-[#006b20]">EGP {state.totalAmount}</span>
                        </div>
                    </div>
                )}
                <div className="flex gap-3">
                    <button
                        onClick={handleGoToBookings}
                        className="flex-1 bg-[#006b20] hover:bg-[#005318] text-white py-3 rounded-xl font-bold text-xs transition-colors"
                    >
                        حجوزاتي
                    </button>
                    <button
                        onClick={handleBookAnother}
                        className="flex-1 bg-[#f0f2f0] hover:bg-[#e1e3e1] text-[#191c1c] py-3 rounded-xl font-bold text-xs transition-colors"
                    >
                        حجز موعد آخر
                    </button>
                </div>
            </div>
        </div>
    );
}