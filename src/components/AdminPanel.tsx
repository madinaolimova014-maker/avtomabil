import { useMemo, useState } from 'react';
import {
  Car as CarIcon,
  ClipboardList,
  Pencil,
  Plus,
  Search,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import {
  Car,
  CarCategory,
  CarColor,
  Order,
  OrderStatus,
  User,
  UserRole,
} from '../types/rental';
import { COLOR_PALETTE, STUDIO_IMAGE_PRESETS } from '../data/initialData';
import { formatPrice, formatShortDate } from '../utils/storage';
import { CarImage } from './CarImage';

interface AdminPanelProps {
  cars: Car[];
  orders: Order[];
  users: User[];
  currentUser: User;
  onCreateCar: (car: Omit<Car, 'id'>) => void;
  onUpdateCar: (car: Car) => void;
  onDeleteCar: (carId: string) => void;
  onUpdateOrderStatus: (orderId: string, status: OrderStatus) => void;
  onDeleteOrder: (orderId: string) => void;
  onUpdateUserRole: (userId: string, role: UserRole) => void;
  onDeleteUser: (userId: string) => void;
  onBackToStorefront: () => void;
}

type AdminSection = 'cars' | 'orders' | 'users';

const CATEGORIES: CarCategory[] = [
  'Biznes',
  'Sport',
  'Krossover',
  'Yo‘ltanlamas',
  'Elektromobil',
];

const ORDER_STATUSES: OrderStatus[] = [
  'Kutilmoqda',
  'Tasdiqlangan',
  'Topshirilgan',
  'Bekor qilingan',
];

interface CarFormState {
  brand: string;
  model: string;
  year: number;
  category: CarCategory;
  pricePerDay: number;
  transmission: 'Avtomat' | 'Mexanika' | 'Robot';
  fuel: 'Benzin' | 'Elektr' | 'Gibrid' | 'Dizel';
  seats: number;
  power: string;
  image: string;
  description: string;
  available: boolean;
  colorIds: string[];
  trim1Name: string;
  trim2Name: string;
  trim2Extra: number;
}

const EMPTY_FORM: CarFormState = {
  brand: '',
  model: '',
  year: 2025,
  category: 'Biznes',
  pricePerDay: 950000,
  transmission: 'Avtomat',
  fuel: 'Benzin',
  seats: 5,
  power: '280 ot kuchi',
  image: STUDIO_IMAGE_PRESETS[0].url,
  description: '',
  available: true,
  colorIds: ['obsidian', 'pearl', 'silver'],
  trim1Name: 'Standart',
  trim2Name: 'Premium',
  trim2Extra: 180000,
};

export function AdminPanel({
  cars,
  orders,
  users,
  currentUser,
  onCreateCar,
  onUpdateCar,
  onDeleteCar,
  onUpdateOrderStatus,
  onDeleteOrder,
  onUpdateUserRole,
  onDeleteUser,
  onBackToStorefront,
}: AdminPanelProps) {
  const [section, setSection] = useState<AdminSection>('cars');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<OrderStatus | 'Barchasi'>('Barchasi');

  // Car CRUD Modal state
  const [carModalOpen, setCarModalOpen] = useState(false);
  const [editingCarId, setEditingCarId] = useState<string | null>(null);
  const [form, setForm] = useState<CarFormState>(EMPTY_FORM);
  const [formError, setFormError] = useState('');

  // Inline delete confirmation IDs (zero window.confirm)
  const [confirmDeleteCarId, setConfirmDeleteCarId] = useState<string | null>(null);
  const [confirmDeleteOrderId, setConfirmDeleteOrderId] = useState<string | null>(null);
  const [confirmDeleteUserId, setConfirmDeleteUserId] = useState<string | null>(null);

  const totalRevenue = useMemo(
    () =>
      orders
        .filter((o) => o.status !== 'Bekor qilingan')
        .reduce((sum, o) => sum + o.totalAmount, 0),
    [orders]
  );

  const filteredCars = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return cars;
    return cars.filter(
      (c) =>
        c.brand.toLowerCase().includes(q) ||
        c.model.toLowerCase().includes(q) ||
        c.category.toLowerCase().includes(q)
    );
  }, [cars, searchTerm]);

  const filteredOrders = useMemo(() => {
    return orders.filter((o) => {
      if (statusFilter !== 'Barchasi' && o.status !== statusFilter) return false;
      const q = searchTerm.trim().toLowerCase();
      if (!q) return true;
      return (
        o.orderNumber.toLowerCase().includes(q) ||
        o.customerName.toLowerCase().includes(q) ||
        o.customerPhone.toLowerCase().includes(q)
      );
    });
  }, [orders, statusFilter, searchTerm]);

  const openCreateModal = () => {
    setEditingCarId(null);
    setForm(EMPTY_FORM);
    setFormError('');
    setCarModalOpen(true);
  };

  const openEditModal = (car: Car) => {
    setEditingCarId(car.id);
    setForm({
      brand: car.brand,
      model: car.model,
      year: car.year,
      category: car.category,
      pricePerDay: car.pricePerDay,
      transmission: car.transmission,
      fuel: car.fuel,
      seats: car.seats,
      power: car.power,
      image: car.image,
      description: car.description,
      available: car.available,
      colorIds: car.colors.map((c) => c.id),
      trim1Name: car.trims[0]?.name ?? 'Standart',
      trim2Name: car.trims[1]?.name ?? 'Premium',
      trim2Extra: car.trims[1]?.dailyExtra ?? 180000,
    });
    setFormError('');
    setCarModalOpen(true);
  };

  const toggleFormColor = (id: string) => {
    setForm((prev) => {
      const exists = prev.colorIds.includes(id);
      if (exists && prev.colorIds.length === 1) return prev;
      return {
        ...prev,
        colorIds: exists ? prev.colorIds.filter((c) => c !== id) : [...prev.colorIds, id],
      };
    });
  };

  const handleSaveCar = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.brand.trim() || !form.model.trim() || form.pricePerDay <= 0) {
      setFormError('Marka, model va kunlik narxni to‘g‘ri kiriting.');
      return;
    }

    const selectedColors: CarColor[] = COLOR_PALETTE.filter((c) => form.colorIds.includes(c.id));
    const trims = [
      {
        id: 'std',
        name: form.trim1Name.trim() || 'Standart',
        dailyExtra: 0,
        summary: 'Asosiy komplektatsiya va xavfsizlik paketi',
      },
      ...(form.trim2Name.trim()
        ? [
            {
              id: 'prem',
              name: form.trim2Name.trim(),
              dailyExtra: Math.max(0, Number(form.trim2Extra) || 0),
              summary: 'Kengaytirilgan qulaylik va premium salon',
            },
          ]
        : []),
    ];

    const payload: Omit<Car, 'id'> = {
      brand: form.brand.trim(),
      model: form.model.trim(),
      year: Number(form.year) || 2025,
      category: form.category,
      pricePerDay: Number(form.pricePerDay),
      transmission: form.transmission,
      fuel: form.fuel,
      seats: Number(form.seats) || 5,
      power: form.power.trim() || '250 ot kuchi',
      image: form.image.trim() || STUDIO_IMAGE_PRESETS[0].url,
      description:
        form.description.trim() ||
        'Zamonaviy qulaylik va ishonchli boshqaruvga ega avtomobil.',
      available: form.available,
      colors: selectedColors.length > 0 ? selectedColors : [COLOR_PALETTE[0]],
      trims,
    };

    if (editingCarId) {
      onUpdateCar({ id: editingCarId, ...payload });
    } else {
      onCreateCar(payload);
    }

    setCarModalOpen(false);
  };

  return (
    <div className="max-w-[1360px] mx-auto px-5 sm:px-8 py-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Workspace Sidebar (240px–280px equivalent) */}
        <aside className="lg:col-span-3 bg-white border border-[#e2e6ec] rounded-xl p-5">
          <div className="pb-4 mb-4 border-b border-[#eff1f5]">
            <p className="text-xs text-[#525b66]">Boshqaruv paneli</p>
            <h1 className="font-display text-lg font-bold text-[#0f1419] mt-0.5">
              AvtoLuks Admin
            </h1>
            <p className="text-xs text-[#7c8591] mt-1 truncate">{currentUser.fullName}</p>
          </div>

          <nav className="space-y-1.5">
            <button
              type="button"
              onClick={() => {
                setSection('cars');
                setSearchTerm('');
              }}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                section === 'cars'
                  ? 'bg-[#0f1419] text-white'
                  : 'text-[#525b66] hover:bg-[#eff1f5] hover:text-[#0f1419]'
              }`}
            >
              <span className="inline-flex items-center gap-2.5">
                <CarIcon className="w-4 h-4" />
                Avtomobillar
              </span>
              <span className="tabular-price text-xs opacity-80">{cars.length}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setSection('orders');
                setSearchTerm('');
              }}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                section === 'orders'
                  ? 'bg-[#0f1419] text-white'
                  : 'text-[#525b66] hover:bg-[#eff1f5] hover:text-[#0f1419]'
              }`}
            >
              <span className="inline-flex items-center gap-2.5">
                <ClipboardList className="w-4 h-4" />
                Buyurtmalar
              </span>
              <span className="tabular-price text-xs opacity-80">{orders.length}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setSection('users');
                setSearchTerm('');
              }}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                section === 'users'
                  ? 'bg-[#0f1419] text-white'
                  : 'text-[#525b66] hover:bg-[#eff1f5] hover:text-[#0f1419]'
              }`}
            >
              <span className="inline-flex items-center gap-2.5">
                <Users className="w-4 h-4" />
                Foydalanuvchilar
              </span>
              <span className="tabular-price text-xs opacity-80">{users.length}</span>
            </button>
          </nav>

          <div className="mt-6 pt-5 border-t border-[#eff1f5]">
            <button
              type="button"
              onClick={onBackToStorefront}
              className="btn-outline w-full py-2 px-3 rounded-lg text-xs"
            >
              Sayt ko‘rinishiga qaytish
            </button>
          </div>
        </aside>

        {/* Main Content Viewport */}
        <div className="lg:col-span-9 space-y-6">
          {/* Compact KPI Strip (Single-Elevation, Tabular Figures) */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white border border-[#e2e6ec] rounded-xl p-4">
              <span className="text-xs text-[#525b66] block mb-1">Jami avtomobillar</span>
              <span className="tabular-price text-xl font-bold text-[#0f1419]">{cars.length}</span>
            </div>
            <div className="bg-white border border-[#e2e6ec] rounded-xl p-4">
              <span className="text-xs text-[#525b66] block mb-1">Bo‘sh mashinalar</span>
              <span className="tabular-price text-xl font-bold text-[#15803d]">
                {cars.filter((c) => c.available).length}
              </span>
            </div>
            <div className="bg-white border border-[#e2e6ec] rounded-xl p-4">
              <span className="text-xs text-[#525b66] block mb-1">Jami buyurtmalar</span>
              <span className="tabular-price text-xl font-bold text-[#0f1419]">
                {orders.length}
              </span>
            </div>
            <div className="bg-white border border-[#e2e6ec] rounded-xl p-4">
              <span className="text-xs text-[#525b66] block mb-1">Umumiy tushum</span>
              <span className="tabular-price text-base sm:text-lg font-bold text-[#0f1419] block truncate">
                {formatPrice(totalRevenue)}
              </span>
            </div>
          </div>

          {/* SECTION 1: CARS CRUD */}
          {section === 'cars' && (
            <div className="bg-white border border-[#e2e6ec] rounded-xl overflow-hidden">
              <div className="p-5 border-b border-[#e2e6ec] flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="font-display text-lg font-bold text-[#0f1419]">
                    Avtomobillar boshqaruvi (CRUD)
                  </h2>
                  <p className="text-xs text-[#525b66]">
                    Yangi mashina qo‘shing, mavjudlarini tahrirlang yoki o‘chiring.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <div className="relative">
                    <Search className="w-4 h-4 text-[#7c8591] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="text"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      placeholder="Qidirish..."
                      className="input-field pl-9 w-48 sm:w-56 py-2"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={openCreateModal}
                    className="btn-primary px-4 py-2 rounded-lg text-sm inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
                  >
                    <Plus className="w-4 h-4" />
                    Yangi avtomobil
                  </button>
                </div>
              </div>

              {filteredCars.length === 0 ? (
                <div className="p-10 text-center">
                  <p className="text-sm text-[#525b66] mb-4">Avtomobillar topilmadi.</p>
                  <button
                    type="button"
                    onClick={openCreateModal}
                    className="btn-dark px-4 py-2 rounded-lg text-sm"
                  >
                    Birinchi avtomobilni qo‘shish
                  </button>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-sm">
                    <thead>
                      <tr className="border-b border-[#e2e6ec] bg-[#f7f8fa] text-xs font-semibold text-[#525b66]">
                        <th className="py-3 px-4">Avtomobil</th>
                        <th className="py-3 px-4">Toifa</th>
                        <th className="py-3 px-4 text-right">Kunlik narx</th>
                        <th className="py-3 px-4">Holati</th>
                        <th className="py-3 px-4 text-right">Amallar</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#eff1f5]">
                      {filteredCars.map((car) => (
                        <tr key={car.id} className="hover:bg-[#f7f8fa]/70 transition-colors">
                          <td className="py-3 px-4">
                            <div className="flex items-center gap-3">
                              <div className="w-14 h-10 rounded-md overflow-hidden bg-[#eff1f5] shrink-0">
                                <CarImage
                                  src={car.image}
                                  alt={`${car.brand} ${car.model}`}
                                  title={car.model}
                                />
                              </div>
                              <div className="min-w-0">
                                <div className="font-semibold text-[#0f1419] truncate">
                                  {car.brand} {car.model}
                                </div>
                                <div className="text-xs text-[#525b66]">
                                  {car.year} · {car.transmission} · {car.fuel}
                                </div>
                              </div>
                            </div>
                          </td>
                          <td className="py-3 px-4 text-xs text-[#525b66]">{car.category}</td>
                          <td className="py-3 px-4 text-right tabular-price font-semibold text-[#0f1419] whitespace-nowrap">
                            {formatPrice(car.pricePerDay)}
                          </td>
                          <td className="py-3 px-4">
                            <button
                              type="button"
                              onClick={() => onUpdateCar({ ...car, available: !car.available })}
                              className={`text-xs font-semibold hover:underline whitespace-nowrap ${
                                car.available ? 'text-[#15803d]' : 'text-[#b45309]'
                              }`}
                            >
                              {car.available ? 'Mavjud' : 'Band'}
                            </button>
                          </td>
                          <td className="py-3 px-4 text-right whitespace-nowrap">
                            {confirmDeleteCarId === car.id ? (
                              <div className="inline-flex items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() => {
                                    onDeleteCar(car.id);
                                    setConfirmDeleteCarId(null);
                                  }}
                                  className="px-2.5 py-1 rounded bg-[#c81e1e] text-white text-xs font-semibold"
                                >
                                  O‘chirish
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteCarId(null)}
                                  className="px-2.5 py-1 rounded border border-[#e2e6ec] text-xs font-medium text-[#525b66]"
                                >
                                  Bekor
                                </button>
                              </div>
                            ) : (
                              <div className="inline-flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => openEditModal(car)}
                                  aria-label={`${car.brand} ${car.model} tahrirlash`}
                                  className="p-2 rounded-lg border border-[#e2e6ec] text-[#0f1419] hover:bg-[#eff1f5]"
                                >
                                  <Pencil className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteCarId(car.id)}
                                  aria-label={`${car.brand} ${car.model} o‘chirish`}
                                  className="p-2 rounded-lg border border-[#e2e6ec] text-[#c81e1e] hover:bg-[#fdf2f2]"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* SECTION 2: ORDERS MANAGEMENT */}
          {section === 'orders' && (
            <div className="bg-white border border-[#e2e6ec] rounded-xl overflow-hidden">
              <div className="p-5 border-b border-[#e2e6ec] flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="font-display text-lg font-bold text-[#0f1419]">
                    Buyurtmalar boshqaruvi
                  </h2>
                  <p className="text-xs text-[#525b66]">
                    Mijozlar bronlarini tasdiqlang, holatini yangilang yoki o‘chiring.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value as OrderStatus | 'Barchasi')}
                    className="input-field w-40 py-2"
                  >
                    <option value="Barchasi">Barcha holatlar</option>
                    {ORDER_STATUSES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>

                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Buyurtma # yoki mijoz..."
                    className="input-field w-48 py-2"
                  />
                </div>
              </div>

              {filteredOrders.length === 0 ? (
                <div className="p-10 text-center text-sm text-[#525b66]">
                  Tanlangan filtr bo‘yicha buyurtmalar yo‘q.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-sm">
                    <thead>
                      <tr className="border-b border-[#e2e6ec] bg-[#f7f8fa] text-xs font-semibold text-[#525b66]">
                        <th className="py-3 px-4">Raqam / Sana</th>
                        <th className="py-3 px-4">Mijoz</th>
                        <th className="py-3 px-4">Avtomobil</th>
                        <th className="py-3 px-4 text-right">Summa</th>
                        <th className="py-3 px-4">Holat</th>
                        <th className="py-3 px-4 text-right">O‘chirish</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#eff1f5]">
                      {filteredOrders.map((order) => (
                        <tr key={order.id} className="hover:bg-[#f7f8fa]/70">
                          <td className="py-3 px-4 whitespace-nowrap">
                            <div className="tabular-price font-bold text-[#0f1419]">
                              #{order.orderNumber}
                            </div>
                            <div className="tabular-price text-xs text-[#7c8591]">
                              {formatShortDate(order.createdAt)}
                            </div>
                          </td>
                          <td className="py-3 px-4">
                            <div className="font-semibold text-[#0f1419]">{order.customerName}</div>
                            <div className="tabular-price text-xs text-[#525b66]">
                              {order.customerPhone}
                            </div>
                          </td>
                          <td className="py-3 px-4">
                            {order.items.map((it, i) => (
                              <div key={i} className="text-xs text-[#0f1419]">
                                <span className="font-semibold">
                                  {it.brand} {it.model}
                                </span>{' '}
                                <span className="text-[#525b66]">
                                  ({it.days} kun · {it.colorName})
                                </span>
                              </div>
                            ))}
                          </td>
                          <td className="py-3 px-4 text-right tabular-price font-semibold text-[#0f1419] whitespace-nowrap">
                            {formatPrice(order.totalAmount)}
                          </td>
                          <td className="py-3 px-4">
                            <select
                              value={order.status}
                              onChange={(e) =>
                                onUpdateOrderStatus(order.id, e.target.value as OrderStatus)
                              }
                              className="input-field py-1.5 text-xs w-36"
                            >
                              {ORDER_STATUSES.map((st) => (
                                <option key={st} value={st}>
                                  {st}
                                </option>
                              ))}
                            </select>
                          </td>
                          <td className="py-3 px-4 text-right whitespace-nowrap">
                            {confirmDeleteOrderId === order.id ? (
                              <div className="inline-flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => {
                                    onDeleteOrder(order.id);
                                    setConfirmDeleteOrderId(null);
                                  }}
                                  className="px-2 py-1 rounded bg-[#c81e1e] text-white text-xs font-semibold"
                                >
                                  Ha
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteOrderId(null)}
                                  className="px-2 py-1 rounded border border-[#e2e6ec] text-xs"
                                >
                                  Yo‘q
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteOrderId(order.id)}
                                aria-label="Buyurtmani o‘chirish"
                                className="p-2 rounded-lg border border-[#e2e6ec] text-[#c81e1e] hover:bg-[#fdf2f2]"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* SECTION 3: USERS MANAGEMENT */}
          {section === 'users' && (
            <div className="bg-white border border-[#e2e6ec] rounded-xl overflow-hidden">
              <div className="p-5 border-b border-[#e2e6ec]">
                <h2 className="font-display text-lg font-bold text-[#0f1419]">
                  Ro‘yxatdan o‘tgan foydalanuvchilar
                </h2>
                <p className="text-xs text-[#525b66]">
                  Foydalanuvchilar rolini o‘zgartirish va hisoblarni boshqarish.
                </p>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="border-b border-[#e2e6ec] bg-[#f7f8fa] text-xs font-semibold text-[#525b66]">
                      <th className="py-3 px-4">F.I.Sh.</th>
                      <th className="py-3 px-4">Email / Telefon</th>
                      <th className="py-3 px-4">Sana</th>
                      <th className="py-3 px-4">Rol</th>
                      <th className="py-3 px-4 text-right">Amal</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#eff1f5]">
                    {users.map((u) => {
                      const isSelf = u.id === currentUser.id;
                      return (
                        <tr key={u.id} className="hover:bg-[#f7f8fa]/70">
                          <td className="py-3 px-4 font-semibold text-[#0f1419]">
                            {u.fullName} {isSelf ? '(Siz)' : ''}
                          </td>
                          <td className="py-3 px-4 text-xs text-[#525b66]">
                            <div>{u.email}</div>
                            <div className="tabular-price text-[#7c8591]">{u.phone}</div>
                          </td>
                          <td className="py-3 px-4 tabular-price text-xs text-[#525b66]">
                            {formatShortDate(u.createdAt)}
                          </td>
                          <td className="py-3 px-4">
                            <select
                              disabled={isSelf}
                              value={u.role}
                              onChange={(e) => onUpdateUserRole(u.id, e.target.value as UserRole)}
                              className="input-field py-1.5 text-xs w-36 disabled:opacity-60"
                            >
                              <option value="user">Oddiy mijoz</option>
                              <option value="admin">Administrator</option>
                            </select>
                          </td>
                          <td className="py-3 px-4 text-right">
                            {isSelf ? (
                              <span className="text-xs text-[#7c8591]">Faol</span>
                            ) : confirmDeleteUserId === u.id ? (
                              <div className="inline-flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => {
                                    onDeleteUser(u.id);
                                    setConfirmDeleteUserId(null);
                                  }}
                                  className="px-2 py-1 rounded bg-[#c81e1e] text-white text-xs font-semibold"
                                >
                                  Ha
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteUserId(null)}
                                  className="px-2 py-1 rounded border border-[#e2e6ec] text-xs"
                                >
                                  Yo‘q
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteUserId(u.id)}
                                aria-label="Foydalanuvchini o‘chirish"
                                className="p-2 rounded-lg border border-[#e2e6ec] text-[#c81e1e] hover:bg-[#fdf2f2]"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* CREATE / EDIT CAR MODAL */}
      {carModalOpen && (
        <div
          className="fixed inset-0 z-50 drawer-backdrop flex items-center justify-center p-4 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-label={editingCarId ? 'Avtomobilni tahrirlash' : 'Yangi avtomobil qo‘shish'}
        >
          <div className="bg-white border border-[#e2e6ec] rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="sticky top-0 bg-white px-6 py-4 border-b border-[#e2e6ec] flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-[#0f1419]">
                {editingCarId ? 'Avtomobilni tahrirlash' : 'Yangi avtomobil qo‘shish'}
              </h2>
              <button
                type="button"
                onClick={() => setCarModalOpen(false)}
                aria-label="Yopish"
                className="w-9 h-9 rounded-lg border border-[#e2e6ec] flex items-center justify-center hover:bg-[#eff1f5]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveCar} className="p-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#0f1419] mb-1.5">
                    Marka (Brend)
                  </label>
                  <input
                    type="text"
                    value={form.brand}
                    onChange={(e) => setForm({ ...form, brand: e.target.value })}
                    placeholder="Masalan: BMW"
                    className="input-field"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#0f1419] mb-1.5">Model</label>
                  <input
                    type="text"
                    value={form.model}
                    onChange={(e) => setForm({ ...form, model: e.target.value })}
                    placeholder="Masalan: M5 Competition"
                    className="input-field"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#0f1419] mb-1.5">Toifa</label>
                  <select
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value as CarCategory })}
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
                  <label className="block text-xs font-semibold text-[#0f1419] mb-1.5">Yil</label>
                  <input
                    type="number"
                    min={2015}
                    max={2027}
                    value={form.year}
                    onChange={(e) => setForm({ ...form, year: Number(e.target.value) })}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#0f1419] mb-1.5">
                    Uzatma
                  </label>
                  <select
                    value={form.transmission}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        transmission: e.target.value as 'Avtomat' | 'Mexanika' | 'Robot',
                      })
                    }
                    className="input-field"
                  >
                    <option value="Avtomat">Avtomat</option>
                    <option value="Robot">Robot</option>
                    <option value="Mexanika">Mexanika</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#0f1419] mb-1.5">
                    Yoqilg‘i
                  </label>
                  <select
                    value={form.fuel}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        fuel: e.target.value as 'Benzin' | 'Elektr' | 'Gibrid' | 'Dizel',
                      })
                    }
                    className="input-field"
                  >
                    <option value="Benzin">Benzin</option>
                    <option value="Elektr">Elektr</option>
                    <option value="Gibrid">Gibrid</option>
                    <option value="Dizel">Dizel</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#0f1419] mb-1.5">
                    Kunlik narx (so‘m)
                  </label>
                  <input
                    type="number"
                    min={100000}
                    step={10000}
                    value={form.pricePerDay}
                    onChange={(e) => setForm({ ...form, pricePerDay: Number(e.target.value) })}
                    className="input-field tabular-price"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#0f1419] mb-1.5">
                    Quvvat
                  </label>
                  <input
                    type="text"
                    value={form.power}
                    onChange={(e) => setForm({ ...form, power: e.target.value })}
                    placeholder="340 ot kuchi"
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#0f1419] mb-1.5">
                    O‘rindiqlar
                  </label>
                  <input
                    type="number"
                    min={2}
                    max={9}
                    value={form.seats}
                    onChange={(e) => setForm({ ...form, seats: Number(e.target.value) })}
                    className="input-field"
                  />
                </div>
              </div>

              {/* Studio image preset selector + custom URL */}
              <div>
                <label className="block text-xs font-semibold text-[#0f1419] mb-1.5">
                  Avtomobil rasmi (tayyor studiya rasmi yoki URL)
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-2">
                  <select
                    value={
                      STUDIO_IMAGE_PRESETS.some((p) => p.url === form.image) ? form.image : ''
                    }
                    onChange={(e) => {
                      if (e.target.value) setForm({ ...form, image: e.target.value });
                    }}
                    className="input-field"
                  >
                    <option value="">Tayyor studiya rasmini tanlang...</option>
                    {STUDIO_IMAGE_PRESETS.map((preset) => (
                      <option key={preset.url} value={preset.url}>
                        {preset.label}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    value={form.image}
                    onChange={(e) => setForm({ ...form, image: e.target.value })}
                    placeholder="Yoki rasm havolasini kiriting..."
                    className="input-field"
                  />
                </div>
              </div>

              {/* Colors */}
              <div>
                <span className="block text-xs font-semibold text-[#0f1419] mb-1.5">
                  Mavjud kuzov ranglari
                </span>
                <div className="flex flex-wrap gap-2">
                  {COLOR_PALETTE.map((c) => {
                    const active = form.colorIds.includes(c.id);
                    return (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => toggleFormColor(c.id)}
                        className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border text-xs font-medium ${
                          active
                            ? 'border-[#0f1419] bg-[#f7f8fa] text-[#0f1419]'
                            : 'border-[#e2e6ec] bg-white text-[#7c8591]'
                        }`}
                      >
                        <span
                          className="w-3.5 h-3.5 rounded-full border border-black/15"
                          style={{ backgroundColor: c.hex }}
                        />
                        {c.name}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Trims */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#0f1419] mb-1.5">
                    Asosiy komplektatsiya
                  </label>
                  <input
                    type="text"
                    value={form.trim1Name}
                    onChange={(e) => setForm({ ...form, trim1Name: e.target.value })}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#0f1419] mb-1.5">
                    Yuqori komplektatsiya
                  </label>
                  <input
                    type="text"
                    value={form.trim2Name}
                    onChange={(e) => setForm({ ...form, trim2Name: e.target.value })}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#0f1419] mb-1.5">
                    Qo‘shimcha narx / kun
                  </label>
                  <input
                    type="number"
                    min={0}
                    step={10000}
                    value={form.trim2Extra}
                    onChange={(e) => setForm({ ...form, trim2Extra: Number(e.target.value) })}
                    className="input-field tabular-price"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#0f1419] mb-1.5">
                  Qisqacha tavsif
                </label>
                <textarea
                  rows={2}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="Avtomobil afzalliklari haqida qisqacha yozing..."
                  className="input-field"
                />
              </div>

              <div className="flex items-center gap-2">
                <input
                  id="car-available"
                  type="checkbox"
                  checked={form.available}
                  onChange={(e) => setForm({ ...form, available: e.target.checked })}
                  className="w-4 h-4 accent-[#0f1419]"
                />
                <label htmlFor="car-available" className="text-xs font-semibold text-[#0f1419]">
                  Ijaraga berish uchun mavjud (faol)
                </label>
              </div>

              {formError && <p className="text-xs font-medium text-[#c81e1e]">{formError}</p>}

              <div className="pt-3 border-t border-[#e2e6ec] flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setCarModalOpen(false)}
                  className="btn-outline px-4 py-2 rounded-lg text-sm"
                >
                  Bekor qilish
                </button>
                <button type="submit" className="btn-primary px-5 py-2 rounded-lg text-sm">
                  {editingCarId ? 'O‘zgarishlarni saqlash' : 'Avtomobilni qo‘shish'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
