import LoginForm from './LoginForm';
import Image from 'next/image';

export default function LoginPage() {
  return (
    <div className="min-h-screen flex items-center justify-center p-4" style={{ backgroundColor: '#1b2a4a' }}>
      {/* Background pattern */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-96 h-96 rounded-full opacity-10" style={{ backgroundColor: '#fdf018' }} />
        <div className="absolute -bottom-40 -left-40 w-96 h-96 rounded-full opacity-10" style={{ backgroundColor: '#fdf018' }} />
      </div>

      <div className="w-full max-w-md relative z-10">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center mb-4">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/logo.png"
              alt="Logo MTs Muhammadiyah 1 Malang"
              width={100}
              height={100}
              style={{ borderRadius: '50%', display: 'block' }}
            />
          </div>
          <h1 className="text-3xl font-bold" style={{ color: '#fdf018' }}>TahfidzTrack</h1>
          <p className="mt-1 text-sm font-semibold" style={{ color: '#fdf018', opacity: 0.8 }}>
            MTs MUHAMMADIYAH 1 MALANG
          </p>
          <p className="mt-1 text-xs" style={{ color: '#8FA3C8' }}>
            Platform Monitoring Hafalan Al-Quran
          </p>
        </div>

        {/* Card */}
        <div className="bg-white rounded-2xl shadow-2xl p-8">
          <h2 className="text-xl font-semibold mb-6" style={{ color: '#1b2a4a' }}>Masuk ke Akun</h2>
          <LoginForm />
        </div>

        <p className="text-center text-xs mt-6" style={{ color: '#8FA3C8' }}>
          © 2026 TahfidzTrack · MTs Muhammadiyah 1 Malang
        </p>
      </div>
    </div>
  );
}
