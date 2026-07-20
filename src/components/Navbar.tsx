import { useState } from "react";
import { Menu, X, User, Briefcase, Award, MessageSquare, ShieldAlert, BrainCircuit, Settings } from "lucide-react";

interface NavbarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  isAdminLoggedIn: boolean;
  onLogout: () => void;
  onOpenAdminModal: () => void;
  onOpenSettings: () => void;
}

export default function Navbar({
  activeTab,
  setActiveTab,
  isAdminLoggedIn,
  onLogout,
  onOpenAdminModal,
  onOpenSettings
}: NavbarProps) {
  const [isOpen, setIsOpen] = useState(false);

  const navItems = [
    { id: "home", label: "Beranda", icon: User },
    { id: "projects", label: "Proyek", icon: Briefcase },
    { id: "experience", label: "Pengalaman", icon: Award },
    { id: "contact", label: "Hubungi Saya", icon: MessageSquare },
  ];

  const handleNavClick = (id: string) => {
    setActiveTab(id);
    setIsOpen(false);
  };

  return (
    <nav className="sticky top-0 z-50 bg-white/90 backdrop-blur-md border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          {/* Logo / Branding */}
          <div 
            className="flex items-center space-x-2 cursor-default select-none" 
            onClick={() => handleNavClick("home")}
            onDoubleClick={onOpenAdminModal}
          >
            <div className="p-2.5 bg-gradient-to-tr from-corporate-700 to-corporate-500 rounded-xl text-white shadow-md flex items-center justify-center">
              <BrainCircuit className="h-8 w-8" id="logo-icon" />
            </div>
            <div>
              <span className="font-display font-bold text-lg text-slate-900 tracking-tight">Ilham Maulana</span>
              <p className="text-[10px] text-slate-500 font-mono tracking-wider -mt-1 hidden sm:block">PORTFOLIO & INTELLIGENCE</p>
            </div>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-1">
            {activeTab !== "dashboard" && navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  id={`nav-desktop-${item.id}`}
                  onClick={() => handleNavClick(item.id)}
                  className={`flex items-center space-x-1.5 px-4 py-2 rounded-lg text-sm font-medium transition-all cursor-pointer ${
                    isActive
                      ? "bg-gradient-to-r from-corporate-600 to-corporate-800 text-white shadow-md shadow-corporate-100/50 font-semibold"
                      : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{item.label}</span>
                </button>
              );
            })}

            {/* Dashboard / Admin Toggle */}
            {activeTab !== "dashboard" && isAdminLoggedIn && <div className="h-5 w-px bg-slate-200 mx-2"></div>}
            {isAdminLoggedIn && (
              <div className="flex items-center space-x-2">
                <button
                  id="nav-desktop-home"
                  onClick={() => handleNavClick("home")}
                  className={`flex items-center space-x-1.5 px-4 py-2 text-sm font-medium rounded-lg border transition-all cursor-pointer ${
                    activeTab === "home"
                      ? "bg-gradient-to-r from-corporate-600 to-corporate-800 text-white border-transparent shadow-md shadow-corporate-100/50 font-semibold"
                      : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50 hover:text-slate-900"
                  }`}
                >
                  <User className="h-4 w-4" />
                  <span>Beranda</span>
                </button>
                <button
                  id="nav-desktop-dashboard"
                  onClick={() => handleNavClick("dashboard")}
                  className={`px-4 py-2 text-sm font-medium rounded-lg border transition-all cursor-pointer ${
                    activeTab === "dashboard"
                      ? "bg-emerald-50 text-emerald-700 border-emerald-200 font-semibold"
                      : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"
                  }`}
                >
                  Dashboard
                </button>
                <button
                  id="nav-desktop-settings"
                  onClick={onOpenSettings}
                  className="p-2 text-slate-500 hover:text-slate-800 bg-slate-50 border border-slate-200 hover:border-slate-300 rounded-lg hover:bg-slate-100 transition-all flex items-center justify-center cursor-pointer"
                  title="Pengaturan Akun"
                >
                  <Settings className="h-4.5 w-4.5" />
                </button>
                <button
                  id="nav-desktop-logout"
                  onClick={onLogout}
                  className="px-3 py-2 text-xs font-medium bg-rose-50 text-rose-600 rounded-lg border border-rose-100 hover:bg-rose-100 transition-all"
                >
                  Logout
                </button>
              </div>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="flex items-center md:hidden">
            <button
              id="mobile-menu-toggle"
              onClick={() => setIsOpen(!isOpen)}
              className="p-2 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 focus:outline-none"
            >
              {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu Panel */}
      {isOpen && (
        <div className="md:hidden border-t border-slate-100 bg-white px-2 pt-2 pb-4 space-y-1 shadow-lg">
          {activeTab !== "dashboard" && navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                id={`nav-mobile-${item.id}`}
                onClick={() => handleNavClick(item.id)}
                className={`flex items-center space-x-3 w-full px-4 py-3 rounded-lg text-base font-medium transition-all ${
                  isActive
                    ? "bg-gradient-to-r from-corporate-600 to-corporate-800 text-white shadow-sm font-semibold"
                    : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
                }`}
              >
                <Icon className="h-5 w-5" />
                <span>{item.label}</span>
              </button>
            );
          })}
          
          {activeTab !== "dashboard" && <div className="h-px bg-slate-100 my-2 mx-4"></div>}
          
          {isAdminLoggedIn && (
            <div className="px-4 py-2 space-y-2">
              <button
                id="nav-mobile-home"
                onClick={() => handleNavClick("home")}
                className={`flex items-center justify-center space-x-2 w-full px-4 py-2.5 text-base font-medium rounded-lg border cursor-pointer transition-all ${
                  activeTab === "home"
                    ? "bg-gradient-to-r from-corporate-600 to-corporate-800 text-white border-transparent shadow-sm font-semibold"
                    : "bg-white text-slate-700 border-slate-200"
                }`}
              >
                <User className="h-5 w-5" />
                <span>Beranda</span>
              </button>
              <button
                id="nav-mobile-dashboard"
                onClick={() => handleNavClick("dashboard")}
                className={`w-full text-center px-4 py-2.5 text-base font-medium rounded-lg border cursor-pointer ${
                  activeTab === "dashboard"
                    ? "bg-emerald-50 text-emerald-700 border-emerald-200 font-semibold"
                    : "bg-white text-slate-700 border-slate-200"
                }`}
              >
                Dashboard Admin
              </button>
              <div className="flex space-x-2">
                <button
                  id="nav-mobile-settings"
                  onClick={() => {
                    onOpenSettings();
                    setIsOpen(false);
                  }}
                  className="flex-1 py-2 text-sm font-semibold bg-slate-50 hover:bg-slate-100 text-slate-600 rounded-lg border border-slate-200 flex items-center justify-center space-x-1 cursor-pointer transition-colors"
                >
                  <Settings className="h-4 w-4" />
                  <span>Pengaturan</span>
                </button>
                <button
                  id="nav-mobile-logout"
                  onClick={() => {
                    onLogout();
                    setIsOpen(false);
                  }}
                  className="flex-1 py-2 text-sm font-semibold bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-lg border border-rose-100 cursor-pointer transition-colors"
                >
                  Logout
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </nav>
  );
}
