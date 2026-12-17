import { Heart, Trash2, X } from 'lucide-react';
import { Car } from '../types/rental';
import { formatPrice } from '../utils/storage';
import { CarImage } from './CarImage';

interface FavoritesDrawerProps {
  isOpen: boolean;
  likedCars: Car[];
  onClose: () => void;
  onRemoveLike: (carId: string) => void;
  onSelectCar: (car: Car) => void;
}

export function FavoritesDrawer({
  isOpen,
  likedCars,
  onClose,
  onRemoveLike,
  onSelectCar,
}: FavoritesDrawerProps) {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 drawer-backdrop flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Sevimli avtomobillar"
    >
      <div className="bg-white w-full max-w-md h-full flex flex-col border-l border-[#e2e6ec] shadow-2xl">
        <div className="px-6 py-4 border-b border-[#e2e6ec] flex items-center justify-between gap-4">
          <h2 className="font-display text-lg font-bold text-[#0f1419]">
            Sevimlilar ({likedCars.length})
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Sevimlilarni yopish"
            className="w-9 h-9 rounded-lg border border-[#e2e6ec] flex items-center justify-center text-[#0f1419] hover:bg-[#eff1f5]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {likedCars.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-16">
              <Heart className="w-10 h-10 text-[#7c8591] mb-3" strokeWidth={1.5} />
              <p className="font-display text-base font-bold text-[#0f1419] mb-1">
                Sevimlilar ro‘yxati bo‘sh
              </p>
              <p className="text-sm text-[#525b66] max-w-xs mb-6">
                Yoqqan avtomobillaringizga yurakcha bosing — ular bu yerda saqlanib qoladi.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="btn-dark px-5 py-2.5 rounded-lg text-sm"
              >
                Avtoparkka o‘tish
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {likedCars.map((car) => (
                <div
                  key={car.id}
                  className="border border-[#e2e6ec] rounded-xl p-3.5 flex gap-3.5 items-center"
                >
                  <div className="w-24 h-18 rounded-lg overflow-hidden bg-[#eff1f5] shrink-0">
                    <CarImage
                      src={car.image}
                      alt={`${car.brand} ${car.model}`}
                      title={car.model}
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-[11px] text-[#525b66]">
                      {car.category} · {car.year}
                    </p>
                    <h3 className="font-display text-sm font-bold text-[#0f1419] truncate">
                      {car.brand} {car.model}
                    </h3>
                    <p className="tabular-price text-xs font-semibold text-[#0f1419] mt-1">
                      {formatPrice(car.pricePerDay)} / kun
                    </p>
                    <div className="flex items-center gap-2 mt-2.5">
                      <button
                        type="button"
                        disabled={!car.available}
                        onClick={() => {
                          onClose();
                          onSelectCar(car);
                        }}
                        className="btn-dark text-xs px-3 py-1.5 rounded-md whitespace-nowrap disabled:opacity-45"
                      >
                        {car.available ? 'Bron qilish' : 'Band'}
                      </button>
                      <button
                        type="button"
                        onClick={() => onRemoveLike(car.id)}
                        aria-label="Sevimlilardan o‘chirish"
                        className="p-1.5 text-[#7c8591] hover:text-[#c81e1e]"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
