import React, { useState, useEffect } from "react";
import { Certificate } from "../types";
import { ShieldCheck, ArrowRight, Eye, Cpu, Database, Fingerprint, RefreshCw } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface UserProfileData {
  name: string;
  email: string;
  token: string;
}

interface WizardRegisterProps {
  user: UserProfileData;
  onSuccess: (newCert: Certificate) => void;
}

const STEPS = [
  "Iniciando Mapeador Cognitivo Humano...",
  "Analisando métricas de cadência semântica e vocabulário...",
  "Testando contra padrões e jargões recorrentes de bots/LLMs...",
  "Correlacionando referências híbridas multidisciplinares...",
  "Sincronizando transações no livro-razão no bloco de âncora provisório...",
  "Mapeando sinais biológicos simulados e finalizando autenticação..."
];

export default function WizardRegister({ user, onSuccess }: WizardRegisterProps) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [problem, setProblem] = useState("");
  const [howEmerged, setHowEmerged] = useState("");
  const [whyHuman, setWhyHuman] = useState("");
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [progress, setProgress] = useState(0);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isSubmitting) {
      interval = setInterval(() => {
        setProgress((prev) => {
          if (prev >= 100) {
            clearInterval(interval);
            return 100;
          }
          const increment = Math.floor(Math.random() * 8) + 4;
          const nextProgress = Math.min(prev + increment, 100);
          
          // Speed scale to progress step indexes
          const stepIdx = Math.floor((nextProgress / 100) * STEPS.length);
          if (stepIdx < STEPS.length) {
            setCurrentStepIndex(stepIdx);
          }
          return nextProgress;
        });
      }, 150);
    } else {
      setProgress(0);
      setCurrentStepIndex(0);
    }
    return () => clearInterval(interval);
  }, [isSubmitting]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim() || !problem.trim() || !howEmerged.trim() || !whyHuman.trim()) {
      setErrorMsg("Todos os 5 campos sobre sua ideia humana são totalmente obrigatórios.");
      return;
    }
    setErrorMsg("");
    setIsSubmitting(true);

    try {
      const response = await fetch("/api/certificates/evaluate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          title, 
          author: user.name, 
          description,
          problem,
          howEmerged,
          whyHuman,
          userEmail: user.email
        })
      });

      if (!response.ok) {
        throw new Error("Falha ao se conectar com o validador.");
      }

      const registeredCert = await response.json();
      
      // Hold briefly to showcase the full beautiful progress bar and console logs
      setTimeout(() => {
        setIsSubmitting(false);
        onSuccess(registeredCert);
      }, 2500);

    } catch (error) {
      console.error(error);
      setErrorMsg("Ocorreu um erro no servidor de avaliação. Tente novamente em instantes.");
      setIsSubmitting(false);
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto">
      
      {/* Official Government Coat of Arms Symbol Stylized */}
      <div className="text-center mb-8 flex flex-col items-center">
        <div className="h-10 w-10 border border-white/10 bg-white/[0.03] rounded-full flex items-center justify-center mb-4 text-[#ffb598]">
          <ShieldCheck className="h-5 w-5" />
        </div>
        <span className="font-mono text-[9px] uppercase tracking-[0.25em] text-[#ffb598]/80 leading-relaxed font-bold">
          República Federativa • Preservação Cognitiva
        </span>
        <h2 className="font-serif text-2xl md:text-3xl font-black uppercase tracking-[0.08em] text-[#e6e0ed] mt-1.5 leading-tight">
          Registro Permanente de Pensamento Original
        </h2>
        <p className="font-sans text-xs text-[#c9c4d7]/50 mt-2 max-w-lg mx-auto leading-relaxed">
          Preencha o formulário eletrônico oficial do Departamento de Preservação Cognitiva para avaliação heurística de soberania criativa contra automação robótica.
        </p>
      </div>

      <AnimatePresence mode="wait">
        {!isSubmitting ? (
          /* REGISTRY INPUT FORM */
          <motion.div
            key="input-form"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            className="bg-[#1c1a23] border border-white/[0.04] p-8 relative overflow-hidden rounded shadow-2xl"
          >
            <div className="texture-overlay"></div>

            {errorMsg && (
              <div className="bg-red-500/10 border border-red-500/20 text-[#ffb4ab] p-4 text-xs font-mono mb-6 flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-red-400 rotate-180" />
                {errorMsg}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6 text-left">
              
              {/* Logged-in authority registry identity */}
              <div className="flex flex-col sm:flex-row justify-between gap-4 items-start sm:items-center bg-[#14121b] border border-white/5 rounded px-4 py-3.5 mb-4">
                <div className="flex flex-col">
                  <span className="font-mono text-[9px] text-[#785fee]/85 uppercase tracking-widest font-bold">REQUERENTE IDENTIFICADO</span>
                  <span className="text-sm font-sans font-medium text-white">{user.name}</span>
                </div>
                <div className="text-left sm:text-right flex flex-col">
                  <span className="font-mono text-[9px] text-[#c9c4d7]/40 uppercase tracking-widest font-bold">NEXO COGNITIVO INTEGRADO</span>
                  <span className="font-mono text-xs text-[#ffb598] font-semibold">{user.email}</span>
                </div>
              </div>

              {/* ETAPA 1 */}
              <div className="flex flex-col gap-2 p-5 border border-white/5 bg-white/[0.01] rounded">
                <div className="flex items-center gap-2 mb-1.5 font-mono text-xs">
                  <span className="bg-[#785fee]/10 text-[#c9beff] px-2 py-0.5 font-bold uppercase tracking-widest rounded-sm text-[8px] border border-[#785fee]/15">
                    ETAPA 01
                  </span>
                  <span className="text-[#c9c4d7]/70 font-semibold uppercase tracking-wider text-[10px]">
                    Registro da Ideia
                  </span>
                </div>
                <label className="font-sans text-xs text-[#c9c4d7]/80 leading-relaxed font-semibold">
                  Como sua criação deve ser identificada nos arquivos permanentes do KRIA?
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Ex: Emaranhamento Quântico na Síntese Artística Neural ou Banco de Sementes Autônomo para Desertos"
                  className="w-full bg-[#14121b] border border-white/10 hover:border-white/20 focus:border-[#785fee] px-3 py-3 text-sm text-white focus:outline-none transition-colors font-sans placeholder:text-[#c9c4d7]/20 rounded mt-1"
                  id="input-title"
                  required
                />
              </div>

              {/* ETAPA 2 */}
              <div className="flex flex-col gap-2 p-5 border border-white/5 bg-white/[0.01] rounded">
                <div className="flex items-center gap-2 mb-1.5 font-mono text-xs">
                  <span className="bg-[#785fee]/10 text-[#c9beff] px-2 py-0.5 font-bold uppercase tracking-widest rounded-sm text-[8px] border border-[#785fee]/15">
                    ETAPA 02
                  </span>
                  <span className="text-[#c9c4d7]/70 font-semibold uppercase tracking-wider text-[10px]">
                    Declaração da Ideia
                  </span>
                </div>
                <label className="font-sans text-xs text-[#c9c4d7]/80 leading-relaxed font-semibold">
                  Descreva sua criação da forma mais fiel possível.
                </label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={4}
                  placeholder="Forneça o detalhamento conceitual amplo e o núcleo lógico da inovação intelectual orgânica concebida ou proposta..."
                  className="w-full bg-[#14121b] border border-white/10 hover:border-white/20 focus:border-[#785fee] p-3 text-sm text-white focus:outline-none transition-all font-sans leading-relaxed placeholder:text-[#c9c4d7]/20 rounded mt-1"
                  id="input-description"
                  required
                ></textarea>
              </div>

              {/* ETAPA 3 */}
              <div className="flex flex-col gap-2 p-5 border border-white/5 bg-white/[0.01] rounded">
                <div className="flex items-center gap-2 mb-1.5 font-mono text-xs">
                  <span className="bg-[#785fee]/10 text-[#c9beff] px-2 py-0.5 font-bold uppercase tracking-widest rounded-sm text-[8px] border border-[#785fee]/15">
                    ETAPA 03
                  </span>
                  <span className="text-[#c9c4d7]/70 font-semibold uppercase tracking-wider text-[10px]">
                    Origem Cognitiva
                  </span>
                </div>
                <label className="font-sans text-xs text-[#c9c4d7]/80 leading-relaxed font-semibold">
                  Qual experiência, observação ou incômodo fez essa ideia surgir?
                </label>
                <textarea
                  value={problem}
                  onChange={(e) => setProblem(e.target.value)}
                  rows={3}
                  placeholder="Identifique o desencadeador real, lacuna existencial no ecossistema ou desafio prático que instigou a ideação humana original..."
                  className="w-full bg-[#14121b] border border-white/10 hover:border-white/20 focus:border-[#785fee] p-3 text-sm text-white focus:outline-none transition-all font-sans leading-relaxed placeholder:text-[#c9c4d7]/20 rounded mt-1"
                  id="input-problem"
                  required
                ></textarea>
              </div>

              {/* ETAPA 4 */}
              <div className="flex flex-col gap-2 p-5 border border-white/5 bg-white/[0.01] rounded">
                <div className="flex items-center gap-2 mb-1.5 font-mono text-xs">
                  <span className="bg-[#785fee]/10 text-[#c9beff] px-2 py-0.5 font-bold uppercase tracking-widest rounded-sm text-[8px] border border-[#785fee]/15">
                    ETAPA 04
                  </span>
                  <span className="text-[#c9c4d7]/70 font-semibold uppercase tracking-wider text-[10px]">
                    Hipótese
                  </span>
                </div>
                <label className="font-sans text-xs text-[#c9c4d7]/80 leading-relaxed font-semibold">
                  Qual foi o primeiro "E se..." que deu início a essa ideia?
                </label>
                <textarea
                  value={howEmerged}
                  onChange={(e) => setHowEmerged(e.target.value)}
                  rows={3}
                  placeholder="Defina a conjectura lógica primordial, o disparo reflexivo inicial ou a correlação que deu o norte criativo para a tese..."
                  className="w-full bg-[#14121b] border border-white/10 hover:border-white/20 focus:border-[#785fee] p-3 text-sm text-white focus:outline-none transition-all font-sans leading-relaxed placeholder:text-[#c9c4d7]/20 rounded mt-1"
                  id="input-how-emerged"
                  required
                ></textarea>
              </div>

              {/* ETAPA 5 */}
              <div className="flex flex-col gap-2 p-5 border border-white/5 bg-white/[0.01] rounded">
                <div className="flex items-center gap-2 mb-1.5 font-mono text-xs">
                  <span className="bg-[#785fee]/10 text-[#c9beff] px-2 py-0.5 font-bold uppercase tracking-widest rounded-sm text-[8px] border border-[#785fee]/15">
                    ETAPA 05
                  </span>
                  <span className="text-[#c9c4d7]/70 font-semibold uppercase tracking-wider text-[10px]">
                    Preservação da Essência
                  </span>
                </div>
                <label className="font-sans text-xs text-[#c9c4d7]/80 leading-relaxed font-semibold">
                  Que parte dessa criação você nunca gostaria que fosse perdida?
                </label>
                <textarea
                  value={whyHuman}
                  onChange={(e) => setWhyHuman(e.target.value)}
                  rows={3}
                  placeholder="Destaque as memórias afetivas, os desvios estéticos humanos, as imperfeições ou a sensibilidade subjetiva que impedem a automação robótica do conceito..."
                  className="w-full bg-[#14121b] border border-white/10 hover:border-white/20 focus:border-[#785fee] p-3 text-sm text-white focus:outline-none transition-all font-sans leading-relaxed placeholder:text-[#c9c4d7]/20 rounded mt-1"
                  id="input-why-human"
                  required
                ></textarea>
              </div>

              <div className="pt-4">
                <button
                  type="submit"
                  className="w-full bg-[#785fee] hover:bg-[#8d77f1] text-white py-4 text-xs font-semibold uppercase tracking-wider transition-colors duration-300 flex items-center justify-center gap-2 select-none cursor-pointer rounded"
                  id="btn-submit-verification"
                >
                  <Cpu className="h-4 w-4 animate-pulse" />
                  Protocolar Requerimento e Submeter à Heurística
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>

            </form>
          </motion.div>
        ) : (
          /* CRYPTOGRAPHIC SCANNING SCREEN */
          <motion.div
            key="scanning-screen"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            className="bg-[#14121b] border border-[#785fee]/30 p-8 rounded shadow-2xl relative overflow-hidden"
          >
            <div className="absolute inset-0 bg-[#785fee]/2 pointer-events-none"></div>

            {/* Pulsing Scanner Radar */}
            <div className="flex flex-col items-center py-8">
              <div className="relative w-24 h-24 mb-8 flex items-center justify-center">
                <div className="absolute inset-0 rounded-full border border-[#785fee]/50 animate-ping opacity-75"></div>
                <div className="absolute inset-2 rounded-full border-2 border-dashed border-[#ffb598]/30 animate-spin"></div>
                <div className="absolute inset-4 rounded-full bg-[#1c1a23] flex items-center justify-center">
                  <Fingerprint className="h-8 w-8 text-[#ffb598] animate-pulse" />
                </div>
              </div>

              {/* Progress counter */}
              <div className="font-mono text-4xl text-white font-bold mb-1">
                {progress}%
              </div>
              <div className="font-mono text-[10px] text-[#ffb598]/80 tracking-widest uppercase mb-10">
                AVALIANDO SINAIS HUMANOS
              </div>

              {/* Complete stylized progress bar */}
              <div className="w-full bg-white/5 h-1 border border-white/10 mb-8 overflow-hidden">
                <motion.div 
                  className="bg-gradient-to-r from-[#785fee] to-[#ffb598] h-full"
                  style={{ width: `${progress}%` }}
                ></motion.div>
              </div>

              {/* Console logs mimicking AI checking */}
              <div className="w-full bg-[#0a090e] border border-white/5 p-4 rounded font-mono text-left text-[11px] leading-relaxed max-h-48 overflow-y-auto">
                <div className="text-white h-5 mb-1 text-[10px] text-[#785fee]/80 border-b border-white/5 pb-1 uppercase tracking-widest flex items-center justify-between">
                  <span>Validador Forense v4.0</span>
                  <RefreshCw className="h-3 w-3 animate-spin text-[#785fee]" />
                </div>
                <div className="space-y-1.5 h-36 overflow-y-auto pt-2 scrollbar-none">
                  {STEPS.map((step, idx) => {
                    if (idx <= currentStepIndex) {
                      return (
                        <div key={idx} className="flex gap-2 text-[#c9c4d7]/70">
                          <span className={`${idx === currentStepIndex ? "text-[#4edea3]" : "text-[#785fee]"}`}>
                            {idx === currentStepIndex ? "▶" : "✓"}
                          </span>
                          <span>{step}</span>
                        </div>
                      );
                    }
                    return null;
                  })}
                  {progress < 100 && (
                    <div className="flex gap-2 text-white/30 animate-pulse">
                      <span>▶</span>
                      <span>Processando dados biométricos ocultos...</span>
                    </div>
                  )}
                </div>
              </div>

            </div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
