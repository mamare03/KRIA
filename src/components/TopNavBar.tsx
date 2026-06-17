import React from "react";
import { Award, User, Layers, ShieldCheck, PlusCircle, LogOut } from "lucide-react";

interface UserProfileData {
  name: string;
  email: string;
  token: string;
}

interface TopNavBarProps {
  currentTab: string;
  onChangeTab: (tab: string) => void;
  apiStatus: { count: number; active: boolean };
  user: UserProfileData | null;
  onLogout: () => void;
}

export default function TopNavBar({ currentTab, onChangeTab, apiStatus, user, onLogout }: TopNavBarProps) {
  return (
    <header className="border-b border-white/5 bg-[#14121b]/80 backdrop-blur-md sticky top-0 z-50">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-6 md:px-12">
        {/* Brand / Logo */}
        <div 
          onClick={() => onChangeTab("certificates")}
          className="flex cursor-pointer items-center gap-3 active:scale-95 transition-transform"
        >
          <Award className="h-6 w-6 text-[#785fee]" />
          <span className="font-serif text-2xl font-semibold uppercase tracking-wider text-[#e6e0ed]">
            KRIA
          </span>
        </div>

        {/* Navigation Tabs */}
        {user && (
          <nav className="hidden md:flex items-center gap-8">
            <button
              onClick={() => onChangeTab("certificates")}
              className={`font-sans text-sm font-medium tracking-wide transition-all duration-200 relative pb-1 cursor-pointer ${
                currentTab === "certificates"
                  ? "text-[#785fee] font-semibold border-b-2 border-[#785fee]"
                  : "text-[#c9c4d7]/70 hover:text-[#e6e0ed]"
              }`}
            >
              Meus Certificados
            </button>
            <button
              onClick={() => onChangeTab("register")}
              className={`font-sans text-sm font-medium tracking-wide transition-all duration-200 relative pb-1 flex items-center gap-1.5 cursor-pointer ${
                currentTab === "register"
                  ? "text-[#785fee] font-semibold border-b-2 border-[#785fee]"
                  : "text-[#c9c4d7]/70 hover:text-[#e6e0ed]"
              }`}
            >
              <PlusCircle className="h-4 w-4" />
              Registrar Ideia
            </button>
            <button
              onClick={() => onChangeTab("gallery")}
              className={`font-sans text-sm font-medium tracking-wide transition-all duration-200 relative pb-1 cursor-pointer ${
                currentTab === "gallery"
                  ? "text-[#785fee] font-semibold border-b-2 border-[#785fee]"
                  : "text-[#c9c4d7]/70 hover:text-[#e6e0ed]"
              }`}
            >
              Galeria Pública
            </button>
            <button
              onClick={() => onChangeTab("profile")}
              className={`font-sans text-sm font-medium tracking-wide transition-all duration-200 relative pb-1 cursor-pointer ${
                currentTab === "profile"
                  ? "text-[#785fee] font-semibold border-b-2 border-[#785fee]"
                  : "text-[#c9c4d7]/70 hover:text-[#e6e0ed]"
              }`}
            >
              Meu Perfil
            </button>
          </nav>
        )}

        {/* User profile / Live sync badge */}
        <div className="flex items-center gap-4">
          <div className="hidden lg:flex items-center gap-2 bg-[#1c1a23] border border-white/5 px-3 py-1 text-[10px] font-mono rounded">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#4edea3] opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-[#4edea3]"></span>
            </span>
            <span className="text-[#c9c4d7]">{apiStatus.count} Ideias</span>
          </div>

          {user && (
            <div className="flex items-center gap-2.5 pl-2 border-l border-white/5">
              <button 
                onClick={() => onChangeTab("profile")}
                className={`flex items-center gap-1.5 text-[#c9c4d7] hover:text-[#785fee] transition-colors focus:outline-none cursor-pointer ${currentTab === "profile" ? "text-[#785fee]" : ""}`}
                id="nav-profile-btn"
                title={`Logado como ${user.name}`}
              >
                <User className="h-4.5 w-4.5" />
                <span className="hidden sm:inline font-mono text-[11px] truncate max-w-[100px]">{user.name.split(" ")[0]}</span>
              </button>

              <button
                onClick={onLogout}
                className="flex items-center justify-center p-1.5 text-[#c9c4d7]/50 hover:text-red-400 hover:bg-red-500/10 rounded transition-all cursor-pointer"
                title="Sair da Rede"
                id="nav-logout-btn"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
