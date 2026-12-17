import { Heart, ShoppingBag } from 'lucide-react';
import { Car } from '../types/rental';
import { formatPrice } from '../utils/storage';
import { CarImage } from './CarImage';

interface CarCardProps {
  car: Car;
  isLiked: boolean;
  plannedDays: number;
  onToggleLike: (carId: string) => void;
  onSelectCar: (car: Car) => void;
  onQuickAddCart: (car: Car) => void;
}

export function CarCard({
  car,
  isLiked,
  plannedDays,
  onToggleLike,
  onSelectCar,
  onQuickAddCart,
}: CarCardProps) {
  return (
    <article className="surface-card surface-card-interactive rounded-xl overflow-hidden flex flex-col">
      {/* Studio Image Lead (4:3 uniform aspect ratio) */}
      <div className="relative aspect-[4/3] bg-[#eff1f5] overflow-hidden">
        <button
          type="button"
          onClick={() => onSelectCar(car)}
          className="w-full h-full block text-left"
          aria-label={`${car.brand} ${car.model} tafsilotlarini ochish`}
        >
          <CarImage
            src={car.image}
            alt={`${car.brand} ${car.model}`}
            title={`${car.brand} ${car.model}`}
            className="w-full h-full object-cover transition-transform duration-300 hover:scale-[1.03]"
          />
        </button>

        {/* Functional Like Toggle */}
        <button
          type="button"
          onClick={() => onToggleLike(car.id)}
          aria-label={isLiked ? 'Sevimlilardan olib tashlash' : 'Sevimlilarga qo‘shish'}
          className={`absolute top-3.5 right-3.5 w-10 h-10 rounded-full flex items-center justify-center transition-colors ${
            isLiked
              ? 'bg-[#c81e1e] text-white'
              : 'bg-white/90 text-[#0f1419] hover:bg-white border border-[#e2e6ec]'
          }`}
        >
          <Heart className={`w-4 h-4 ${isLiked ? 'fill-current' : ''}`} />
        </button>

        {!car.available && (
          <div className="absolute bottom-3 left-3 bg-[#0f1419]/85 text-white text-xs font-medium px-2.5 py-1 rounded-md">
            Hozirda band
          </div>
        )}
      </div>

      {/* Card Content */}
      <div className="p-5 flex-1 flex flex-col">
        {/* Clean unboxed metadata (Zero-Pill discipline) */}
        <div className="flex items-center gap-2 text-xs text-[#525b66] mb-1.5">
          <span className="font-medium text-[#0f1419]">{car.category}</span>
          <span aria-hidden="true">·</span>
          <span className="tabular-price">{car.year}</span>
          <span aria-hidden="true">·</span>
          <span>{car.transmission}</span>
          <span aria-hidden="true">·</span>
          <span>{car.fuel}</span>
        </div>

        <button
          type="button"
          onClick={() => onSelectCar(car)}
          className="text-left group mb-3"
        >
          <h3 className="font-display text-lg font-bold text-[#0f1419] group-hover:text-[#c81e1e] transition-colors">
            {car.brand} {car.model}
          </h3>
        </button>

        {/* Available colors preview & seats */}
        <div className="flex items-center justify-between gap-3 text-xs text-[#525b66] pb-4 mb-4 border-b border-[#eff1f5]">
          <div className="flex items-center gap-1.5">
            <span>Ranglar:</span>
            <div className="flex items-center gap-1">
              {car.colors.map((c) => (
                <span
                  key={c.id}
                  title={c.name}
                  className="w-3.5 h-3.5 rounded-full border border-black/15 inline-block"
                  style={{ backgroundColor: c.hex }}
                />
              ))}
            </div>
          </div>
          <span>{car.seats} o‘rindiq</span>
        </div>

        {/* Price & Actions pinned to baseline */}
        <div className="mt-auto">
          <div className="flex items-baseline justify-between gap-2 mb-4">
            <div>
              <span className="tabular-price text-base font-bold text-[#0f1419]">
                {formatPrice(car.pricePerDay)}
              </span>
              <span className="text-xs text-[#525b66]"> / kun</span>
            </div>
            {plannedDays > 1 && (
              <span className="tabular-price text-xs text-[#525b66]">
                {plannedDays} kun: {formatPrice(car.pricePerDay * plannedDays)}
              </span>
            )}
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              disabled={!car.available}
              onClick={() => onSelectCar(car)}
              className="btn-dark flex-1 py-2.5 px-4 rounded-lg text-sm whitespace-nowrap disabled:opacity-45 disabled:cursor-not-allowed"
            >
              {car.available ? 'Tanlash va bron qilish' : 'Band qilingan'}
            </button>
            <button
              type="button"
              disabled={!car.available}
              onClick={() => onQuickAddCart(car)}
              title="Savatga tezkor qo‘shish"
              aria-label="Savatga tezkor qo‘shish"
              className="btn-outline w-10 h-10 rounded-lg flex items-center justify-center shrink-0 disabled:opacity-45 disabled:cursor-not-allowed"
            >
              <ShoppingBag className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
