import { useEffect, useMemo, useRef, useState } from 'react';
import { SlidersHorizontal } from 'lucide-react';
import {
  Car,
  CarCategory,
  CartItem,
  Order,
  OrderStatus,
  User,
  UserRole,
} from './types/rental';
import {
  EXTRA_SERVICES,
  INITIAL_CARS,
  INITIAL_ORDERS,
  INITIAL_USERS,
} from './data/initialData';
import {
  addDaysToDate,
  getTodayIso,
  readStorage,
  writeStorage,
} from './utils/storage';
import { ActivePage, Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { CarCard } from './components/CarCard';
import { CarConfiguratorModal } from './components/CarConfiguratorModal';
import { CartDrawer } from './components/CartDrawer';
import { FavoritesDrawer } from './components/FavoritesDrawer';
import { AuthModal } from './components/AuthModal';
import { AuthGate } from './components/AuthGate';
import { OrdersView } from './components/OrdersView';
import { AdminPanel } from './components/AdminPanel';

const STORAGE_KEYS = {
  cars: 'avtoluks_cars_v1',
  users: 'avtoluks_users_v2',
  session: 'avtoluks_session_v2',
  cart: 'avtoluks_cart_v1',
  favorites: 'avtoluks_favorites_v1',
  orders: 'avtoluks_orders_v1',
};

const CATEGORIES: Array<CarCategory | 'Barchasi'> = [
  'Barchasi',
  'Biznes',
  'Sport',
  'Krossover',
  'Yo‘ltanlamas',
  'Elektromobil',
];

export default function App() {
  const [cars, setCars] = useState<Car[]>(() => readStorage(STORAGE_KEYS.cars, INITIAL_CARS));
  const [users, setUsers] = useState<User[]>(() =>
    readStorage(STORAGE_KEYS.users, INITIAL_USERS)
  );
  const [currentUserId, setCurrentUserId] = useState<string | null>(() =>
    readStorage<string | null>(STORAGE_KEYS.session, null)
  );
  const [cart, setCart] = useState<CartItem[]>(() => readStorage(STORAGE_KEYS.cart, []));
  const [favoriteIds, setFavoriteIds] = useState<string[]>(() =>
    readStorage(STORAGE_KEYS.favorites, ['car-mercedes-s500', 'car-lucid-air'])
  );
  const [orders, setOrders] = useState<Order[]>(() =>
    readStorage(STORAGE_KEYS.orders, INITIAL_ORDERS)
  );

  // Navigation & Drawer/Modal state
  const [activePage, setActivePage] = useState<ActivePage>('storefront');
  const [selectedCar, setSelectedCar] = useState<Car | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [favoritesOpen, setFavoritesOpen] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Catalog Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<CarCategory | 'Barchasi'>('Barchasi');
  const [plannedDays, setPlannedDays] = useState(3);
  const [sortBy, setSortBy] = useState<'default' | 'price-asc' | 'price-desc'>('default');

  const catalogRef = useRef<HTMLElement | null>(null);

  // Persist to localStorage automatically
  useEffect(() => writeStorage(STORAGE_KEYS.cars, cars), [cars]);
  useEffect(() => writeStorage(STORAGE_KEYS.users, users), [users]);
  useEffect(() => writeStorage(STORAGE_KEYS.session, currentUserId), [currentUserId]);
  useEffect(() => writeStorage(STORAGE_KEYS.cart, cart), [cart]);
  useEffect(() => writeStorage(STORAGE_KEYS.favorites, favoriteIds), [favoriteIds]);
  useEffect(() => writeStorage(STORAGE_KEYS.orders, orders), [orders]);

  const currentUser = useMemo(
    () => users.find((u) => u.id === currentUserId) ?? null,
    [users, currentUserId]
  );

  const showToast = (msg: string) => {
    setToastMessage(msg);
  };

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 2600);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const filteredCars = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = cars.filter((car) => {
      if (selectedCategory !== 'Barchasi' && car.category !== selectedCategory) return false;
      if (!q) return true;
      return (
        car.brand.toLowerCase().includes(q) ||
        car.model.toLowerCase().includes(q) ||
        car.category.toLowerCase().includes(q) ||
        car.fuel.toLowerCase().includes(q)
      );
    });

    if (sortBy === 'price-asc') {
      return [...list].sort((a, b) => a.pricePerDay - b.pricePerDay);
    }
    if (sortBy === 'price-desc') {
      return [...list].sort((a, b) => b.pricePerDay - a.pricePerDay);
    }
    return list;
  }, [cars, searchQuery, selectedCategory, sortBy]);

  const likedCars = useMemo(
    () => cars.filter((car) => favoriteIds.includes(car.id)),
    [cars, favoriteIds]
  );

  // Favorites handler
  const handleToggleLike = (carId: string) => {
    setFavoriteIds((prev) => {
      const exists = prev.includes(carId);
      showToast(exists ? 'Sevimlilardan olib tashlandi' : 'Sevimlilarga saqlandi');
      return exists ? prev.filter((id) => id !== carId) : [...prev, carId];
    });
  };

  // Cart handlers
  const handleAddToCart = (item: CartItem) => {
    setCart((prev) => [...prev, item]);
    showToast(`${item.brand} ${item.model} savatga qo‘shildi`);
  };

  const handleQuickAddCart = (car: Car) => {
    const defaultColor = car.colors[0];
    const defaultTrim = car.trims[0];
    const item: CartItem = {
      id: `cart-${car.id}-${Date.now()}`,
      carId: car.id,
      brand: car.brand,
      model: car.model,
      image: car.image,
      color: defaultColor,
      trim: defaultTrim,
      days: plannedDays,
      pickupDate: getTodayIso(),
      extraIds: [],
      basePricePerDay: car.pricePerDay,
      extrasPricePerDay: 0,
      totalPrice: (car.pricePerDay + (defaultTrim?.dailyExtra ?? 0)) * plannedDays,
    };
    handleAddToCart(item);
  };

  const handleUpdateCartDays = (itemId: string, newDays: number) => {
    setCart((prev) =>
      prev.map((item) => {
        if (item.id !== itemId) return item;
        const dailyRate = item.basePricePerDay + item.trim.dailyExtra + item.extrasPricePerDay;
        return { ...item, days: newDays, totalPrice: dailyRate * newDays };
      })
    );
  };

  const handleRemoveCartItem = (itemId: string) => {
    setCart((prev) => prev.filter((item) => item.id !== itemId));
  };

  // Order creation helper
  const createOrderFromItems = (payload: {
    customerName: string;
    customerPhone: string;
    deliveryAddress: string;
    paymentMethod: 'Naqd pul' | 'Plastik karta';
    items: CartItem[];
  }): Order => {
    const orderNumber = `AL-${1043 + orders.length}`;
    const summaries = payload.items.map((item) => ({
      carId: item.carId,
      brand: item.brand,
      model: item.model,
      image: item.image,
      colorName: item.color.name,
      colorHex: item.color.hex,
      trimName: item.trim.name,
      days: item.days,
      pickupDate: item.pickupDate,
      returnDate: addDaysToDate(item.pickupDate, item.days),
      extras: EXTRA_SERVICES.filter((ex) => item.extraIds.includes(ex.id)).map((ex) => ex.name),
      subtotal: item.totalPrice,
    }));

    const newOrder: Order = {
      id: `ord-${Date.now()}`,
      orderNumber,
      userId: currentUser?.id ?? 'guest',
      customerName: payload.customerName,
      customerPhone: payload.customerPhone,
      deliveryAddress: payload.deliveryAddress,
      paymentMethod: payload.paymentMethod,
      items: summaries,
      totalAmount: summaries.reduce((sum, it) => sum + it.subtotal, 0),
      status: 'Kutilmoqda',
      createdAt: getTodayIso(),
    };

    setOrders((prev) => [newOrder, ...prev]);
    return newOrder;
  };

  const handlePlaceDirectOrder = (payload: {
    customerName: string;
    customerPhone: string;
    deliveryAddress: string;
    paymentMethod: 'Naqd pul' | 'Plastik karta';
    item: CartItem;
  }): Order => {
    const order = createOrderFromItems({ ...payload, items: [payload.item] });
    showToast(`Buyurtma #${order.orderNumber} qabul qilindi`);
    return order;
  };

  const handleCheckoutCart = (payload: {
    customerName: string;
    customerPhone: string;
    deliveryAddress: string;
    paymentMethod: 'Naqd pul' | 'Plastik karta';
  }): Order => {
    const order = createOrderFromItems({ ...payload, items: cart });
    setCart([]);
    showToast(`Buyurtma #${order.orderNumber} rasmiylashtirildi`);
    return order;
  };

  // Authentication handler: Register (Gmail + 123) and Login (User 123 / Admin 1234567890)
  const handleGateAuth = (payload: {
    mode: 'register' | 'login';
    fullName: string;
    email: string;
    phone: string;
    password: string;
  }): { ok: boolean; error?: string } => {
    const email = payload.email.trim().toLowerCase();
    const pass = payload.password.trim();

    if (payload.mode === 'register') {
      if (pass !== '123') {
        return { ok: false, error: 'Parol noto‘g‘ri kiritildi.' };
      }

      const derivedName =
        payload.fullName ||
        email
          .split('@')[0]
          .replace(/[._-]+/g, ' ')
          .replace(/\b\w/g, (ch) => ch.toUpperCase());

      const existing = users.find((u) => u.email.toLowerCase() === email);
      if (existing) {
        setCurrentUserId(existing.id);
        setActivePage('storefront');
        showToast(`Xush kelibsiz, ${existing.fullName}`);
        return { ok: true };
      }

      const newUser: User = {
        id: `user-${Date.now()}`,
        fullName: derivedName,
        email,
        phone: payload.phone && payload.phone !== '+998' ? payload.phone : '+998 90 000 00 00',
        password: pass,
        role: 'user',
        createdAt: getTodayIso(),
      };

      setUsers((prev) => [...prev, newUser]);
      setCurrentUserId(newUser.id);
      setActivePage('storefront');
      showToast(`Ro‘yxatdan o‘tdingiz, ${newUser.fullName}`);
      return { ok: true };
    }

    // Login mode
    if (pass === '1234567890') {
      const existingAdmin = users.find((u) => u.email.toLowerCase() === email);
      if (existingAdmin) {
        const updatedAdmin: User = { ...existingAdmin, role: 'admin', password: pass };
        setUsers((prev) => prev.map((u) => (u.id === existingAdmin.id ? updatedAdmin : u)));
        setCurrentUserId(existingAdmin.id);
        setActivePage('admin');
        showToast(`Xush kelibsiz, ${updatedAdmin.fullName}`);
        return { ok: true };
      }

      const derivedAdminName = email
        .split('@')[0]
        .replace(/[._-]+/g, ' ')
        .replace(/\b\w/g, (ch) => ch.toUpperCase());

      const newAdmin: User = {
        id: `admin-${Date.now()}`,
        fullName: derivedAdminName,
        email,
        phone: '+998 90 000 00 00',
        password: pass,
        role: 'admin',
        createdAt: getTodayIso(),
      };
      setUsers((prev) => [...prev, newAdmin]);
      setCurrentUserId(newAdmin.id);
      setActivePage('admin');
      showToast(`Xush kelibsiz, ${newAdmin.fullName}`);
      return { ok: true };
    }

    if (pass === '123') {
      const existingUser = users.find((u) => u.email.toLowerCase() === email);
      if (existingUser) {
        setCurrentUserId(existingUser.id);
        setActivePage('storefront');
        showToast(`Xush kelibsiz, ${existingUser.fullName}`);
        return { ok: true };
      }

      const derivedName = email
        .split('@')[0]
        .replace(/[._-]+/g, ' ')
        .replace(/\b\w/g, (ch) => ch.toUpperCase());

      const newUser: User = {
        id: `user-${Date.now()}`,
        fullName: derivedName,
        email,
        phone: '+998 90 000 00 00',
        password: pass,
        role: 'user',
        createdAt: getTodayIso(),
      };
      setUsers((prev) => [...prev, newUser]);
      setCurrentUserId(newUser.id);
      setActivePage('storefront');
      showToast(`Xush kelibsiz, ${newUser.fullName}`);
      return { ok: true };
    }

    return { ok: false, error: 'Elektron pochta yoki parol noto‘g‘ri.' };
  };

  const handleLogout = () => {
    setCurrentUserId(null);
    setActivePage('storefront');
    showToast('Hisobdan chiqdingiz');
  };

  // Admin CRUD handlers
  const handleCreateCar = (carData: Omit<Car, 'id'>) => {
    const newCar: Car = { id: `car-${Date.now()}`, ...carData };
    setCars((prev) => [newCar, ...prev]);
    showToast(`${newCar.brand} ${newCar.model} qo‘shildi`);
  };

  const handleUpdateCar = (updatedCar: Car) => {
    setCars((prev) => prev.map((c) => (c.id === updatedCar.id ? updatedCar : c)));
    showToast(`${updatedCar.brand} ${updatedCar.model} yangilandi`);
  };

  const handleDeleteCar = (carId: string) => {
    setCars((prev) => prev.filter((c) => c.id !== carId));
    setFavoriteIds((prev) => prev.filter((id) => id !== carId));
    setCart((prev) => prev.filter((item) => item.carId !== carId));
    showToast('Avtomobil o‘chirildi');
  };

  const handleUpdateOrderStatus = (orderId: string, status: OrderStatus) => {
    setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, status } : o)));
    showToast(`Buyurtma holati "${status}" ga o‘zgartirildi`);
  };

  const handleDeleteOrder = (orderId: string) => {
    setOrders((prev) => prev.filter((o) => o.id !== orderId));
    showToast('Buyurtma o‘chirildi');
  };

  const handleUpdateUserRole = (userId: string, role: UserRole) => {
    setUsers((prev) => prev.map((u) => (u.id === userId ? { ...u, role } : u)));
    showToast('Foydalanuvchi roli yangilandi');
  };

  const handleDeleteUser = (userId: string) => {
    setUsers((prev) => prev.filter((u) => u.id !== userId));
    showToast('Foydalanuvchi o‘chirildi');
  };

  const jumpToCatalog = () => {
    setActivePage('storefront');
    window.setTimeout(() => {
      catalogRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 30);
  };

  if (!currentUser) {
    return <AuthGate onAuthSubmit={handleGateAuth} />;
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#f7f8fa] text-[#0f1419]">
      <Header
        activePage={activePage}
        onNavigate={(page) => {
          if (page === 'admin' && currentUser?.role !== 'admin') {
            setAuthOpen(true);
            return;
          }
          setActivePage(page);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onOpenFavorites={() => setFavoritesOpen(true)}
        onOpenCart={() => setCartOpen(true)}
        onOpenAuth={() => setAuthOpen(true)}
        favoritesCount={likedCars.length}
        cartCount={cart.length}
        currentUser={currentUser}
      />

      <main className="flex-1">
        {activePage === 'admin' && currentUser?.role === 'admin' ? (
          <AdminPanel
            cars={cars}
            orders={orders}
            users={users}
            currentUser={currentUser}
            onCreateCar={handleCreateCar}
            onUpdateCar={handleUpdateCar}
            onDeleteCar={handleDeleteCar}
            onUpdateOrderStatus={handleUpdateOrderStatus}
            onDeleteOrder={handleDeleteOrder}
            onUpdateUserRole={handleUpdateUserRole}
            onDeleteUser={handleDeleteUser}
            onBackToStorefront={() => setActivePage('storefront')}
          />
        ) : activePage === 'orders' ? (
          <OrdersView
            orders={orders}
            currentUser={currentUser}
            onGoToStorefront={() => setActivePage('storefront')}
            onOpenAuth={() => setAuthOpen(true)}
          />
        ) : (
          <>
            <HeroSection
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              selectedCategory={selectedCategory}
              onCategoryChange={setSelectedCategory}
              selectedDays={plannedDays}
              onDaysChange={setPlannedDays}
              totalCars={cars.filter((c) => c.available).length}
              onJumpToCatalog={jumpToCatalog}
            />

            {/* Featured Automotive Fleet Catalog */}
            <section
              ref={catalogRef}
              id="avtopark"
              className="max-w-[1280px] mx-auto px-5 sm:px-8 pt-6 pb-16"
            >
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 pb-6 mb-7 border-b border-[#e2e6ec]">
                <div>
                  <p className="text-xs font-semibold text-[#525b66] mb-1">
                    Avtopark katalogi · {filteredCars.length} ta avtomobil
                  </p>
                  <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0f1419]">
                    Ijaraga tayyor avtomobillar
                  </h2>
                </div>

                {/* Interactive Filter Tabs + Sort */}
                <div className="flex flex-wrap items-center gap-3">
                  <div className="flex flex-wrap items-center gap-1 p-1 bg-[#eff1f5] rounded-lg">
                    {CATEGORIES.map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setSelectedCategory(cat)}
                        className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                          selectedCategory === cat
                            ? 'bg-white text-[#0f1419] shadow-sm'
                            : 'text-[#525b66] hover:text-[#0f1419]'
                        }`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>

                  <div className="inline-flex items-center gap-2">
                    <SlidersHorizontal className="w-4 h-4 text-[#525b66]" />
                    <select
                      aria-label="Saralash"
                      value={sortBy}
                      onChange={(e) =>
                        setSortBy(e.target.value as 'default' | 'price-asc' | 'price-desc')
                      }
                      className="input-field py-1.5 w-44 text-xs"
                    >
                      <option value="default">Tavsiya etilgan</option>
                      <option value="price-asc">Arzonidan qimmatiga</option>
                      <option value="price-desc">Qimmatidan arzoniga</option>
                    </select>
                  </div>
                </div>
              </div>

              {filteredCars.length === 0 ? (
                <div className="bg-white border border-[#e2e6ec] rounded-xl p-12 text-center">
                  <h3 className="font-display text-lg font-bold text-[#0f1419] mb-1">
                    Qidiruv bo‘yicha avtomobil topilmadi
                  </h3>
                  <p className="text-sm text-[#525b66] mb-5">
                    Boshqa toifa tanlang yoki qidiruv matnini tozalang.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      setSelectedCategory('Barchasi');
                    }}
                    className="btn-dark px-5 py-2.5 rounded-lg text-sm"
                  >
                    Filtrlarni tozalash
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
                  {filteredCars.map((car) => (
                    <CarCard
                      key={car.id}
                      car={car}
                      isLiked={favoriteIds.includes(car.id)}
                      plannedDays={plannedDays}
                      onToggleLike={handleToggleLike}
                      onSelectCar={(c) => setSelectedCar(c)}
                      onQuickAddCart={handleQuickAddCart}
                    />
                  ))}
                </div>
              )}
            </section>

            {/* Clean 3-Step Rental Process Section */}
            <section className="bg-white border-t border-[#e2e6ec]">
              <div className="max-w-[1280px] mx-auto px-5 sm:px-8 py-14">
                <div className="max-w-xl mb-9">
                  <p className="text-xs font-semibold text-[#525b66] mb-1">
                    Qanday ishlaydi
                  </p>
                  <h2 className="font-display text-2xl font-bold text-[#0f1419] headline-balance">
                    Uch oddiy qadamda kalit qo‘lingizda
                  </h2>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                  <div className="pt-5 border-t border-[#e2e6ec]">
                    <h3 className="font-display text-base font-bold text-[#0f1419] mb-2">
                      01. Avtomobil va rangni tanlang
                    </h3>
                    <p className="text-sm leading-relaxed text-[#525b66]">
                      Katalogdan modelni tanlang, o‘zingizga mos komplektatsiya, kuzov rangi va
                      ijara kunlarini belgilang.
                    </p>
                  </div>

                  <div className="pt-5 border-t border-[#e2e6ec]">
                    <h3 className="font-display text-base font-bold text-[#0f1419] mb-2">
                      02. Savatga soling yoki bron qiling
                    </h3>
                    <p className="text-sm leading-relaxed text-[#525b66]">
                      Bir nechta mashinani savatga to‘plang yoki darhol aloqa raqamingizni qoldirib
                      buyurtmani tasdiqlang.
                    </p>
                  </div>

                  <div className="pt-5 border-t border-[#e2e6ec]">
                    <h3 className="font-display text-base font-bold text-[#0f1419] mb-2">
                      03. Manzilga yetkazib berish
                    </h3>
                    <p className="text-sm leading-relaxed text-[#525b66]">
                      Avtomobil to‘liq texnik ko‘rikdan o‘tgan, toza va yoqilg‘i bilan belgilangan
                      vaqtda sizga topshiriladi.
                    </p>
                  </div>
                </div>
              </div>
            </section>
          </>
        )}
      </main>

      {/* Quiet Editorial Footer */}
      <footer className="bg-white border-t border-[#e2e6ec] py-8">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#525b66]">
          <div className="flex items-center gap-3">
            <span className="font-display text-sm font-extrabold text-[#0f1419]">AvtoLuks</span>
            <span aria-hidden="true">·</span>
            <span>Toshkent, Amir Temur ko‘chasi 108</span>
          </div>
          <div className="flex flex-wrap items-center gap-5">
            <button
              type="button"
              onClick={() => setAuthOpen(true)}
              className="hover:text-[#0f1419] transition-colors"
            >
              {currentUser ? 'Shaxsiy kabinet' : 'Admin / Mijoz kirish'}
            </button>
            <button
              type="button"
              onClick={() => setActivePage('orders')}
              className="hover:text-[#0f1419] transition-colors"
            >
              Buyurtmalar
            </button>
            <span>© 2026 AvtoLuks</span>
          </div>
        </div>
      </footer>

      {/* Car Configurator Modal */}
      {selectedCar && (
        <CarConfiguratorModal
          car={selectedCar}
          initialDays={plannedDays}
          isLiked={favoriteIds.includes(selectedCar.id)}
          currentUser={currentUser}
          onClose={() => setSelectedCar(null)}
          onToggleLike={handleToggleLike}
          onAddToCart={handleAddToCart}
          onPlaceDirectOrder={handlePlaceDirectOrder}
        />
      )}

      {/* Cart Slide-over Drawer */}
      <CartDrawer
        isOpen={cartOpen}
        items={cart}
        currentUser={currentUser}
        onClose={() => setCartOpen(false)}
        onUpdateDays={handleUpdateCartDays}
        onRemoveItem={handleRemoveCartItem}
        onCheckoutCart={handleCheckoutCart}
      />

      {/* Favorites Slide-over Drawer */}
      <FavoritesDrawer
        isOpen={favoritesOpen}
        likedCars={likedCars}
        onClose={() => setFavoritesOpen(false)}
        onRemoveLike={handleToggleLike}
        onSelectCar={(car) => setSelectedCar(car)}
      />

      {/* Auth / Account Modal */}
      <AuthModal
        isOpen={authOpen}
        currentUser={currentUser}
        onClose={() => setAuthOpen(false)}
        onLogout={handleLogout}
        onGoToAdmin={() => setActivePage('admin')}
        onGoToOrders={() => setActivePage('orders')}
      />

      {/* Subtle Action Feedback Toast */}
      {toastMessage && (
        <div
          role="status"
          className="fixed bottom-5 right-5 z-50 bg-[#0f1419] text-white text-xs font-medium px-4 py-3 rounded-lg shadow-lg"
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
}
