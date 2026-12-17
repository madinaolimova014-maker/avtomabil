import { LogOut, ShieldCheck, User as UserIcon, X } from 'lucide-react';
import { User } from '../types/rental';

interface AuthModalProps {
  isOpen: boolean;
  currentUser: User | null;
  onClose: () => void;
  onLogout: () => void;
  onGoToAdmin: () => void;
  onGoToOrders: () => void;
}

export function AuthModal({
  isOpen,
  currentUser,
  onClose,
  onLogout,
  onGoToAdmin,
  onGoToOrders,
}: AuthModalProps) {
  if (!isOpen || !currentUser) return null;

  return (
    <div
      className="fixed inset-0 z-50 drawer-backdrop flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Shaxsiy kabinet"
    >
      <div className="bg-white border border-[#e2e6ec] rounded-2xl w-full max-w-md overflow-hidden shadow-2xl">
        <div className="px-6 py-4 border-b border-[#e2e6ec] flex items-center justify-between">
          <h2 className="font-display text-lg font-bold text-[#0f1419]">Shaxsiy kabinet</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Oynani yopish"
            className="w-9 h-9 rounded-lg border border-[#e2e6ec] flex items-center justify-center text-[#0f1419] hover:bg-[#eff1f5]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          <div className="flex items-center gap-3.5 pb-5 border-b border-[#e2e6ec]">
            <div className="w-12 h-12 rounded-xl bg-[#0f1419] text-white flex items-center justify-center shrink-0">
              {currentUser.role === 'admin' ? (
                <ShieldCheck className="w-6 h-6" />
              ) : (
                <UserIcon className="w-6 h-6" />
              )}
            </div>
            <div className="min-w-0">
              <p className="font-display text-base font-bold text-[#0f1419] truncate">
                {currentUser.fullName}
              </p>
              <p className="text-xs text-[#525b66] truncate">
                {currentUser.email} · {currentUser.role === 'admin' ? 'Administrator' : 'Mijoz'}
              </p>
              {currentUser.phone && (
                <p className="tabular-price text-xs text-[#7c8591] mt-0.5">{currentUser.phone}</p>
              )}
            </div>
          </div>

          <div className="space-y-2.5">
            {currentUser.role === 'admin' && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onGoToAdmin();
                }}
                className="btn-primary w-full py-2.5 px-4 rounded-lg text-sm"
              >
                Admin panelni ochish (CRUD)
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                onClose();
                onGoToOrders();
              }}
              className="btn-outline w-full py-2.5 px-4 rounded-lg text-sm"
            >
              Buyurtmalarim tarixi
            </button>

            <button
              type="button"
              onClick={() => {
                onLogout();
                onClose();
              }}
              className="w-full py-2.5 px-4 rounded-lg text-sm font-semibold text-[#c81e1e] hover:bg-[#fdf2f2] transition-colors inline-flex items-center justify-center gap-2"
            >
              <LogOut className="w-4 h-4" />
              Hisobdan chiqish / Boshqa hisobga o‘tish
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
