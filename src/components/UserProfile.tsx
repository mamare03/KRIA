import React from "react";
import { User, ShieldAlert, BadgeCheck, FileCheck, Brain, Landmark, Fingerprint } from "lucide-react";
import { Certificate } from "../types";

interface UserProfileData {
  name: string;
  email: string;
  token: string;
}

interface UserProfileProps {
  certificates: Certificate[];
  onSelectCertificate: (cert: Certificate) => void;
  user: UserProfileData;
}

const mapClassType = (type: string) => {
  const map: { [key: string]: string } = {
    "ALL": "TODOS",
    "ORIGINAL_THOUGHT": "PENSAMENTO ORIGINAL",
    "CONCEPTUAL_SHIFT": "MUDANÇA CONCEITUAL",
    "COGNITIVE_RESONANCE": "RESSONÂNCIA COGNITIVA",
    "HEURISTIC_DIVERGENCE": "DIVERGÊNCIA HEURÍSTICA",
    "TRANSCENDENTAL_AESTHETIC": "ESTÉTICA TRANSCENDENTAL",
    "CONCEPTUAL_DIVERGENCE": "DIVERGÊNCIA CONCEITUAL"
  };
  return map[type] || type;
};

export default function UserProfile({ certificates, onSelectCertificate, user }: UserProfileProps) {
  // Filter ideas owned by current user
  const userCerts = certificates.filter(
    cert => cert.userEmail === user.email
  ); 
  const totalVerifiedIdeas = userCerts.length;
  
  // Calculate combined metrics
  const avgScore = userCerts.length > 0 
    ? Math.floor(userCerts.reduce((p, c) => p + c.humanScore, 0) / userCerts.length)
    : 98;

  // Visual custom ID
  const creatorId = `AUTOR-HUMANO-${user.name.replace(/[^a-zA-Z]/g, "").substring(0, 6).toUpperCase()}`;

  return (
    <div className="w-full max-w-4xl mx-auto flex flex-col items-start gap-8">
      
      {/* Title */}
      <div className="w-full text-left">
        <h2 className="font-serif text-3xl font-semibold uppercase tracking-wider text-white">
          Perfil de Validação Humana
        </h2>
        <p className="font-sans text-sm text-[#c9c4d7]/60 mt-2">
          Gerencie suas chaves biométricas de autoria, revise teses enviadas ao registro de autoria humana e monitore seu índice de originalidade criativa.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 w-full text-left">
        
        {/* Left Side: Avatar & Biometric status checklist */}
        <div className="flex flex-col gap-6 w-full">
          
          {/* Main User Card */}
          <div className="bg-[#1c1a23] border border-white/5 p-6 text-center relative overflow-hidden">
            <div className="texture-overlay"></div>
            
            <div className="mx-auto w-20 h-20 rounded-full bg-[#785fee]/10 border border-[#785fee]/30 flex items-center justify-center mb-4 text-[#785fee] relative">
              <User className="h-10 w-10" />
              <BadgeCheck className="h-6 w-6 text-[#4edea3] absolute -bottom-1 -right-1 bg-[#14121b] rounded-full" />
            </div>

            <h3 className="font-serif text-lg font-semibold text-white truncate px-1">
              {user.name}
            </h3>
            <p className="font-mono text-[10px] text-[#785fee] mt-0.5 uppercase tracking-widest">
              {creatorId}
            </p>
            <p className="font-mono text-[10px] text-[#c9c4d7]/40 mt-1 truncate px-1">
              {user.email}
            </p>

            <div className="h-px w-full bg-white/5 my-6"></div>

            {/* Quick stats list */}
            <div className="grid grid-cols-2 gap-4">
              <div className="text-left">
                <span className="font-mono text-[9px] text-[#c9c4d7]/40 uppercase tracking-wider block">IDEIAS INTEGRADAS</span>
                <span className="text-xl font-serif text-white font-bold">{totalVerifiedIdeas}</span>
              </div>
              <div className="text-left">
                <span className="font-mono text-[9px] text-[#c9c4d7]/40 uppercase tracking-wider block font-light">MÉDIA DE AUTORIA</span>
                <span className="text-xl font-serif text-[#4edea3] font-bold">{avgScore}%</span>
              </div>
            </div>
          </div>

          {/* Biometrics checklist credentials */}
          <div className="bg-[#1c1a23] border border-white/5 p-6">
            <h4 className="font-serif text-sm font-semibold text-white uppercase tracking-wider mb-4 border-b border-white/5 pb-2 flex items-center gap-2">
              <Fingerprint className="h-4 w-4 text-[#ffb598]" />
              Sensores de Registro
            </h4>
            <div className="space-y-3.5">
              
              <div className="flex items-center justify-between text-xs">
                <span className="text-[#c9c4d7]/70 font-sans">1. Amostra de Retina</span>
                <span className="bg-[#4edea3]/10 border border-[#4edea3]/20 text-[#4edea3] font-mono text-[9px] px-2 py-0.5 uppercase tracking-wider rounded-sm">Ativo</span>
              </div>

              <div className="flex items-center justify-between text-xs">
                <span className="text-[#c9c4d7]/70 font-sans">2. Cadência de Digitação</span>
                <span className="bg-[#4edea3]/10 border border-[#4edea3]/20 text-[#4edea3] font-mono text-[9px] px-2 py-0.5 uppercase tracking-wider rounded-sm">Ativo</span>
              </div>

              <div className="flex items-center justify-between text-xs">
                <span className="text-[#c9c4d7]/70 font-sans">3. Latência Neurológica</span>
                <span className="bg-[#785fee]/15 border border-[#785fee]/30 text-[#785fee] font-mono text-[9px] px-2 py-0.5 uppercase tracking-wider rounded-sm">Calibrado</span>
              </div>

              <div className="flex items-center justify-between text-xs">
                <span className="text-[#c9c4d7]/70 font-sans">4. Sincronia ORCID</span>
                <span className="bg-[#4edea3]/10 border border-[#4edea3]/20 text-[#4edea3] font-mono text-[9px] px-2 py-0.5 uppercase tracking-wider rounded-sm">Conectado</span>
              </div>

            </div>
          </div>

        </div>

        {/* Right Side list of verified ideas */}
        <div className="lg:col-span-2 flex flex-col gap-6 w-full">
          
          <div className="bg-[#1c1a23] border border-white/5 p-6 w-full relative overflow-hidden">
            <div className="texture-overlay"></div>
            
            <h3 className="font-serif text-sm font-semibold text-white uppercase tracking-wider mb-4 border-b border-white/5 pb-3">
              Seus Certificados Registrados ({userCerts.length})
            </h3>

            {userCerts.length === 0 ? (
              <div className="py-12 text-center text-[#c9c4d7]/40">
                <ShieldAlert className="h-8 w-8 text-[#ffb598] mx-auto mb-3" />
                <p className="font-serif text-sm">Nenhum certificado registrado ainda por você.</p>
                <p className="font-sans text-xs mt-1">Vá até o painel "Registrar Ideia" para gerar seu primeiro certificado simbólico!</p>
              </div>
            ) : (
              <div className="space-y-4">
                {userCerts.map((cert) => (
                  <div
                    key={cert.id}
                    onClick={() => onSelectCertificate(cert)}
                    className="bg-[#14121b] hover:bg-[#14121b]/80 border border-white/5 hover:border-[#785fee]/30 p-4 rounded flex justify-between items-center cursor-pointer transition-all hover:translate-x-1"
                  >
                    <div className="flex gap-4 items-center min-w-0">
                      <div className="h-10 w-10 shrink-0 bg-[#785fee]/5 border border-[#785fee]/10 flex items-center justify-center text-[#785fee]">
                        <FileCheck className="h-5 w-5" />
                      </div>
                      <div className="min-w-0 text-left">
                        <h4 className="font-serif text-sm font-medium text-white truncate pr-2">
                          {cert.title}
                        </h4>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="font-mono text-[9px] text-[#c9c4d7]/30">
                            {cert.id}
                          </span>
                          <span className="font-mono text-[9px] text-[#ffb598] uppercase">
                            {mapClassType(cert.classType)}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-4 shrink-0">
                      <div className="text-right">
                        <span className="font-mono text-[10px] text-[#c9c4d7]/40 block uppercase">AUTORIA</span>
                        <span className="font-mono text-xs font-bold text-[#4edea3]">{cert.humanScore}%</span>
                      </div>
                      <span className="text-[#785fee] text-xs font-mono">Ver →</span>
                    </div>

                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Academic / Proof of Existence blockchain integration schema */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full">
            <div className="bg-[#1c1a23] border border-white/5 p-5">
              <h5 className="font-serif text-sm font-semibold text-white mb-2 flex items-center gap-1.5">
                <Brain className="h-4 w-4 text-[#785fee]" />
                Cognição Autêntica
              </h5>
              <p className="font-sans text-[11px] text-[#c9c4d7]/60 leading-relaxed">
                Suas submessões de ideias são analisadas contra mais de 80 milhões de fontes eletrônicas. O desvio mecânico avalia a probabilidade de autômatos estarem gerando o texto base, garantindo a sua prioridade intelectual legítima em fóruns de fomento à inovação humana pura.
              </p>
            </div>

            <div className="bg-[#1c1a23] border border-white/5 p-5">
              <h5 className="font-serif text-sm font-semibold text-white mb-2 flex items-center gap-1.5">
                <Landmark className="h-4 w-4 text-[#ffb598]" />
                Respeito Institucional
              </h5>
              <p className="font-sans text-[11px] text-[#c9c4d7]/60 leading-relaxed">
                Nossos certificados fornecem carimbos de tempo e hashes válidos que servem como prova jurídica de existência (Proof-of-Existence) antes do registro formal de patentes ou copyrights clássicos. Proteção descentralizada e imutável.
              </p>
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}
