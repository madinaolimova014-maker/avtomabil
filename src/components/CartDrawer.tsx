import { useState } from 'react';
import { Check, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { CartItem, Order, User } from '../types/rental';
import { addDaysToDate, formatPrice, formatShortDate } from '../utils/storage';
import { CarImage } from './CarImage';

interface CartDrawerProps {
  isOpen: boolean;
  items: CartItem[];
  currentUser: User | null;
  onClose: () => void;
  onUpdateDays: (itemId: string, newDays: number) => void;
  onRemoveItem: (itemId: string) => void;
  onCheckoutCart: (payload: {
    customerName: string;
    customerPhone: string;
    deliveryAddress: string;
    paymentMethod: 'Naqd pul' | 'Plastik karta';
  }) => Order;
}

export function CartDrawer({
  isOpen,
  items,
  currentUser,
  onClose,
  onUpdateDays,
  onRemoveItem,
  onCheckoutCart,
}: CartDrawerProps) {
  const [step, setStep] = useState<'list' | 'checkout' | 'done'>('list');
  const [customerName, setCustomerName] = useState(currentUser?.fullName ?? '');
  const [customerPhone, setCustomerPhone] = useState(currentUser?.phone ?? '+998 ');
  const [deliveryAddress, setDeliveryAddress] = useState('Toshkent sh., markaziy ofisdan olib ketish');
  const [paymentMethod, setPaymentMethod] = useState<'Naqd pul' | 'Plastik karta'>('Plastik karta');
  const [error, setError] = useState('');
  const [placedOrder, setPlacedOrder] = useState<Order | null>(null);

  if (!isOpen) return null;

  const grandTotal = items.reduce((sum, item) => sum + item.totalPrice, 0);

  const handleClose = () => {
    setStep('list');
    setError('');
    setPlacedOrder(null);
    onClose();
  };

  const handleStartCheckout = () => {
    if (currentUser) {
      if (!customerName) setCustomerName(currentUser.fullName);
      if (customerPhone === '+998 ' || !customerPhone) setCustomerPhone(currentUser.phone);
    }
    setStep('checkout');
  };

  const handleSubmitOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || customerPhone.trim().length < 9 || !deliveryAddress.trim()) {
      setError('Iltimos, barcha aloqa ma’lumotlarini to‘liq kiriting.');
      return;
    }
    setError('');
    const order = onCheckoutCart({
      customerName: customerName.trim(),
      customerPhone: customerPhone.trim(),
      deliveryAddress: deliveryAddress.trim(),
      paymentMethod,
    });
    setPlacedOrder(order);
    setStep('done');
  };

  return (
    <div
      className="fixed inset-0 z-50 drawer-backdrop flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Ijara savati"
    >
      <div className="bg-white w-full max-w-lg h-full flex flex-col border-l border-[#e2e6ec] shadow-2xl">
        {/* Drawer Header */}
        <div className="px-6 py-4 border-b border-[#e2e6ec] flex items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-lg font-bold text-[#0f1419]">
              {step === 'checkout'
                ? 'Buyurtmani rasmiylashtirish'
                : step === 'done'
                ? 'Buyurtma tasdiqlandi'
                : `Savat (${items.length})`}
            </h2>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Savatni yopish"
            className="w-9 h-9 rounded-lg border border-[#e2e6ec] flex items-center justify-center text-[#0f1419] hover:bg-[#eff1f5]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Drawer Body */}
        <div className="flex-1 overflow-y-auto p-6">
          {step === 'done' && placedOrder ? (
            <div className="py-10 text-center">
              <div className="w-12 h-12 rounded-full bg-[#e8f7ee] text-[#16a34a] flex items-center justify-center mx-auto mb-4">
                <Check className="w-6 h-6" />
              </div>
              <p className="tabular-price text-xs font-semibold text-[#16a34a] mb-1">
                Buyurtma #{placedOrder.orderNumber}
              </p>
              <h3 className="font-display text-xl font-bold text-[#0f1419] mb-2">
                Buyurtmangiz qabul qilindi
              </h3>
              <p className="text-sm text-[#525b66] mb-6">
                Barcha tanlangan avtomobillar bron qilindi. Tez orada {placedOrder.customerPhone}{' '}
                raqamiga bog‘lanamiz.
              </p>
              <div className="bg-[#f7f8fa] border border-[#e2e6ec] rounded-xl p-4 text-left text-sm space-y-2 mb-6">
                <div className="flex justify-between">
                  <span className="text-[#525b66]">Avtomobillar soni</span>
                  <span className="tabular-price font-semibold">{placedOrder.items.length} ta</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#525b66]">To‘lov usuli</span>
                  <span className="font-medium">{placedOrder.paymentMethod}</span>
                </div>
                <div className="flex justify-between pt-2 border-t border-[#e2e6ec]">
                  <span className="font-semibold text-[#0f1419]">Jami summa</span>
                  <span className="tabular-price font-bold text-[#c81e1e]">
                    {formatPrice(placedOrder.totalAmount)}
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={handleClose}
                className="btn-dark px-6 py-2.5 rounded-lg text-sm"
              >
                Yopish
              </button>
            </div>
          ) : step === 'checkout' ? (
            <form id="cart-checkout-form" onSubmit={handleSubmitOrder} className="space-y-4">
              <button
                type="button"
                onClick={() => setStep('list')}
                className="text-xs font-semibold text-[#525b66] hover:text-[#0f1419]"
              >
                ← Savat ro‘yxatiga qaytish
              </button>

              <div>
                <label className="block text-xs font-semibold text-[#0f1419] mb-1.5">
                  Ism va familiya
                </label>
                <input
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Masalan: Azizbek Rahimov"
                  className="input-field"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#0f1419] mb-1.5">
                  Telefon raqam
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
                  Yetkazib berish yoki olish manzili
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
                  To‘lov usuli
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

              {error && <p className="text-xs font-medium text-[#c81e1e]">{error}</p>}
            </form>
          ) : items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-16">
              <ShoppingBag className="w-10 h-10 text-[#7c8591] mb-3" strokeWidth={1.5} />
              <p className="font-display text-base font-bold text-[#0f1419] mb-1">
                Savatingiz hozircha bo‘sh
              </p>
              <p className="text-sm text-[#525b66] max-w-xs mb-6">
                Avtoparkdan o‘zingizga yoqqan avtomobilni tanlang, rangi va muddatini belgilab
                savatga qo‘shing.
              </p>
              <button
                type="button"
                onClick={handleClose}
                className="btn-dark px-5 py-2.5 rounded-lg text-sm"
              >
                Avtomobillarni ko‘rish
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {items.map((item) => {
                const returnDate = addDaysToDate(item.pickupDate, item.days);
                return (
                  <div
                    key={item.id}
                    className="border border-[#e2e6ec] rounded-xl p-4 flex gap-4 bg-white"
                  >
                    <div className="w-24 h-20 rounded-lg overflow-hidden bg-[#eff1f5] shrink-0">
                      <CarImage
                        src={item.image}
                        alt={`${item.brand} ${item.model}`}
                        title={item.model}
                      />
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <h3 className="font-display text-sm font-bold text-[#0f1419] truncate">
                            {item.brand} {item.model}
                          </h3>
                          <p className="text-xs text-[#525b66] mt-0.5">
                            {item.trim.name} · {item.color.name}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => onRemoveItem(item.id)}
                          aria-label="Savatdan o‘chirish"
                          className="text-[#7c8591] hover:text-[#c81e1e] p-1"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      <p className="tabular-price text-[11px] text-[#7c8591] mt-1">
                        {formatShortDate(item.pickupDate)} — {formatShortDate(returnDate)}
                      </p>

                      <div className="flex items-center justify-between gap-2 mt-3 pt-3 border-t border-[#eff1f5]">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => onUpdateDays(item.id, Math.max(1, item.days - 1))}
                            aria-label="Kunni kamaytirish"
                            className="w-7 h-7 rounded border border-[#e2e6ec] flex items-center justify-center hover:bg-[#eff1f5]"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="tabular-price text-xs font-semibold px-2">
                            {item.days} kun
                          </span>
                          <button
                            type="button"
                            onClick={() => onUpdateDays(item.id, Math.min(60, item.days + 1))}
                            aria-label="Kunni oshirish"
                            className="w-7 h-7 rounded border border-[#e2e6ec] flex items-center justify-center hover:bg-[#eff1f5]"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <span className="tabular-price text-sm font-bold text-[#0f1419]">
                          {formatPrice(item.totalPrice)}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Drawer Footer */}
        {items.length > 0 && step !== 'done' && (
          <div className="p-6 border-t border-[#e2e6ec] bg-[#f7f8fa]">
            <div className="flex items-baseline justify-between mb-4">
              <span className="text-sm font-medium text-[#525b66]">Jami to‘lov</span>
              <span className="tabular-price text-xl font-bold text-[#0f1419]">
                {formatPrice(grandTotal)}
              </span>
            </div>

            {step === 'list' ? (
              <button
                type="button"
                onClick={handleStartCheckout}
                className="btn-primary w-full py-3 rounded-lg text-sm"
              >
                Buyurtmani rasmiylashtirish
              </button>
            ) : (
              <button
                type="submit"
                form="cart-checkout-form"
                className="btn-primary w-full py-3 rounded-lg text-sm"
              >
                Tasdiqlash va buyurtma berish
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
