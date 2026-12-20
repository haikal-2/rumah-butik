import { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { User, Mail, Lock, Eye, EyeOff, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function RegisterPage() {
  const { signUp, signInWithOtp, verifyOtp } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirect = searchParams.get('redirect');

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [step, setStep] = useState<'password' | 'otp'>('password');
  const [countdown, setCountdown] = useState(0);

  useEffect(() => {
    document.title = 'Daftar - Rumah Butik';
  }, []);

  useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [countdown]);

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (password !== confirmPassword) {
      setError('Password tidak cocok');
      return;
    }
    if (password.length < 6) {
      setError('Password minimal 6 karakter');
      return;
    }

    setLoading(true);

    const { error } = await signUp(email, password, fullName);
    if (error) {
      setError(error);
      setLoading(false);
    } else {
      // Account created, now send OTP for verification
      const { error: otpError } = await signInWithOtp(email);
      if (otpError) {
        setError(otpError);
        setLoading(false);
      } else {
        setStep('otp');
        setCountdown(60);
        showToast('Akun dibuat! Kode OTP telah dikirim ke email Anda', 'success');
        setLoading(false);
      }
    }
  };

  const handleOtpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    const { error } = await verifyOtp(email, otp);
    if (error) {
      setError(error);
      setLoading(false);
    } else {
      showToast('Pendaftaran berhasil!', 'success');
      navigate(redirect === 'checkout' ? '/checkout' : '/account');
    }
  };

  const handleResendOtp = async () => {
    if (countdown > 0) return;
    setLoading(true);
    setError('');
    const { error } = await signInWithOtp(email);
    if (error) {
      setError(error);
    } else {
      setCountdown(60);
      showToast('Kode OTP baru telah dikirim', 'success');
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-20">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Link to="/" className="inline-block">
            <h1 className="font-serif text-3xl font-bold text-gradient-gold">Rumah Butik</h1>
          </Link>
          <p className="text-noir-400 mt-2">Buat akun baru</p>
        </div>

        <div className="card p-8">
          {error && (
            <div className="bg-red-500/10 border border-red-500/30 text-red-400 text-sm rounded-lg px-4 py-3 mb-4 animate-fade-in">
              {error}
            </div>
          )}

          {step === 'password' ? (
            <form onSubmit={handlePasswordSubmit} className="space-y-5">
              <div className="text-center mb-6">
                <div className="w-16 h-16 mx-auto bg-gold-400/10 rounded-full flex items-center justify-center mb-4">
                  <User className="w-8 h-8 text-gold-400" />
                </div>
                <p className="text-noir-300 text-sm">Masukkan data Anda untuk mendaftar</p>
              </div>

              <div>
                <label className="block text-sm text-noir-300 mb-1.5">Nama Lengkap</label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-noir-400" />
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="input-field pl-11"
                    placeholder="Nama lengkap Anda"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm text-noir-300 mb-1.5">Email</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-noir-400" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="input-field pl-11"
                    placeholder="email@example.com"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm text-noir-300 mb-1.5">Password</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-noir-400" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="input-field pl-11 pr-11"
                    placeholder="Minimal 6 karakter"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-noir-400 hover:text-gold-400 transition-colors"
                  >
                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-sm text-noir-300 mb-1.5">Konfirmasi Password</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-noir-400" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="input-field pl-11"
                    placeholder="Ulangi password"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="btn-gold w-full flex items-center justify-center gap-2"
              >
                {loading ? 'Memproses...' : (
                  <>
                    Daftar
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          ) : (
            <form onSubmit={handleOtpSubmit} className="space-y-5">
              <div className="text-center mb-4">
                <div className="w-16 h-16 mx-auto bg-gold-400/10 rounded-full flex items-center justify-center mb-4">
                  <Mail className="w-8 h-8 text-gold-400" />
                </div>
                <p className="text-noir-300">Kode OTP telah dikirim ke</p>
                <p className="text-gold-400 font-medium">{email}</p>
              </div>

              <div>
                <label className="block text-sm text-noir-300 mb-1.5">Kode OTP (6 digit)</label>
                <input
                  type="text"
                  required
                  maxLength={6}
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                  className="input-field text-center text-2xl tracking-widest"
                  placeholder="000000"
                  autoFocus
                />
              </div>

              <button
                type="submit"
                disabled={loading || otp.length !== 6}
                className="btn-gold w-full flex items-center justify-center gap-2"
              >
                {loading ? 'Memverifikasi...' : 'Verifikasi & Selesaikan Pendaftaran'}
              </button>

              <div className="text-center space-y-2">
                <button
                  type="button"
                  onClick={handleResendOtp}
                  disabled={countdown > 0 || loading}
                  className="text-sm text-noir-400 hover:text-gold-400 transition-colors disabled:opacity-50"
                >
                  {countdown > 0 ? `Kirim ulang dalam ${countdown}s` : 'Tidak menerima kode? Kirim ulang'}
                </button>
                <button
                  type="button"
                  onClick={() => { setStep('password'); setOtp(''); setError(''); }}
                  className="block mx-auto text-sm text-noir-500 hover:text-gold-400 transition-colors"
                >
                  Kembali
                </button>
              </div>
            </form>
          )}

          <p className="text-center text-sm text-noir-400 mt-6">
            Sudah punya akun?{' '}
            <Link to={redirect ? `/login?redirect=${redirect}` : '/login'} className="text-gold-400 hover:text-gold-300 transition-colors font-medium">
              Masuk
            </Link>
          </p>
        </div>

        <p className="text-center text-sm text-noir-500 mt-4">
          <Link to="/" className="hover:text-gold-400 transition-colors">Kembali ke Beranda</Link>
        </p>
      </div>
    </div>
  );
}
