import { ClipboardList } from 'lucide-react';
import { Order, OrderStatus, User } from '../types/rental';
import { formatPrice, formatShortDate } from '../utils/storage';
import { CarImage } from './CarImage';

interface OrdersViewProps {
  orders: Order[];
  currentUser: User | null;
  onGoToStorefront: () => void;
  onOpenAuth: () => void;
}

const STATUS_STYLE: Record<OrderStatus, string> = {
  Kutilmoqda: 'text-[#b45309]',
  Tasdiqlangan: 'text-[#15803d]',
  Topshirilgan: 'text-[#0f1419]',
  'Bekor qilingan': 'text-[#c81e1e]',
};

export function OrdersView({
  orders,
  currentUser,
  onGoToStorefront,
  onOpenAuth,
}: OrdersViewProps) {
  // Show user's orders if logged in as normal user, all orders if admin, or guest-placed orders
  const visibleOrders = currentUser
    ? currentUser.role === 'admin'
      ? orders
      : orders.filter(
          (o) =>
            o.userId === currentUser.id ||
            o.customerPhone.replace(/\s+/g, '') === currentUser.phone.replace(/\s+/g, '')
        )
    : orders.filter((o) => o.userId === 'guest');

  return (
    <section className="max-w-[1280px] mx-auto px-5 sm:px-8 py-10">
      <div className="flex flex-wrap items-end justify-between gap-4 pb-6 mb-8 border-b border-[#e2e6ec]">
        <div>
          <p className="text-xs font-semibold text-[#525b66] mb-1">
            Ijara tarixi va joriy bronlar
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#0f1419]">
            {currentUser?.role === 'admin' ? 'Barcha buyurtmalar' : 'Mening buyurtmalarim'}
          </h1>
        </div>

        <div className="flex items-center gap-3">
          {!currentUser && (
            <button
              type="button"
              onClick={onOpenAuth}
              className="btn-outline px-4 py-2 rounded-lg text-sm"
            >
              Hisobga kirish
            </button>
          )}
          <button
            type="button"
            onClick={onGoToStorefront}
            className="btn-dark px-4 py-2 rounded-lg text-sm"
          >
            Avtoparkka qaytish
          </button>
        </div>
      </div>

      {visibleOrders.length === 0 ? (
        <div className="bg-white border border-[#e2e6ec] rounded-xl p-12 text-center">
          <ClipboardList className="w-10 h-10 text-[#7c8591] mx-auto mb-3" strokeWidth={1.5} />
          <h2 className="font-display text-lg font-bold text-[#0f1419] mb-1">
            Hozircha buyurtmalar topilmadi
          </h2>
          <p className="text-sm text-[#525b66] max-w-md mx-auto mb-6">
            Avtomobil tanlab bron qilganingizda yoki hisobingizga kirganingizda barcha
            buyurtmalaringiz shu yerda ko‘rinadi.
          </p>
          <button
            type="button"
            onClick={onGoToStorefront}
            className="btn-primary px-5 py-2.5 rounded-lg text-sm"
          >
            Avtomobil tanlash
          </button>
        </div>
      ) : (
        <div className="space-y-5">
          {visibleOrders.map((order) => (
            <article
              key={order.id}
              className="bg-white border border-[#e2e6ec] rounded-xl overflow-hidden"
            >
              <div className="px-6 py-4 bg-[#f7f8fa] border-b border-[#e2e6ec] flex flex-wrap items-center justify-between gap-4 text-sm">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="tabular-price font-bold text-[#0f1419]">
                    #{order.orderNumber}
                  </span>
                  <span className="text-[#7c8591]" aria-hidden="true">
                    ·
                  </span>
                  <span className="tabular-price text-xs text-[#525b66]">
                    {formatShortDate(order.createdAt)}
                  </span>
                  <span className="text-[#7c8591]" aria-hidden="true">
                    ·
                  </span>
                  <span className={`text-xs font-bold ${STATUS_STYLE[order.status]}`}>
                    Holat: {order.status}
                  </span>
                </div>

                <div className="tabular-price text-base font-bold text-[#0f1419]">
                  {formatPrice(order.totalAmount)}
                </div>
              </div>

              <div className="p-6 divide-y divide-[#eff1f5]">
                {order.items.map((item, idx) => (
                  <div
                    key={`${order.id}-${item.carId}-${idx}`}
                    className="py-3 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-24 h-18 rounded-lg overflow-hidden bg-[#eff1f5] shrink-0">
                        <CarImage
                          src={item.image}
                          alt={`${item.brand} ${item.model}`}
                          title={item.model}
                        />
                      </div>
                      <div>
                        <h3 className="font-display text-base font-bold text-[#0f1419]">
                          {item.brand} {item.model}
                        </h3>
                        <p className="text-xs text-[#525b66] mt-0.5">
                          Komplektatsiya: {item.trimName} · Rang: {item.colorName}
                        </p>
                        <p className="tabular-price text-xs text-[#525b66] mt-0.5">
                          {formatShortDate(item.pickupDate)} — {formatShortDate(item.returnDate)} (
                          {item.days} kun)
                        </p>
                        {item.extras.length > 0 && (
                          <p className="text-xs text-[#7c8591] mt-0.5">
                            Qo‘shimcha: {item.extras.join(', ')}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="tabular-price text-sm font-semibold text-[#0f1419] sm:text-right">
                      {formatPrice(item.subtotal)}
                    </div>
                  </div>
                ))}
              </div>

              <div className="px-6 py-3 bg-[#f7f8fa]/60 border-t border-[#eff1f5] text-xs text-[#525b66] flex flex-wrap gap-x-6 gap-y-1">
                <span>Mijoz: {order.customerName}</span>
                <span className="tabular-price">Tel: {order.customerPhone}</span>
                <span>Manzil: {order.deliveryAddress}</span>
                <span>To‘lov: {order.paymentMethod}</span>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
