import React, { useState, useEffect } from "react";
import { ShieldCheck, Fingerprint, Cpu, ArrowRight, Award, Lock, Mail, User, ShieldAlert } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface AuthScreenProps {
  onLoginSuccess: (userData: { name: string; email: string; token: string }) => void;
}

export default function AuthScreen({ onLoginSuccess }: AuthScreenProps) {
  const [isRegistering, setIsRegistering] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  // Secure cross-frame postMessage listener to handle successful federal OIDC authentication
  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      const origin = event.origin;
      // Accept requests from development/deployment run.app sandboxes or localhost
      if (!origin.endsWith(".run.app") && !origin.includes("localhost")) {
        return;
      }

      const { data } = event;
      if (data && data.type === "OAUTH_AUTH_SUCCESS" && data.token) {
        setIsLoading(true);
        console.log("OIDC Success event intercepted. Verifying session on KRIA...");
        
        // Finalize secure authentication query
        fetch("/api/auth/me", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${data.token}`
          }
        })
          .then((res) => {
            if (!res.ok) throw new Error("Could not authenticate OIDC session tokens.");
            return res.json();
          })
          .then((userData) => {
            console.log("OIDC Authentication successfully sealed! welcome: " + userData.name);
            onLoginSuccess(userData);
          })
          .catch((err: any) => {
            console.error(err);
            setErrorMsg("Falha na validação de autoria governamental.");
          })
          .finally(() => {
            setIsLoading(false);
          });
      }
    };

    window.addEventListener("message", handleMessage);
    return () => window.removeEventListener("message", handleMessage);
  }, [onLoginSuccess]);

  // Triggers PKCE flow in centered popping browser window
  const handleGovBrLogin = () => {
    setErrorMsg("");
    const width = 640;
    const height = 780;
    const left = window.screenX + (window.outerWidth - width) / 2;
    const top = window.screenY + (window.outerHeight - height) / 2;

    const popup = window.open(
      "/api/auth/govbr/login",
      "govbr_oauth_popup",
      `width=${width},height=${height},left=${left},top=${top},status=no,resizable=yes,scrollbars=yes`
    );

    if (!popup) {
      setErrorMsg("O seu navegador bloqueou o terminal de assinatura. Ative pop-ups para fazer Login com o gov.br.");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");

    if (!email.trim() || !password.trim()) {
      setErrorMsg("E-mail e senha são obrigatórios.");
      return;
    }

    if (isRegistering && !name.trim()) {
      setErrorMsg("Nome completo ou pseudônimo de autoria é obrigatório.");
      return;
    }

    setIsLoading(true);
    const endpoint = isRegistering ? "/api/auth/register" : "/api/auth/login";
    const payload = isRegistering ? { email, password, name } : { email, password };

    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Ocorreu um erro na autenticação forense.");
      }

      onLoginSuccess(data);
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || "Erro de conexão com o terminal de segurança.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0c0a11] text-[#e6e0ed] flex flex-col justify-center items-center px-4 relative overflow-hidden select-none">
      {/* Decorative cyber grids in backdrop */}
      <div className="absolute inset-0 bg-[#785fee]/1 pointer-events-none"></div>
      <div className="absolute top-20 left-10 w-96 h-96 bg-[#785fee]/5 rounded-full filter blur-[120px] pointer-events-none"></div>
      <div className="absolute bottom-20 right-10 w-96 h-96 bg-[#ffb598]/3 rounded-full filter blur-[150px] pointer-events-none"></div>

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="w-full max-w-md bg-[#14121b] border border-white/5 p-8 md:p-10 relative overflow-hidden shadow-2xl rounded-none"
      >
        <div className="texture-overlay"></div>

        {/* Top-Right spec angle markers */}
        <div className="absolute top-0 right-0 w-8 h-8 border-t border-r border-[#785fee]/30"></div>
        <div className="absolute bottom-0 left-0 w-8 h-8 border-b border-l border-[#ffb598]/20"></div>

        {/* Brand Header */}
        <div className="flex flex-col items-center text-center mb-8">
          <div className="relative w-16 h-16 mb-4 flex items-center justify-center">
            <div className="absolute inset-0 rounded-full border border-[#785fee]/30 animate-spin opacity-55"></div>
            <div className="absolute inset-2 rounded-full border border-dashed border-[#ffb598]/20"></div>
            <Award className="h-7 w-7 text-[#785fee]" />
          </div>
          <h1 className="font-serif text-3xl font-semibold tracking-widest text-white uppercase animate-fade-in">
            KRIA
          </h1>
          <p className="font-sans text-xs text-[#c9c4d7]/50 mt-2 max-w-xs uppercase tracking-widest">
            CERTIFICADOR DE AUTORES COGNITIVOS
          </p>
        </div>

        {/* Form Messages */}
        {errorMsg && (
          <div className="mb-6 bg-red-500/10 border border-red-500/20 text-[#ffb4ab] p-3 text-xs font-mono flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-red-400 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Auth form input fields */}
        <form onSubmit={handleSubmit} className="space-y-5 text-left">
          
          <AnimatePresence mode="wait">
            {isRegistering && (
              <motion.div
                key="name-field"
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.2 }}
                className="flex flex-col gap-1.5"
              >
                <label className="font-mono text-[9px] text-[#c9c4d7]/40 uppercase tracking-widest flex items-center gap-1">
                  <User className="h-3 w-3 text-[#785fee]" />
                  Nome Completo / Pseudônimo
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ex: Dra. Elara Vance"
                  className="w-full bg-[#1c1a23] border border-white/5 focus:border-[#785fee] px-3.5 py-2.5 text-sm text-white focus:outline-none transition-all placeholder:text-[#c9c4d7]/15"
                  required={isRegistering}
                  id="auth-name-input"
                />
              </motion.div>
            )}
          </AnimatePresence>

          <div className="flex flex-col gap-1.5">
            <label className="font-mono text-[9px] text-[#c9c4d7]/40 uppercase tracking-widest flex items-center gap-1">
              <Mail className="h-3 w-3 text-[#785fee]" />
              E-mail do Nexo Criativo
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="elara@example.com"
              className="w-full bg-[#1c1a23] border border-white/5 focus:border-[#785fee] px-3.5 py-2.5 text-sm text-white focus:outline-none transition-all placeholder:text-[#c9c4d7]/15"
              required
              id="auth-email-input"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="font-mono text-[9px] text-[#c9c4d7]/40 uppercase tracking-widest flex items-center gap-1">
              <Lock className="h-3 w-3 text-[#785fee]" />
              Senha Secreta
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full bg-[#1c1a23] border border-white/5 focus:border-[#785fee] px-3.5 py-2.5 text-sm text-white focus:outline-none transition-all placeholder:text-[#c9c4d7]/15"
              required
              id="auth-password-input"
            />
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-[#785fee] hover:bg-[#8d77f1] disabled:opacity-50 text-white font-sans text-xs font-semibold uppercase tracking-widest py-3.5 mt-2 flex items-center justify-center gap-2 transition-colors cursor-pointer"
            id="auth-submit-btn"
          >
            {isLoading ? (
              <>
                <Cpu className="h-4 w-4 animate-spin text-white" />
                <span>Verificando DNA Digital...</span>
              </>
            ) : (
              <>
                <span>{isRegistering ? "Criar Cadastro" : "Autenticar Acesso"}</span>
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </button>

        </form>

        {/* OAuth Dividers & Gov.br Authentication Portal */}
        <div className="my-6 flex items-center gap-2 justify-center">
          <span className="h-px bg-white/5 flex-grow"></span>
          <span className="font-mono text-[9px] text-[#c9c4d7]/20 uppercase tracking-widest">OU</span>
          <span className="h-px bg-white/5 flex-grow"></span>
        </div>

        <button
          type="button"
          onClick={handleGovBrLogin}
          disabled={isLoading}
          className="w-full bg-white hover:bg-gray-100 text-[#003366] font-sans text-xs font-bold uppercase tracking-widest py-3.5 border border-white/10 flex items-center justify-center gap-2.5 transition-colors cursor-pointer"
          id="govbr-login-btn"
        >
          {/* Svg Gov.br vector shield */}
          <svg className="h-4.5 w-4.5 text-[#003366]" fill="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
            <path d="M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4zm-1 15.5l-3.5-3.5 1.41-1.41L11 13.67l4.09-4.09 1.41 1.41L11 16.5z"/>
          </svg>
          <span>Entrar com GOV.BR</span>
        </button>

        {/* Toggle Switch Button */}
        <div className="mt-8 pt-6 border-t border-white/5 text-center flex flex-col gap-3">
          <p className="font-sans text-xs text-[#c9c4d7]/40">
            {isRegistering ? "Já possui uma assinatura de autoria?" : "Ainda não registrou sua assinatura de DNA?"}
          </p>
          <button
            onClick={() => {
              setIsRegistering(!isRegistering);
              setErrorMsg("");
            }}
            className="text-white hover:text-[#785fee] font-mono text-[10px] uppercase tracking-widest transition-colors focus:outline-none cursor-pointer"
            id="auth-toggle-btn"
          >
            {isRegistering ? "← Retornar para Autenticação" : "Criar Novo Registro →"}
          </button>
        </div>

      </motion.div>

      <div className="mt-8 max-w-xs text-center">
        <p className="font-mono text-[9px] text-[#c9c4d7]/30 uppercase tracking-widest leading-loose">
          🛡️ KRIA assegura que as suas ideias são validadas de forma imutável contra plágio mecânico algorítmico.
        </p>
      </div>
    </div>
  );
}

