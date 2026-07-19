import { useState, FormEvent } from "react";
import { Shield, X, Eye, EyeOff, AlertCircle, Database, Lock, Loader2, CheckCircle2, UserPlus, Info } from "lucide-react";
import { supabase, isSupabaseConfigured, portfolioService } from "../supabaseClient";

interface AdminLoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLoginSuccess: () => void;
}

type AuthMode = "demo" | "supabase-login" | "supabase-register";

export default function AdminLoginModal({
  isOpen,
  onClose,
  onLoginSuccess
}: AdminLoginModalProps) {
  const [authMode, setAuthMode] = useState<AuthMode>(isSupabaseConfigured ? "supabase-login" : "demo");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [autoSeed, setAutoSeed] = useState(true);
  
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  if (!isOpen) return null;

  const handleDemoLogin = (e: FormEvent) => {
    e.preventDefault();
    setError("");

    if (password === "ilham123" || password === "admin") {
      onLoginSuccess();
      setPassword("");
      onClose();
    } else {
      setError("Password salah! Gunakan password demo: 'ilham123' atau 'admin'.");
    }
  };

  const handleSupabaseAuth = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccessMsg("");
    setIsLoading(true);

    if (!supabase) {
      setError("Supabase client tidak aktif.");
      setIsLoading(false);
      return;
    }

    try {
      if (authMode === "supabase-login") {
        const { data, error: authError } = await supabase.auth.signInWithPassword({
          email,
          password
        });

        if (authError) throw authError;

        setSuccessMsg("Login berhasil! Mengalihkan ke dashboard...");
        setTimeout(() => {
          onLoginSuccess();
          onClose();
          setIsLoading(false);
        }, 1200);

      } else {
        const { data, error: authError } = await supabase.auth.signUp({
          email,
          password
        });

        if (authError) throw authError;

        const userId = data.user?.id;
        if (userId && autoSeed) {
          setSuccessMsg("Registrasi berhasil! Melakukan inisialisasi tabel & seeding...");
          try {
            await portfolioService.seedSupabaseData(userId);
            setSuccessMsg("Pendaftaran & seeding data awal berhasil! Silakan masuk dengan akun baru.");
          } catch (seedErr: any) {
            console.error("Gagal melakukan seeding otomatis:", seedErr);
            setSuccessMsg("Akun dibuat! Silakan pastikan skrip SQL di panel SQL Editor Supabase sudah dijalankan.");
          }
        } else {
          setSuccessMsg("Pendaftaran berhasil! Silakan masuk menggunakan akun baru Anda.");
        }

        setTimeout(() => {
          setAuthMode("supabase-login");
          setIsLoading(false);
        }, 3000);
      }
    } catch (err: any) {
      console.error("Kesalahan autentikasi Supabase:", err);
      setError(err.message || "Terjadi kesalahan saat memproses autentikasi.");
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-55 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
      <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-md overflow-hidden shadow-2xl relative animate-in fade-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50">
          <div className="flex items-center space-x-2">
            <div className="p-1.5 bg-corporate-50 text-corporate-700 rounded-lg">
              <Shield className="h-5 w-5" />
            </div>
            <h3 className="font-display font-bold text-slate-950">Autentikasi Dashboard</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg cursor-pointer"
          >
            <X className="h-4.5 w-4.5" />
          </button>
        </div>

        {/* Tab Selector */}
        <div className="flex border-b border-slate-100 bg-slate-50/50 p-1">
          <button
            onClick={() => {
              setAuthMode("demo");
              setError("");
              setSuccessMsg("");
            }}
            className={`flex-1 py-2 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
              authMode === "demo"
                ? "bg-white text-corporate-600 shadow-sm border border-slate-150"
                : "text-slate-500 hover:text-slate-800"
            }`}
          >
            Mode Demo (Lokal)
          </button>
          <button
            onClick={() => {
              setAuthMode(isSupabaseConfigured ? "supabase-login" : "supabase-login");
              setError("");
              setSuccessMsg("");
            }}
            className={`flex-1 py-2 text-xs font-semibold rounded-lg transition-all cursor-pointer flex items-center justify-center space-x-1 ${
              authMode !== "demo"
                ? "bg-white text-corporate-600 shadow-sm border border-slate-150"
                : "text-slate-500 hover:text-slate-800"
            }`}
          >
            <Database className="h-3 w-3" />
            <span>Supabase Cloud</span>
            {isSupabaseConfigured && (
              <span className="h-1.5 w-1.5 bg-emerald-500 rounded-full animate-pulse ml-0.5" />
            )}
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6">
          {authMode === "demo" ? (
            /* DEMO ACCESS FORM */
            <form onSubmit={handleDemoLogin} className="space-y-4">
              <p className="text-slate-500 text-xs leading-relaxed">
                Gunakan mode demo jika Anda ingin mencoba mengedit data secara lokal di browser Anda menggunakan LocalStorage tanpa terhubung ke internet.
              </p>

              <div className="bg-amber-50 p-3 rounded-xl border border-amber-200 text-xs text-amber-800 space-y-1">
                <div className="flex items-center space-x-1 font-bold">
                  <Info className="h-3.5 w-3.5" />
                  <span>Kredensial Demo:</span>
                </div>
                <p>Sandi: <code className="bg-amber-100 font-mono text-amber-900 px-1 py-0.5 rounded font-bold">ilham123</code> atau <code className="bg-amber-100 font-mono text-amber-900 px-1 py-0.5 rounded font-bold">admin</code></p>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">Kata Sandi Demo</label>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Masukkan sandi demo (ilham123 / admin)"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-4 pr-10 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-corporate-500 text-slate-800"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              {error && (
                <div className="flex items-center space-x-1.5 text-xs text-rose-600 font-semibold bg-rose-50 p-2.5 rounded-lg border border-rose-100">
                  <AlertCircle className="h-4 w-4" />
                  <span>{error}</span>
                </div>
              )}

              <button
                type="submit"
                className="w-full py-2.5 bg-corporate-600 hover:bg-corporate-700 active:bg-corporate-800 text-white text-sm font-semibold rounded-xl shadow-md transition-all cursor-pointer flex items-center justify-center space-x-1.5"
              >
                <Lock className="h-4 w-4" />
                <span>Masuk Mode Demo</span>
              </button>
            </form>
          ) : !isSupabaseConfigured ? (
            /* SUPABASE NOT CONFIG ALERT */
            <div className="space-y-4">
              <div className="text-center p-6 bg-slate-50 rounded-2xl border border-slate-200 flex flex-col items-center">
                <Database className="h-10 w-10 text-slate-300 mb-3" />
                <h4 className="font-bold text-slate-800 text-sm">Supabase Belum Dikonfigurasi</h4>
                <p className="text-slate-500 text-xs mt-2 leading-relaxed">
                  Untuk mengaktifkan sinkronisasi database cloud PostgreSQL real-time, Anda perlu mengatur kredensial Supabase terlebih dahulu.
                </p>
              </div>

              <div className="bg-slate-900 text-slate-300 p-4 rounded-xl text-xs space-y-2 font-sans border border-slate-800">
                <p className="font-semibold text-slate-200">🛠️ Langkah Konfigurasi:</p>
                <ol className="list-decimal list-inside space-y-1 text-slate-400">
                  <li>Buka panel <span className="text-corporate-400 font-bold">Secrets</span> (ikon Gigi Roda / Settings) di kanan atas AI Studio.</li>
                  <li>Masukkan <code className="text-white bg-slate-800 px-1 py-0.5 rounded font-mono">VITE_SUPABASE_URL</code></li>
                  <li>Masukkan <code className="text-white bg-slate-800 px-1 py-0.5 rounded font-mono">VITE_SUPABASE_ANON_KEY</code></li>
                  <li>Aplikasi akan otomatis mendeteksi dan mengaktifkan fitur Supabase.</li>
                </ol>
              </div>

              <button
                onClick={() => setAuthMode("demo")}
                className="w-full py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-lg border border-slate-200 transition-colors cursor-pointer"
              >
                Kembali ke Mode Demo
              </button>
            </div>
          ) : (
            /* SUPABASE LOGIN / REGISTER FORMS */
            <form onSubmit={handleSupabaseAuth} className="space-y-4">
              <div className="flex justify-between items-center bg-slate-50 p-2 rounded-lg border border-slate-150 text-[11px]">
                <div className="flex items-center space-x-1 text-emerald-700 font-semibold">
                  <Database className="h-3.5 w-3.5" />
                  <span>Koneksi Supabase Aktif!</span>
                </div>
                <div className="flex space-x-2">
                  <button
                    type="button"
                    onClick={() => {
                      setAuthMode("supabase-login");
                      setError("");
                      setSuccessMsg("");
                    }}
                    className={`font-semibold cursor-pointer ${
                      authMode === "supabase-login" ? "text-corporate-600 underline" : "text-slate-500"
                    }`}
                  >
                    Masuk
                  </button>
                  <span className="text-slate-300">|</span>
                  <button
                    type="button"
                    onClick={() => {
                      setAuthMode("supabase-register");
                      setError("");
                      setSuccessMsg("");
                    }}
                    className={`font-semibold cursor-pointer ${
                      authMode === "supabase-register" ? "text-corporate-600 underline" : "text-slate-500"
                    }`}
                  >
                    Daftar Baru
                  </button>
                </div>
              </div>

              <p className="text-slate-500 text-xs">
                {authMode === "supabase-login"
                  ? "Masuk menggunakan email dan password akun administrator Supabase Anda."
                  : "Buat akun administrator baru di Supabase. Akun ini akan digunakan untuk login dan mengelola dashboard."}
              </p>

              {/* Email Input */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">Email Administrator *</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@example.com"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-corporate-500 text-slate-800"
                />
              </div>

              {/* Password Input */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">Sandi Keamanan *</label>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Min. 6 karakter"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-4 pr-10 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-corporate-500 text-slate-800"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              {/* Register Seeding Option */}
              {authMode === "supabase-register" && (
                <label className="flex items-start space-x-2 bg-slate-50 p-2.5 border border-slate-150 rounded-xl cursor-pointer">
                  <input
                    type="checkbox"
                    checked={autoSeed}
                    onChange={(e) => setAutoSeed(e.target.checked)}
                    className="mt-0.5 rounded text-corporate-600 focus:ring-corporate-500 h-4 w-4"
                  />
                  <div className="text-xs">
                    <span className="font-bold text-slate-800 block">Isi Data Portofolio Awal</span>
                    <span className="text-slate-500 text-[10px]">Mengisi profil, riwayat proyek, pengalaman, dan keahlian awal secara otomatis ke Supabase.</span>
                  </div>
                </label>
              )}

              {/* Errors & Success */}
              {error && (
                <div className="flex items-start space-x-1.5 text-xs text-rose-600 font-semibold bg-rose-50 p-2.5 rounded-lg border border-rose-100">
                  <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              {successMsg && (
                <div className="flex items-start space-x-1.5 text-xs text-emerald-700 font-semibold bg-emerald-50 p-2.5 rounded-lg border border-emerald-100">
                  <CheckCircle2 className="h-4 w-4 mt-0.5 shrink-0" />
                  <span>{successMsg}</span>
                </div>
              )}

              {/* Action Button */}
              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-2.5 bg-corporate-600 hover:bg-corporate-700 disabled:bg-slate-400 text-white text-sm font-semibold rounded-xl shadow-md transition-all cursor-pointer flex items-center justify-center space-x-2"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Memproses...</span>
                  </>
                ) : authMode === "supabase-login" ? (
                  <>
                    <Lock className="h-4 w-4" />
                    <span>Masuk ke Cloud</span>
                  </>
                ) : (
                  <>
                    <UserPlus className="h-4 w-4" />
                    <span>Daftar Akun Admin</span>
                  </>
                )}
              </button>
            </form>
          )}
        </div>

      </div>
    </div>
  );
}
