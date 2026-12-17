import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { HERO_IMAGE_PATH } from '../data/initialData';
import { CarImage } from './CarImage';

interface AuthGateProps {
  onAuthSubmit: (payload: {
    mode: 'register' | 'login';
    fullName: string;
    email: string;
    phone: string;
    password: string;
  }) => { ok: boolean; error?: string };
}

export function AuthGate({ onAuthSubmit }: AuthGateProps) {
  const [mode, setMode] = useState<'register' | 'login'>('register');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('+998 ');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const switchMode = (nextMode: 'register' | 'login') => {
    setMode(nextMode);
    setPassword('');
    setError('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedEmail = email.trim().toLowerCase();

    if (!cleanedEmail || !cleanedEmail.includes('@')) {
      setError('Iltimos, to‘g‘ri elektron pochta manzilini kiriting.');
      return;
    }

    if (mode === 'register' && !cleanedEmail.endsWith('@gmail.com')) {
      setError('Ro‘yxatdan o‘tish uchun Gmail (@gmail.com) manzilini kiriting.');
      return;
    }

    const result = onAuthSubmit({
      mode,
      fullName: fullName.trim(),
      email: cleanedEmail,
      phone: phone.trim(),
      password: password.trim(),
    });

    if (!result.ok) {
      setError(result.error ?? 'Elektron pochta yoki parol noto‘g‘ri.');
    }
  };

  return (
    <div className="min-h-screen bg-[#f7f8fa] flex flex-col lg:flex-row">
      {/* Left Visual Showcase Column */}
      <div className="relative lg:w-1/2 min-h-[260px] lg:min-h-screen overflow-hidden bg-[#0f1419]">
        <CarImage
          src={HERO_IMAGE_PATH}
          alt="AvtoLuks premium avtomobil ijarasi"
          title="AvtoLuks"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/40 to-black/25" />

        <div className="absolute inset-0 p-7 sm:p-12 flex flex-col justify-between text-white">
          <div className="font-display text-2xl font-extrabold tracking-tight">AvtoLuks</div>

          <div className="max-w-md">
            <p className="text-xs font-semibold text-white/75 mb-3">
              Avtomobil ijarasi platformasi · Toshkent
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-extrabold leading-tight headline-balance mb-3">
              {mode === 'register'
                ? 'Saytga kirish uchun ro‘yxatdan o‘ting'
                : 'Hisobingizga xush kelibsiz'}
            </h1>
            <p className="text-sm text-white/80 leading-relaxed">
              Gmail akkauntingiz orqali hisob oching va istalgan avtomobilni rangi, komplektatsiyasi
              hamda kunlariga qarab onlayn bron qiling.
            </p>
          </div>
        </div>
      </div>

      {/* Right Auth Card Column */}
      <div className="flex-1 flex items-center justify-center p-6 sm:p-12">
        <div className="w-full max-w-md bg-white border border-[#e2e6ec] rounded-2xl p-7 sm:p-9">
          <div className="mb-6">
            <h2 className="font-display text-2xl font-bold text-[#0f1419]">
              {mode === 'register' ? 'Ro‘yxatdan o‘tish' : 'Kirish'}
            </h2>
            <p className="text-xs text-[#525b66] mt-1">
              {mode === 'register'
                ? 'Yangi hisob yaratish uchun ma’lumotlaringizni kiriting.'
                : 'Davom etish uchun akkaunt va parolingizni kiriting.'}
            </p>
          </div>

          {/* Standard Register / Login Tabs Only */}
          <div className="grid grid-cols-2 gap-1 p-1 bg-[#eff1f5] rounded-lg mb-6">
            <button
              type="button"
              onClick={() => switchMode('register')}
              className={`py-2.5 px-3 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                mode === 'register'
                  ? 'bg-white text-[#0f1419] shadow-sm'
                  : 'text-[#525b66] hover:text-[#0f1419]'
              }`}
            >
              Ro‘yxatdan o‘tish
            </button>
            <button
              type="button"
              onClick={() => switchMode('login')}
              className={`py-2.5 px-3 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                mode === 'login'
                  ? 'bg-white text-[#0f1419] shadow-sm'
                  : 'text-[#525b66] hover:text-[#0f1419]'
              }`}
            >
              Kirish
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'register' && (
              <div>
                <label
                  htmlFor="gate-name"
                  className="block text-xs font-semibold text-[#0f1419] mb-1.5"
                >
                  Ism va familiya
                </label>
                <input
                  id="gate-name"
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Masalan: Madina Olimova"
                  className="input-field"
                />
              </div>
            )}

            <div>
              <label
                htmlFor="gate-email"
                className="block text-xs font-semibold text-[#0f1419] mb-1.5"
              >
                Gmail akkaunt
              </label>
              <input
                id="gate-email"
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setError('');
                }}
                placeholder="ismingiz@gmail.com"
                className="input-field"
                required
              />
            </div>

            {mode === 'register' && (
              <div>
                <label
                  htmlFor="gate-phone"
                  className="block text-xs font-semibold text-[#0f1419] mb-1.5"
                >
                  Telefon raqam (ixtiyoriy)
                </label>
                <input
                  id="gate-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+998 90 123 45 67"
                  className="input-field"
                />
              </div>
            )}

            <div>
              <label
                htmlFor="gate-password"
                className="block text-xs font-semibold text-[#0f1419] mb-1.5"
              >
                Parol
              </label>
              <input
                id="gate-password"
                type="password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setError('');
                }}
                placeholder="Parolni kiriting"
                className="input-field"
                required
              />
            </div>

            {error && <p className="text-xs font-medium text-[#c81e1e]">{error}</p>}

            <button
              type="submit"
              className="btn-primary w-full py-3 px-4 rounded-lg text-sm inline-flex items-center justify-center gap-2 mt-2"
            >
              {mode === 'register' ? 'Ro‘yxatdan o‘tish' : 'Kirish'}
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
