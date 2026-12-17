import { ArrowDownRight, Search } from 'lucide-react';
import { CarCategory } from '../types/rental';
import { HERO_IMAGE_PATH } from '../data/initialData';
import { CarImage } from './CarImage';

interface HeroSectionProps {
  searchQuery: string;
  onSearchChange: (val: string) => void;
  selectedCategory: CarCategory | 'Barchasi';
  onCategoryChange: (cat: CarCategory | 'Barchasi') => void;
  selectedDays: number;
  onDaysChange: (days: number) => void;
  totalCars: number;
  onJumpToCatalog: () => void;
}

const CATEGORIES: Array<CarCategory | 'Barchasi'> = [
  'Barchasi',
  'Biznes',
  'Sport',
  'Krossover',
  'Yo‘ltanlamas',
  'Elektromobil',
];

export function HeroSection({
  searchQuery,
  onSearchChange,
  selectedCategory,
  onCategoryChange,
  selectedDays,
  onDaysChange,
  totalCars,
  onJumpToCatalog,
}: HeroSectionProps) {
  return (
    <section className="max-w-[1280px] mx-auto px-5 sm:px-8 pt-8 pb-10">
      {/* Editorial 2-column split hero with matched height */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        <div className="lg:col-span-5 flex flex-col justify-between bg-white border border-[#e2e6ec] rounded-xl p-7 sm:p-9">
          <div>
            <p className="text-xs font-semibold text-[#525b66] tracking-wide mb-4">
              Toshkent avtoparki · 24/7 topshirish · Sug‘urta kiritilgan
            </p>
            <h1 className="hero-display headline-balance font-extrabold text-[#0f1419] mb-5">
              Har bir safaringiz uchun mukammal avtomobil
            </h1>
            <p className="text-[15px] leading-relaxed text-[#525b66] max-w-md mb-8">
              Model, kuzov rangi, komplektatsiya va ijara kunlarini o‘zingiz tanlang. Ortiqcha
              hujjatlarsiz bir necha daqiqada onlayn bron qiling.
            </p>
          </div>

          <div>
            <div className="flex flex-wrap items-center gap-3 mb-7">
              <button
                type="button"
                onClick={onJumpToCatalog}
                className="btn-primary px-6 py-3 rounded-lg text-sm inline-flex items-center gap-2 whitespace-nowrap shrink-0"
              >
                Avtoparkni ko‘rish
                <ArrowDownRight className="w-4 h-4" />
              </button>
            </div>

            <div className="pt-6 border-t border-[#e2e6ec] grid grid-cols-3 gap-4">
              <div>
                <div className="tabular-price text-lg font-bold text-[#0f1419]">{totalCars} ta</div>
                <div className="text-xs text-[#525b66] mt-0.5">Faol model</div>
              </div>
              <div>
                <div className="tabular-price text-lg font-bold text-[#0f1419]">15 daq</div>
                <div className="text-xs text-[#525b66] mt-0.5">Rasmiylashtirish</div>
              </div>
              <div>
                <div className="tabular-price text-lg font-bold text-[#0f1419]">2024–25</div>
                <div className="text-xs text-[#525b66] mt-0.5">Yangi avtopark</div>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 relative rounded-xl overflow-hidden border border-[#e2e6ec] min-h-[300px] sm:min-h-[400px]">
          <CarImage
            src={HERO_IMAGE_PATH}
            alt="Mercedes-Benz S 500 4MATIC premium sedan"
            title="Mercedes-Benz S 500 4MATIC"
            className="w-full h-full lg:h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent pointer-events-none" />
          <div className="absolute bottom-0 inset-x-0 p-6 sm:p-8 flex items-end justify-between gap-4 text-white">
            <div>
              <p className="text-xs text-white/80 mb-1">Flagman tanlov · Biznes klass</p>
              <p className="font-display text-xl sm:text-2xl font-bold tracking-tight">
                Mercedes-Benz S 500 4MATIC
              </p>
            </div>
            <div className="text-right shrink-0">
              <p className="text-xs text-white/80">Kunlik ijara</p>
              <p className="tabular-price text-base sm:text-lg font-semibold">1 850 000 so‘m</p>
            </div>
          </div>
        </div>
      </div>

      {/* Full-width 4-column horizontal search & booking strip below the hero split */}
      <div className="mt-6 bg-white border border-[#e2e6ec] rounded-xl p-4 sm:p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-end">
        <div>
          <label htmlFor="hero-search" className="block text-xs font-semibold text-[#525b66] mb-1.5">
            Marka yoki model
          </label>
          <div className="relative">
            <Search className="w-4 h-4 text-[#7c8591] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="hero-search"
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Masalan: Mercedes, Audi, Lucid..."
              className="input-field pl-9"
            />
          </div>
        </div>

        <div>
          <label htmlFor="hero-category" className="block text-xs font-semibold text-[#525b66] mb-1.5">
            Avtomobil toifasi
          </label>
          <select
            id="hero-category"
            value={selectedCategory}
            onChange={(e) => onCategoryChange(e.target.value as CarCategory | 'Barchasi')}
            className="input-field"
          >
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="hero-days" className="block text-xs font-semibold text-[#525b66] mb-1.5">
            Rejalashtirilgan muddat
          </label>
          <select
            id="hero-days"
            value={selectedDays}
            onChange={(e) => onDaysChange(Number(e.target.value))}
            className="input-field"
          >
            <option value={1}>1 kunlik ijara</option>
            <option value={2}>2 kunlik ijara</option>
            <option value={3}>3 kunlik ijara</option>
            <option value={5}>5 kunlik ijara</option>
            <option value={7}>7 kun (1 hafta)</option>
            <option value={14}>14 kun (2 hafta)</option>
            <option value={30}>30 kun (1 oy)</option>
          </select>
        </div>

        <div>
          <button
            type="button"
            onClick={onJumpToCatalog}
            className="btn-dark w-full py-2.5 px-4 rounded-lg text-sm whitespace-nowrap"
          >
            Mos mashinalarni ko‘rsatish
          </button>
        </div>
      </div>
    </section>
  );
}
