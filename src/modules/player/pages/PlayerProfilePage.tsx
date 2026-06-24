import { useState } from 'react';
import { usePlayerProfile } from '../hooks/usePlayerProfile';
import { ProfileForm } from '../components/ProfileForm';
import { Link, useNavigate } from 'react-router-dom';

export function PlayerProfilePage() {
    const { profile, points, isLoading, error, updateProfile } = usePlayerProfile();
    const [isSaving, setIsSaving] = useState(false);
    const navigate = useNavigate();

    const handleSave = async (data: any) => {
        setIsSaving(true);
        try {
            await updateProfile(data);
        } finally {
            setIsSaving(false);
        }
    };

    if (isLoading && !profile) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-[#f6f8f7]">
                <span className="material-symbols-outlined animate-spin text-4xl text-[#006b20]">progress_activity</span>
            </div>
        );
    }

    if (error && !profile) {
        return (
            <div className="min-h-screen flex flex-col items-center justify-center bg-[#f6f8f7] p-4 text-center">
                <span className="material-symbols-outlined text-4xl text-[#c62828] mb-2">error</span>
                <p className="font-bold text-[#191c1c]">{error}</p>
                <button
                    onClick={() => window.location.reload()}
                    className="mt-4 bg-[#006b20] text-white px-4 py-2 rounded-xl text-sm font-bold"
                >
                    إعادة المحاولة
                </button>
            </div>
        );
    }

    if (!profile) return null;

    return (
        <div className="min-h-screen bg-[#f6f8f7] pb-16 font-ar" dir="rtl">
            {/* Header Area */}
            <div className="bg-[#006b20] pt-12 pb-24 px-4 md:px-8">
                <div className="max-w-4xl mx-auto flex items-center justify-between">
                    <div>
                        <h1 className="text-2xl font-black text-white mb-1">الملف الشخصي</h1>
                        <p className="text-sm text-white/80 font-semibold">إدارة بياناتك الشخصية وإعدادات حسابك</p>
                    </div>
                    <button
                        onClick={() => navigate('/dashboard')}
                        className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors"
                    >
                        <span className="material-symbols-outlined">arrow_forward</span>
                    </button>
                </div>
            </div>

            {/* Main Content Area */}
            <div className="max-w-4xl mx-auto px-4 md:px-8 -mt-16 space-y-6">
                
                {/* Stats / Points Card */}
                {points && (
                    <div className="bg-white rounded-2xl border border-[#e1e3e1] p-6 shadow-sm flex items-center justify-between">
                        <div className="flex items-center gap-4">
                            <div className="w-14 h-14 rounded-full bg-[#fff3e0] text-[#b86a00] flex items-center justify-center">
                                <span className="material-symbols-outlined text-3xl">workspace_premium</span>
                            </div>
                            <div>
                                <p className="text-xs font-bold text-[#3e4a3c] mb-0.5">مستوى الحساب</p>
                                <h3 className="text-lg font-black text-[#191c1c]">{points.level}</h3>
                            </div>
                        </div>
                        <div className="text-left border-r border-[#e1e3e1] pr-6">
                            <p className="text-xs font-bold text-[#3e4a3c] mb-0.5">النقاط</p>
                            <h3 className="text-xl font-black text-[#006b20]">{points.totalPoints}</h3>
                        </div>
                    </div>
                )}

                <div className="flex flex-col md:flex-row gap-6">
                    {/* Settings Sidebar */}
                    <div className="w-full md:w-64 shrink-0 space-y-2">
                        <Link
                            to="/player/profile"
                            className="flex items-center gap-3 p-3 rounded-xl bg-[#006b20] text-white font-bold text-sm shadow-sm"
                        >
                            <span className="material-symbols-outlined">person</span>
                            البيانات الأساسية
                        </Link>
                        <Link
                            to="/player/settings/notifications"
                            className="flex items-center gap-3 p-3 rounded-xl bg-white hover:bg-[#f0f2f0] border border-[#e1e3e1] text-[#3e4a3c] font-bold text-sm transition-colors"
                        >
                            <span className="material-symbols-outlined">notifications</span>
                            إعدادات التنبيهات
                        </Link>
                        <Link
                            to="/player/settings/security"
                            className="flex items-center gap-3 p-3 rounded-xl bg-white hover:bg-[#f0f2f0] border border-[#e1e3e1] text-[#3e4a3c] font-bold text-sm transition-colors"
                        >
                            <span className="material-symbols-outlined">lock</span>
                            الأمان وكلمة المرور
                        </Link>
                    </div>

                    {/* Form Area */}
                    <div className="flex-1 bg-white rounded-2xl border border-[#e1e3e1] p-6 shadow-sm">
                        <div className="flex items-center gap-4 mb-8">
                            <div className="relative group">
                                <div className="w-20 h-20 rounded-full bg-[#e8f5e9] text-[#006b20] border-4 border-white shadow-md flex items-center justify-center overflow-hidden">
                                    {profile.avatarUrl ? (
                                        <img src={profile.avatarUrl} alt="Avatar" className="w-full h-full object-cover" />
                                    ) : (
                                        <span className="material-symbols-outlined text-4xl">person</span>
                                    )}
                                </div>
                                {/* Placeholder for avatar upload */}
                                <button className="absolute bottom-0 right-0 w-7 h-7 rounded-full bg-white border border-[#e1e3e1] text-[#3e4a3c] shadow-sm flex items-center justify-center hover:text-[#006b20] transition-colors">
                                    <span className="material-symbols-outlined text-[14px]">edit</span>
                                </button>
                            </div>
                            <div>
                                <h2 className="text-xl font-black text-[#191c1c]">{profile.displayName}</h2>
                                <p className="text-xs font-semibold text-[#3e4a3c]">{profile.email}</p>
                            </div>
                        </div>

                        <ProfileForm profile={profile} onSave={handleSave} isSaving={isSaving} />
                    </div>
                </div>
            </div>
        </div>
    );
}
