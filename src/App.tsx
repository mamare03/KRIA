import React, { useState, useEffect } from "react";
import { Certificate } from "./types";
import TopNavBar from "./components/TopNavBar";
import CertificatesGallery from "./components/CertificatesGallery";
import CertificateDocument from "./components/CertificateDocument";
import WizardRegister from "./components/WizardRegister";
import CommunityFeed from "./components/CommunityFeed";
import UserProfile from "./components/UserProfile";
import AuthScreen from "./components/AuthScreen";
import { ShieldAlert, Award, Globe, Loader2, ArrowLeft, RefreshCw, X, Check, Copy } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface UserProfileData {
  name: string;
  email: string;
  token: string;
}

export default function App() {
  const [user, setUser] = useState<UserProfileData | null>(null);
  const [currentTab, setCurrentTab] = useState<string>("certificates");
  
  // Scoped to target user ("Meus Certificados")
  const [certificates, setCertificates] = useState<Certificate[]>([]);
  // Global Community certificates ("Galeria Pública")
  const [publicCerts, setPublicCerts] = useState<Certificate[]>([]);
  
  const [selectedCertificate, setSelectedCertificate] = useState<Certificate | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isLoadingPublic, setIsLoadingPublic] = useState<boolean>(false);
  const [apiStatus, setApiStatus] = useState<{ count: number; active: boolean }>({ count: 3, active: true });
  const [shareModalCert, setShareModalCert] = useState<Certificate | null>(null);
  const [isCopied, setIsCopied] = useState<boolean>(false);

  // Validate session token on mount
  useEffect(() => {
    const token = localStorage.getItem("hc_session_token");
    if (token) {
      verifyExistingSession(token);
    } else {
      setIsLoading(false);
    }
  }, []);

  const verifyExistingSession = async (token: string) => {
    try {
      const response = await fetch("/api/auth/me", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        }
      });
      if (response.ok) {
        const data = await response.json();
        setUser(data);
        await fetchUserAndGlobalData(data.email);
      } else {
        localStorage.removeItem("hc_session_token");
        setIsLoading(false);
      }
    } catch (err) {
      console.error("Session verification exception:", err);
      setIsLoading(false);
    }
  };

  const fetchUserAndGlobalData = async (email: string) => {
    try {
      setIsLoading(true);
      // Fetch certificates scoped to logged-in user email
      const userRes = await fetch(`/api/certificates?userEmail=${encodeURIComponent(email)}`);
      if (userRes.ok) {
        const userData = await userRes.json();
        setCertificates(userData);
        setApiStatus({ count: userData.length, active: true });
        
        // Auto-select first certificate
        if (userData.length > 0) {
          setSelectedCertificate(userData[0]);
        } else {
          setSelectedCertificate(null);
        }
      }

      // Pre-load global feed certificates as well
      const globalRes = await fetch("/api/certificates");
      if (globalRes.ok) {
        const globalData = await globalRes.json();
        setPublicCerts(globalData);
      }
    } catch (error) {
      console.error("Failed to load KRIA ledger databases:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchUserCertificatesOnly = async (email: string) => {
    try {
      const userRes = await fetch(`/api/certificates?userEmail=${encodeURIComponent(email)}`);
      if (userRes.ok) {
        const userData = await userRes.json();
        setCertificates(userData);
        setApiStatus({ count: userData.length, active: true });
      }
    } catch (err) {
      console.error("Could not fetch user certificates:", err);
    }
  };

  const fetchGlobalFeedOnly = async () => {
    try {
      setIsLoadingPublic(true);
      const globalRes = await fetch("/api/certificates");
      if (globalRes.ok) {
        const globalData = await globalRes.json();
        setPublicCerts(globalData);
      }
    } catch (err) {
      console.error("Could not fetch public community certificates:", err);
    } finally {
      setIsLoadingPublic(false);
    }
  };

  const handleLoginSuccess = async (userData: UserProfileData) => {
    localStorage.setItem("hc_session_token", userData.token);
    setUser(userData);
    await fetchUserAndGlobalData(userData.email);
  };

  const handleLogout = () => {
    localStorage.removeItem("hc_session_token");
    setUser(null);
    setCertificates([]);
    setPublicCerts([]);
    setSelectedCertificate(null);
    setCurrentTab("certificates");
  };

  const handleRegisterSuccess = async (newCert: Certificate) => {
    // Add to private certificados list
    setCertificates(prev => [newCert, ...prev]);
    // Also include in community list
    setPublicCerts(prev => [newCert, ...prev]);
    
    setSelectedCertificate(newCert);
    setApiStatus(prev => ({ count: prev.count + 1, active: prev.active }));
    setCurrentTab("certificates");
  };

  const handleShareClick = (cert: Certificate) => {
    setShareModalCert(cert);
    setIsCopied(false);
  };

  const copyShareLink = () => {
    if (!shareModalCert) return;
    const shareUrl = `${window.location.origin}/verify/${shareModalCert.id}`;
    navigator.clipboard.writeText(shareUrl);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2500);
  };

  const handleToggleVisibility = async (certId: string, visible: boolean) => {
    const res = await fetch(`/api/certificates/${certId}/visibility`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ publicVisible: visible })
    });

    if (!res.ok) {
      throw new Error("Falha ao atualizar visibilidade.");
    }

    const data = await res.json();
    const updatedCert = data.certificate;

    // 1. Update certificates list (Meus Certificados)
    setCertificates(prev => prev.map(c => c.id === certId ? { ...c, publicVisible: visible } : c));

    // 2. Update selectedCertificate if it's the one modified
    if (selectedCertificate && selectedCertificate.id === certId) {
      setSelectedCertificate(prev => prev ? { ...prev, publicVisible: visible } : null);
    }

    // 3. Update publicCerts (Galeria Pública)
    if (visible) {
      // Add or update in public list
      setPublicCerts(prev => {
        const exists = prev.some(c => c.id === certId);
        if (exists) {
          return prev.map(c => c.id === certId ? { ...c, publicVisible: visible } : c);
        } else {
          const baseCert = certificates.find(c => c.id === certId);
          if (baseCert) {
            return [{ ...baseCert, publicVisible: visible }, ...prev];
          }
          if (updatedCert) {
            return [{ ...updatedCert, publicVisible: true }, ...prev];
          }
          return prev;
        }
      });
    } else {
      // Remove from public list
      setPublicCerts(prev => prev.filter(c => c.id !== certId));
    }
  };

  // Safe footer links implementation
  const footerLinks = [
    { title: "Manual de Autoria", href: "#autoria" },
    { title: "Manifesto da Criatividade Humana", href: "#manifesto" },
    { title: "Protocolos de Verificação", href: "#protocolos" },
    { title: "Termos", href: "#termos" }
  ];

  // Route protection gate
  if (!user && !isLoading) {
    return <AuthScreen onLoginSuccess={handleLoginSuccess} />;
  }

  return (
    <div className="bg-[#14121b] text-[#e6e0ed] min-h-screen flex flex-col font-sans select-none overflow-x-hidden antialiased">
      
      {/* HEADER NAV WITH LOGOUT */}
      <TopNavBar 
        currentTab={currentTab} 
        user={user}
        onLogout={handleLogout}
        onChangeTab={async (tab) => {
          setCurrentTab(tab);
          // If viewing certificates page and no selected certificate, set the first one
          if (tab === "certificates" && certificates.length > 0 && !selectedCertificate) {
            setSelectedCertificate(certificates[0]);
          }
          // If viewing gallery, trigger sync
          if (tab === "gallery") {
            await fetchGlobalFeedOnly();
          }
          // If viewing certificates, sync user certs
          if (tab === "certificates" && user) {
            await fetchUserCertificatesOnly(user.email);
          }
        }} 
        apiStatus={{
          ...apiStatus,
          count: certificates.filter(c => c.publicVisible !== false).length
        }}
      />

      {/* DETAILED CONTENT AREA */}
      <main className="flex-grow py-12 px-6 md:px-12 max-w-7xl mx-auto w-full flex flex-col items-center">
        
        {/* Loading overlay spinner */}
        {isLoading ? (
          <div className="flex-grow flex flex-col items-center justify-center py-24 gap-4">
            <Loader2 className="h-8 w-8 text-[#785fee] animate-spin" />
            <p className="font-mono text-xs text-[#c9c4d7]/50 uppercase tracking-widest animate-pulse">
              Autenticando sensores e sincronizando livro-razão local...
            </p>
          </div>
        ) : (
          <div className="w-full flex flex-col items-center">
            
            {/* VIEW WRAPPER FOR CERTIFICATES TAB */}
            {currentTab === "certificates" && (
              <div className="w-full">
                
                {/* Master Details Split view pattern */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start w-full">
                  
                  {/* Left Column: Explorer list (Takes 4 cols) */}
                  <div className="lg:col-span-4 flex flex-col gap-6 text-left">
                    <div className="flex justify-between items-center bg-[#1c1a23] border border-white/5 px-4 py-3 h-12">
                      <span className="font-mono text-[10px] text-[#c9c4d7]/40 uppercase tracking-widest flex items-center gap-1.5">
                        <Award className="h-3.5 w-3.5 text-[#785fee]" />
                        Meus Certificados
                      </span>
                      <button 
                        onClick={() => user && fetchUserCertificatesOnly(user.email)}
                        className="text-[#c9c4d7]/40 hover:text-[#785fee] transition-colors cursor-pointer"
                        title="Atualizar lista"
                      >
                        <RefreshCw className="h-3 w-3" />
                      </button>
                    </div>

                    <div className="space-y-3 max-h-[750px] overflow-y-auto pr-1">
                      {certificates.length === 0 ? (
                        <div className="border border-white/5 border-dashed p-8 text-center text-[#c9c4d7]/30">
                          <p className="font-serif text-sm">Nenhum certificado registrado ainda.</p>
                          <p className="font-sans text-[11px] mt-1">Sua mente aguarda seu primeiro manifesto cognitivo.</p>
                        </div>
                      ) : (
                        certificates.map((cert) => {
                          const isSelected = selectedCertificate?.id === cert.id;
                          return (
                            <div
                              key={cert.id}
                              onClick={() => setSelectedCertificate(cert)}
                              className={`p-4 border text-left cursor-pointer transition-all ${
                                isSelected
                                  ? "bg-[#1c1a23] border-[#785fee] shadow-lg"
                                  : "bg-[#1c1a23]/40 border-white/5 hover:border-white/10"
                              }`}
                            >
                              <span className="font-mono text-[9px] text-[#c9c4d7]/40">
                                {cert.id}
                              </span>
                              <h4 className="font-serif text-[13px] font-semibold text-white truncate my-1">
                                {cert.title}
                              </h4>
                              <div className="flex justify-between items-center mt-2.5 text-[9px] font-mono text-[#c9c4d7]/40">
                                <span className="truncate max-w-[130px]">Por {cert.author}</span>
                                <span className="text-[#4edea3] font-bold">HUMANO: {cert.humanScore}%</span>
                              </div>
                            </div>
                          );
                        })
                      )}
                    </div>

                    <div className="pt-4 border-t border-white/5">
                      <button
                        onClick={() => setCurrentTab("register")}
                        className="w-full bg-[#1c1a23] hover:bg-[#1c1a23]/80 border border-dashed border-[#785fee]/30 text-[#785fee] hover:text-[#c9beff] py-3 text-xs font-mono uppercase tracking-wider transition-all cursor-pointer"
                        id="btn-register-new-card"
                      >
                        + Registrar Nova Ideia
                      </button>
                    </div>
                  </div>

                  {/* Right Column: High Fidelity active preview (Takes 8 cols) */}
                  <div className="lg:col-span-8 w-full">
                    {selectedCertificate ? (
                      <CertificateDocument 
                        certificate={selectedCertificate} 
                        onShare={handleShareClick}
                        onToggleVisibility={handleToggleVisibility}
                      />
                    ) : (
                      <div className="border border-white/5 bg-[#1c1a23]/20 py-32 px-12 text-center text-[#c9c4d7]/30">
                        <Award className="h-10 w-10 text-[#785fee] mx-auto mb-4 opacity-55 animate-pulse" />
                        <h4 className="font-serif text-base font-semibold text-white mb-1">
                          Nenhum certificado carregado
                        </h4>
                        <p className="font-sans text-xs">
                          Selecione um certificado no painel lateral esquerdo para visualizar os relatórios e selos forenses.
                        </p>
                      </div>
                    )}
                  </div>

                </div>

              </div>
            )}

            {/* VIEW WRAPPER FOR REGISTER TAB */}
            {currentTab === "register" && user && (
              <div className="w-full">
                <WizardRegister user={user} onSuccess={handleRegisterSuccess} />
              </div>
            )}

            {/* VIEW WRAPPER FOR GALLERY TAB */}
            {currentTab === "gallery" && (
              <div className="w-full">
                {isLoadingPublic ? (
                  <div className="flex flex-col items-center justify-center py-24 gap-4">
                    <Loader2 className="h-8 w-8 text-[#785fee] animate-spin" />
                    <p className="font-mono text-xs text-[#c9c4d7]/50 uppercase tracking-widest animate-pulse">
                      Sincronizando Galeria com nós descentralizados...
                    </p>
                  </div>
                ) : (
                  <CommunityFeed 
                    certificates={publicCerts} 
                    onSelect={(cert) => {
                      setSelectedCertificate(cert);
                      setCurrentTab("certificates");
                    }} 
                  />
                )}
              </div>
            )}

            {/* VIEW WRAPPER FOR USER PROFILE TAB */}
            {currentTab === "profile" && user && (
              <div className="w-full">
                <UserProfile 
                  certificates={certificates} 
                  user={user}
                  onSelectCertificate={(cert) => {
                    setSelectedCertificate(cert);
                    setCurrentTab("certificates");
                  }} 
                />
              </div>
            )}

          </div>
        )}

      </main>

      {/* FOOTER AREA */}
      <footer className="bg-[#0c0a11] border-t border-white/5 mt-24">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 px-6 md:px-12 py-12 max-w-7xl mx-auto text-left">
          <div className="flex flex-col gap-3">
            <div className="font-serif text-lg font-bold text-white uppercase tracking-wider">
              KRIA
            </div>
            <div className="text-[#c9c4d7]/40 font-mono text-[10px] leading-relaxed">
              © {new Date().getFullYear()} KRIA Ledger. Todos os direitos reservados.<br />
              Salvaguardando a fagulha inimitável da autoria e criatividade humana.
            </div>
          </div>

          <div className="flex flex-wrap md:justify-end gap-x-6 gap-y-3 font-mono text-[10px]">
            {footerLinks.map((link) => (
              <a
                key={link.title}
                href={link.href}
                className="text-[#c9c4d7]/50 hover:text-[#785fee] transition-colors"
              >
                {link.title}
              </a>
            ))}
          </div>
        </div>
      </footer>

      {/* SHARE MODAL BOX (Glassmorphic Popup) */}
      <AnimatePresence>
        {shareModalCert && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Backdrop layer */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShareModalCert(null)}
              className="absolute inset-0 bg-[#0c0a11]/80 backdrop-blur-sm"
            ></motion.div>

            {/* Card Content container */}
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-[#1c1a23] border border-[#785fee]/35 p-6 rounded shadow-2xl relative max-w-md w-full z-10 text-left"
            >
              <button
                onClick={() => setShareModalCert(null)}
                className="absolute top-4 right-4 text-[#c9c4d7]/40 hover:text-white"
              >
                <X className="h-4.5 w-4.5" />
              </button>

              <h3 className="font-serif text-lg font-bold text-white mb-2 uppercase tracking-wide">
                Compartilhar Iniciativa
              </h3>
              <p className="font-sans text-xs text-[#c9c4d7]/60 leading-relaxed mb-6">
                Espalhe a prova física e autenticação criptográfica da sua ideia para redes sociais e portfólios corporativos acadêmicos.
              </p>

              {/* Static visual representation of certificate inside share layout */}
              <div className="bg-[#14121b] border border-white/5 p-4 rounded mb-6 text-left">
                <span className="font-mono text-[8px] text-[#ffb598] tracking-widest block uppercase mb-1">
                  {shareModalCert.classType}
                </span>
                <h4 className="font-serif text-sm font-semibold text-white truncate">
                  {shareModalCert.title}
                </h4>
                <p className="font-mono text-[9px] text-[#c9c4d7]/40 leading-tight mt-0.5">
                  Por {shareModalCert.author}
                </p>
              </div>

              {/* Copy input bar */}
              <div className="flex gap-2">
                <input
                  type="text"
                  readOnly
                  value={`${window.location.origin}/verify/${shareModalCert.id}`}
                  className="flex-grow bg-[#14121b] border border-white/10 p-3.5 text-[11px] font-mono text-[#785fee] rounded focus:outline-none select-all"
                />
                <button
                  onClick={copyShareLink}
                  className="bg-[#785fee] hover:bg-[#8d77f1] text-white px-5 rounded text-xs font-semibold uppercase flex items-center justify-center gap-1.5 transition-colors"
                  id="btn-copy-share-url"
                >
                  {isCopied ? (
                    <>
                      <Check className="h-3.5 w-3.5" />
                      <span>Copiado!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      <span>Copiar</span>
                    </>
                  )}
                </button>
              </div>

            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
