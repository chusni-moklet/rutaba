import LoginForm from './LoginForm';

export default function LoginPage() {
  return (
    <div className="min-h-screen flex items-center justify-center p-4" style={{ backgroundColor: '#0D47A1' }}>
      {/* Background decorative circles */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-96 h-96 rounded-full opacity-10" style={{ backgroundColor: '#00BCD4' }} />
        <div className="absolute -bottom-40 -left-40 w-96 h-96 rounded-full opacity-10" style={{ backgroundColor: '#00BCD4' }} />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full opacity-5" style={{ backgroundColor: '#4FC3F7' }} />
      </div>

      <div className="w-full max-w-md relative z-10">
        {/* Logo & Branding */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center mb-4">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/logo.png"
              alt="Logo Rutaba Shohibul Qur'an"
              width={110}
              height={110}
              style={{ borderRadius: '50%', display: 'block', border: '3px solid #00BCD4' }}
            />
          </div>
          <h1 className="text-3xl font-bold" style={{ color: '#00BCD4' }}>Rutaba</h1>
          <p className="mt-1 text-sm font-bold tracking-wide" style={{ color: '#E0F7FA' }}>
            SHOHIBUL QUR&apos;AN
          </p>
          <p className="mt-1 text-xs font-medium" style={{ color: '#B3E5FC' }}>
            Rumah Tahfidz Balita
          </p>
          <p className="mt-2 text-xs" style={{ color: '#81D4FA', opacity: 0.8 }}>
            Platform Monitoring Hafalan Al-Quran
          </p>
        </div>

        {/* Card */}
        <div className="bg-white rounded-2xl shadow-2xl p-8">
          <h2 className="text-xl font-semibold mb-6" style={{ color: '#0D47A1' }}>Masuk ke Akun</h2>
          <LoginForm />
        </div>

        <p className="text-center text-xs mt-6" style={{ color: '#81D4FA' }}>
          © 2026 Rutaba Shohibul Qur&apos;an · Rumah Tahfidz Balita
        </p>
      </div>
    </div>
  );
}
