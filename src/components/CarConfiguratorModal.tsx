import { useMemo, useState } from 'react';
import { Check, Heart, Minus, Plus, ShoppingBag, X } from 'lucide-react';
import { Car, CartItem, Order, User } from '../types/rental';
import { EXTRA_SERVICES } from '../data/initialData';
import { addDaysToDate, formatPrice, formatShortDate, getTodayIso } from '../utils/storage';
import { CarImage } from './CarImage';

interface CarConfiguratorModalProps {
  car: Car;
  initialDays: number;
  isLiked: boolean;
  currentUser: User | null;
  onClose: () => void;
  onToggleLike: (carId: string) => void;
  onAddToCart: (item: CartItem) => void;
  onPlaceDirectOrder: (payload: {
    customerName: string;
    customerPhone: string;
    deliveryAddress: string;
    paymentMethod: 'Naqd pul' | 'Plastik karta';
    item: CartItem;
  }) => Order;
}

const DAY_PRESETS = [1, 3, 5, 7, 14];

export function CarConfiguratorModal({
  car,
  initialDays,
  isLiked,
  currentUser,
  onClose,
  onToggleLike,
  onAddToCart,
  onPlaceDirectOrder,
}: CarConfiguratorModalProps) {
  const [selectedColorId, setSelectedColorId] = useState(car.colors[0]?.id ?? '');
  const [selectedTrimId, setSelectedTrimId] = useState(car.trims[0]?.id ?? '');
  const [days, setDays] = useState(Math.max(1, initialDays));
  const [pickupDate, setPickupDate] = useState(getTodayIso());
  const [selectedExtras, setSelectedExtras] = useState<string[]>([]);

  // Instant order sub-view inside the modal
  const [checkoutMode, setCheckoutMode] = useState(false);
  const [customerName, setCustomerName] = useState(currentUser?.fullName ?? '');
  const [customerPhone, setCustomerPhone] = useState(currentUser?.phone ?? '+998 ');
  const [deliveryAddress, setDeliveryAddress] = useState('Toshkent sh., markaziy ofisdan olib ketish');
  const [paymentMethod, setPaymentMethod] = useState<'Naqd pul' | 'Plastik karta'>('Plastik karta');
  const [formError, setFormError] = useState('');
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);

  const selectedColor = useMemo(
    () => car.colors.find((c) => c.id === selectedColorId) ?? car.colors[0],
    [car.colors, selectedColorId]
  );

  const selectedTrim = useMemo(
    () => car.trims.find((t) => t.id === selectedTrimId) ?? car.trims[0],
    [car.trims, selectedTrimId]
  );

  const extrasPricePerDay = useMemo(() => {
    return EXTRA_SERVICES.filter((ex) => selectedExtras.includes(ex.id)).reduce(
      (sum, ex) => sum + ex.pricePerDay,
      0
    );
  }, [selectedExtras]);

  const dailyTotal = car.pricePerDay + (selectedTrim?.dailyExtra ?? 0) + extrasPricePerDay;
  const grandTotal = dailyTotal * days;
  const returnDate = addDaysToDate(pickupDate, days);

  const toggleExtra = (id: string) => {
    setSelectedExtras((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const buildCartItem = (): CartItem => ({
    id: `cart-${car.id}-${selectedColor.id}-${selectedTrim.id}-${Date.now()}`,
    carId: car.id,
    brand: car.brand,
    model: car.model,
    image: car.image,
    color: selectedColor,
    trim: selectedTrim,
    days,
    pickupDate,
    extraIds: selectedExtras,
    basePricePerDay: car.pricePerDay,
    extrasPricePerDay,
    totalPrice: grandTotal,
  });

  const handleAddToCart = () => {
    onAddToCart(buildCartItem());
    onClose();
  };

  const handleConfirmDirectOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || customerPhone.trim().length < 9 || !deliveryAddress.trim()) {
      setFormError('Iltimos, ism-familiya, telefon raqami va manzilni to‘liq kiriting.');
      return;
    }
    setFormError('');
    const order = onPlaceDirectOrder({
      customerName: customerName.trim(),
      customerPhone: customerPhone.trim(),
      deliveryAddress: deliveryAddress.trim(),
      paymentMethod,
      item: buildCartItem(),
    });
    setConfirmedOrder(order);
  };

  return (
    <div
      className="fixed inset-0 z-50 drawer-backdrop flex items-center justify-center p-4 sm:p-6 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label={`${car.brand} ${car.model} bron qilish`}
    >
      <div className="bg-white border border-[#e2e6ec] rounded-2xl w-full max-w-[1040px] max-h-[92vh] overflow-y-auto shadow-2xl">
        {/* Modal Top Bar */}
        <div className="sticky top-0 z-10 bg-white/95 backdrop-blur-sm px-6 py-4 border-b border-[#e2e6ec] flex items-center justify-between gap-4">
          <div className="min-w-0">
            <p className="text-xs text-[#525b66]">
              {car.category} · {car.year} · {car.transmission} · {car.fuel}
            </p>
            <h2 className="font-display text-xl font-bold text-[#0f1419] truncate">
              {car.brand} {car.model}
            </h2>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onToggleLike(car.id)}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 border transition-colors whitespace-nowrap ${
                isLiked
                  ? 'bg-[#fdf2f2] border-[#f2c4c4] text-[#c81e1e]'
                  : 'bg-white border-[#e2e6ec] text-[#0f1419] hover:bg-[#eff1f5]'
              }`}
            >
              <Heart className={`w-3.5 h-3.5 ${isLiked ? 'fill-current' : ''}`} />
              {isLiked ? 'Sevimlilarda' : 'Sevimliga'}
            </button>

            <button
              type="button"
              onClick={onClose}
              aria-label="Oynani yopish"
              className="w-9 h-9 rounded-lg border border-[#e2e6ec] flex items-center justify-center text-[#0f1419] hover:bg-[#eff1f5]"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Order Confirmation State */}
        {confirmedOrder ? (
          <div className="p-8 sm:p-10 max-w-xl mx-auto text-center">
            <div className="w-12 h-12 rounded-full bg-[#e8f7ee] text-[#16a34a] flex items-center justify-center mx-auto mb-4">
              <Check className="w-6 h-6" />
            </div>
            <p className="tabular-price text-xs font-semibold text-[#16a34a] mb-1">
              Buyurtma #{confirmedOrder.orderNumber} qabul qilindi
            </p>
            <h3 className="font-display text-2xl font-bold text-[#0f1419] mb-2">
              Avtomobilingiz muvaffaqiyatli bron qilindi
            </h3>
            <p className="text-sm text-[#525b66] mb-6">
              Operatorimiz 10 daqiqa ichida {confirmedOrder.customerPhone} raqamiga bog‘lanib
              topshirish vaqtini tasdiqlaydi.
            </p>

            <div className="text-left bg-[#f7f8fa] border border-[#e2e6ec] rounded-xl p-5 mb-6 space-y-2.5 text-sm">
              <div className="flex justify-between gap-4">
                <span className="text-[#525b66]">Avtomobil</span>
                <span className="font-semibold text-[#0f1419]">
                  {car.brand} {car.model} ({selectedTrim.name})
                </span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-[#525b66]">Tanlangan rang</span>
                <span className="font-medium text-[#0f1419]">{selectedColor.name}</span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-[#525b66]">Ijara muddati</span>
                <span className="tabular-price font-medium text-[#0f1419]">
                  {formatShortDate(pickupDate)} — {formatShortDate(returnDate)} ({days} kun)
                </span>
              </div>
              <div className="flex justify-between gap-4 pt-2.5 border-t border-[#e2e6ec]">
                <span className="font-semibold text-[#0f1419]">Jami to‘lov</span>
                <span className="tabular-price font-bold text-[#c81e1e]">
                  {formatPrice(confirmedOrder.totalAmount)}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="btn-dark px-6 py-2.5 rounded-lg text-sm"
            >
              Avtoparkka qaytish
            </button>
          </div>
        ) : (
          /* Contiguous 2-column Configurator */
          <div className="grid grid-cols-1 lg:grid-cols-12">
            {/* Left Column: Vehicle Gallery & Technical Sheet */}
            <div className="lg:col-span-5 p-6 border-b lg:border-b-0 lg:border-r border-[#e2e6ec] bg-[#f7f8fa]/70 flex flex-col">
              <div className="aspect-[4/3] rounded-xl overflow-hidden border border-[#e2e6ec] bg-[#eff1f5] mb-5">
                <CarImage
                  src={car.image}
                  alt={`${car.brand} ${car.model}`}
                  title={`${car.brand} ${car.model}`}
                />
              </div>

              <p className="text-sm leading-relaxed text-[#525b66] mb-5">{car.description}</p>

              <div className="grid grid-cols-2 gap-3 text-xs mt-auto">
                <div className="bg-white border border-[#e2e6ec] rounded-lg p-3">
                  <span className="text-[#7c8591] block mb-0.5">Dvigatel quvvati</span>
                  <span className="font-semibold text-[#0f1419]">{car.power}</span>
                </div>
                <div className="bg-white border border-[#e2e6ec] rounded-lg p-3">
                  <span className="text-[#7c8591] block mb-0.5">Uzatmalar qutisi</span>
                  <span className="font-semibold text-[#0f1419]">{car.transmission}</span>
                </div>
                <div className="bg-white border border-[#e2e6ec] rounded-lg p-3">
                  <span className="text-[#7c8591] block mb-0.5">Yoqilg‘i turi</span>
                  <span className="font-semibold text-[#0f1419]">{car.fuel}</span>
                </div>
                <div className="bg-white border border-[#e2e6ec] rounded-lg p-3">
                  <span className="text-[#7c8591] block mb-0.5">O‘rindiqlar soni</span>
                  <span className="font-semibold text-[#0f1419]">{car.seats} ta</span>
                </div>
              </div>
            </div>

            {/* Right Column: Configuration or Checkout Form */}
            <div className="lg:col-span-7 p-6">
              {checkoutMode ? (
                <form onSubmit={handleConfirmDirectOrder} className="space-y-4">
                  <div className="flex items-center justify-between pb-3 border-b border-[#e2e6ec]">
                    <h3 className="font-display text-lg font-bold text-[#0f1419]">
                      Buyurtmani rasmiylashtirish
                    </h3>
                    <button
                      type="button"
                      onClick={() => setCheckoutMode(false)}
                      className="text-xs font-semibold text-[#525b66] hover:text-[#0f1419]"
                    >
                      Parametrlarga qaytish
                    </button>
                  </div>

                  <div className="bg-[#f7f8fa] border border-[#e2e6ec] rounded-xl p-4 text-xs space-y-1.5">
                    <div className="font-semibold text-[#0f1419] text-sm">
                      {car.brand} {car.model} · {selectedTrim.name}
                    </div>
                    <div className="text-[#525b66]">
                      Rang: {selectedColor.name} · Muddat: {days} kun ({formatShortDate(pickupDate)}{' '}
                      — {formatShortDate(returnDate)})
                    </div>
                    <div className="tabular-price font-bold text-[#c81e1e] text-sm pt-1">
                      Jami: {formatPrice(grandTotal)}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#0f1419] mb-1.5">
                      Ism va familiyangiz
                    </label>
                    <input
                      type="text"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="Masalan: Jasur Alimov"
                      className="input-field"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#0f1419] mb-1.5">
                      Telefon raqamingiz
                    </label>
                    <input
                      type="tel"
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      placeholder="+998 90 123 45 67"
                      className="input-field"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#0f1419] mb-1.5">
                      Olib ketish yoki yetkazib berish manzili
                    </label>
                    <input
                      type="text"
                      value={deliveryAddress}
                      onChange={(e) => setDeliveryAddress(e.target.value)}
                      className="input-field"
                      required
                    />
                  </div>

                  <div>
                    <span className="block text-xs font-semibold text-[#0f1419] mb-1.5">
                      To‘lov usuli (avtomobilni olishda)
                    </span>
                    <div className="grid grid-cols-2 gap-3">
                      {(['Plastik karta', 'Naqd pul'] as const).map((method) => (
                        <button
                          key={method}
                          type="button"
                          onClick={() => setPaymentMethod(method)}
                          className={`py-2.5 px-3 rounded-lg text-sm font-medium border transition-colors ${
                            paymentMethod === method
                              ? 'border-[#0f1419] bg-[#0f1419] text-white'
                              : 'border-[#e2e6ec] bg-white text-[#0f1419] hover:bg-[#f7f8fa]'
                          }`}
                        >
                          {method}
                        </button>
                      ))}
                    </div>
                  </div>

                  {formError && <p className="text-xs font-medium text-[#c81e1e]">{formError}</p>}

                  <button
                    type="submit"
                    className="btn-primary w-full py-3 rounded-lg text-sm mt-2"
                  >
                    Buyurtmani tasdiqlash ({formatPrice(grandTotal)})
                  </button>
                </form>
              ) : (
                <div className="space-y-6">
                  {/* 1. Model / Trim Selection */}
                  <div>
                    <div className="flex items-center justify-between mb-2.5">
                      <span className="text-xs font-semibold text-[#0f1419]">
                        1. Komplektatsiya / Model varianti
                      </span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {car.trims.map((trim) => {
                        const active = trim.id === selectedTrim.id;
                        return (
                          <button
                            key={trim.id}
                            type="button"
                            onClick={() => setSelectedTrimId(trim.id)}
                            className={`text-left p-3.5 rounded-xl border transition-colors ${
                              active
                                ? 'border-[#0f1419] bg-[#f7f8fa]'
                                : 'border-[#e2e6ec] bg-white hover:border-[#cfd6e0]'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2 mb-1">
                              <span className="text-sm font-semibold text-[#0f1419]">
                                {trim.name}
                              </span>
                              <span className="tabular-price text-xs font-semibold text-[#525b66]">
                                {trim.dailyExtra === 0
                                  ? 'Asosiy'
                                  : `+${formatPrice(trim.dailyExtra)}/kun`}
                              </span>
                            </div>
                            <p className="text-xs text-[#525b66]">{trim.summary}</p>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* 2. Color Selection */}
                  <div>
                    <div className="flex items-center justify-between mb-2.5">
                      <span className="text-xs font-semibold text-[#0f1419]">2. Kuzov rangi</span>
                      <span className="text-xs text-[#525b66] font-medium">
                        {selectedColor?.name}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-2.5">
                      {car.colors.map((color) => {
                        const active = color.id === selectedColor?.id;
                        return (
                          <button
                            key={color.id}
                            type="button"
                            onClick={() => setSelectedColorId(color.id)}
                            className={`flex items-center gap-2 px-3 py-2 rounded-lg border text-xs font-medium transition-colors ${
                              active
                                ? 'border-[#0f1419] bg-[#f7f8fa] text-[#0f1419]'
                                : 'border-[#e2e6ec] bg-white text-[#525b66] hover:text-[#0f1419]'
                            }`}
                          >
                            <span
                              className="w-4 h-4 rounded-full border border-black/15 shrink-0"
                              style={{ backgroundColor: color.hex }}
                            />
                            <span className="whitespace-nowrap">{color.name}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* 3. Rental Duration & Pickup Date */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <span className="block text-xs font-semibold text-[#0f1419] mb-2">
                        3. Necha kunga bron qilasiz?
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setDays((d) => Math.max(1, d - 1))}
                          aria-label="Kunni kamaytirish"
                          className="w-10 h-10 rounded-lg border border-[#e2e6ec] flex items-center justify-center hover:bg-[#eff1f5]"
                        >
                          <Minus className="w-4 h-4" />
                        </button>
                        <div className="flex-1 h-10 rounded-lg border border-[#e2e6ec] flex items-center justify-center tabular-price text-sm font-bold text-[#0f1419]">
                          {days} kun
                        </div>
                        <button
                          type="button"
                          onClick={() => setDays((d) => Math.min(60, d + 1))}
                          aria-label="Kunni oshirish"
                          className="w-10 h-10 rounded-lg border border-[#e2e6ec] flex items-center justify-center hover:bg-[#eff1f5]"
                        >
                          <Plus className="w-4 h-4" />
                        </button>
                      </div>
                      <div className="flex items-center gap-1.5 mt-2">
                        {DAY_PRESETS.map((preset) => (
                          <button
                            key={preset}
                            type="button"
                            onClick={() => setDays(preset)}
                            className={`px-2.5 py-1 rounded text-xs font-medium transition-colors ${
                              days === preset
                                ? 'bg-[#0f1419] text-white'
                                : 'bg-[#eff1f5] text-[#525b66] hover:text-[#0f1419]'
                            }`}
                          >
                            {preset} kun
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="pickup-date"
                        className="block text-xs font-semibold text-[#0f1419] mb-2"
                      >
                        Olib ketish sanasi
                      </label>
                      <input
                        id="pickup-date"
                        type="date"
                        min={getTodayIso()}
                        value={pickupDate}
                        onChange={(e) => setPickupDate(e.target.value)}
                        className="input-field h-10"
                      />
                      <p className="text-xs text-[#525b66] mt-2">
                        Qaytarish sanasi:{' '}
                        <span className="tabular-price font-semibold text-[#0f1419]">
                          {formatShortDate(returnDate)}
                        </span>
                      </p>
                    </div>
                  </div>

                  {/* 4. Optional Extras */}
                  <div>
                    <span className="block text-xs font-semibold text-[#0f1419] mb-2">
                      4. Qo‘shimcha xizmatlar (ixtiyoriy)
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {EXTRA_SERVICES.map((service) => {
                        const checked = selectedExtras.includes(service.id);
                        return (
                          <button
                            key={service.id}
                            type="button"
                            onClick={() => toggleExtra(service.id)}
                            className={`text-left p-3 rounded-lg border transition-colors flex items-start justify-between gap-2 ${
                              checked
                                ? 'border-[#0f1419] bg-[#f7f8fa]'
                                : 'border-[#e2e6ec] bg-white hover:border-[#cfd6e0]'
                            }`}
                          >
                            <div>
                              <div className="text-xs font-semibold text-[#0f1419]">
                                {service.name}
                              </div>
                              <div className="tabular-price text-[11px] text-[#525b66] mt-0.5">
                                +{formatPrice(service.pricePerDay)} / kun
                              </div>
                            </div>
                            <span
                              className={`w-4 h-4 rounded border mt-0.5 flex items-center justify-center shrink-0 ${
                                checked
                                  ? 'bg-[#0f1419] border-[#0f1419] text-white'
                                  : 'border-[#cbd2dc]'
                              }`}
                            >
                              {checked && <Check className="w-3 h-3" />}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Summary & Primary Actions */}
                  <div className="pt-4 border-t border-[#e2e6ec]">
                    <div className="flex items-baseline justify-between gap-4 mb-4">
                      <div>
                        <p className="text-xs text-[#525b66]">
                          Kunlik tarif: {formatPrice(dailyTotal)} × {days} kun
                        </p>
                        <p className="text-xs text-[#7c8591]">Depozitsiz shaffof hisob-kitob</p>
                      </div>
                      <div className="text-right">
                        <span className="block text-xs text-[#525b66]">Jami summa</span>
                        <span className="tabular-price text-xl font-bold text-[#0f1419]">
                          {formatPrice(grandTotal)}
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <button
                        type="button"
                        onClick={handleAddToCart}
                        className="btn-outline py-3 px-4 rounded-lg text-sm inline-flex items-center justify-center gap-2 whitespace-nowrap"
                      >
                        <ShoppingBag className="w-4 h-4" />
                        Savatga qo‘shish
                      </button>
                      <button
                        type="button"
                        onClick={() => setCheckoutMode(true)}
                        className="btn-primary py-3 px-4 rounded-lg text-sm whitespace-nowrap"
                      >
                        Hozir buyurtma berish
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
