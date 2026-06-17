import React from "react";
import { Certificate } from "../types";
import { Shield, Activity, Share2, CornerDownRight } from "lucide-react";

interface CommunityFeedProps {
  certificates: Certificate[];
  onSelect: (cert: Certificate) => void;
}

export default function CommunityFeed({ certificates, onSelect }: CommunityFeedProps) {
  return (
    <div className="w-full max-w-4xl mx-auto flex flex-col items-start gap-8">
      
      {/* Title */}
      <div className="w-full text-left">
        <h2 className="font-serif text-3xl font-semibold uppercase tracking-wider text-white">
          Galeria Pública de Autoria
        </h2>
        <p className="font-sans text-sm text-[#c9c4d7]/60 mt-2">
          Acompanhe o fluxo em tempo real de ideias registradas e analisadas criptograficamente por nosso protocolo de inteligência de autoria humana.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 w-full text-left">
        
        {/* Left column: Feed */}
        <div className="lg:col-span-2 flex flex-col gap-6 w-full">
          {certificates.map((cert) => {
            return (
              <div
                key={cert.id}
                onClick={() => onSelect(cert)}
                className="bg-[#1c1a23] border border-white/5 p-6 hover:border-[#785fee]/20 transition-all cursor-pointer group relative overflow-hidden"
              >
                <div className="texture-overlay"></div>

                {/* Registry header info */}
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/5 pb-3 mb-4 text-[10px] font-mono text-[#c9c4d7]/40">
                  <span className="flex items-center gap-1">
                    <Shield className="h-3.5 w-3.5 text-[#4edea3]" />
                    HASH: <span className="text-white font-semibold truncate max-w-[120px]">{cert.hashDigest}</span>
                  </span>
                  <span>{cert.issuedDate}</span>
                </div>

                {/* Main description section */}
                <h3 className="font-serif text-lg font-semibold text-white group-hover:text-[#785fee] transition-colors leading-snug">
                  {cert.title}
                </h3>
                <p className="font-mono text-[10px] text-[#785fee] mt-1 mb-3">
                  Autor: {cert.author}
                </p>
                <p className="font-sans text-xs text-[#c9c4d7]/70 leading-relaxed italic border-l border-[#ffb598]/30 pl-4 my-4">
                  "{cert.description}"
                </p>

                {/* Core forensic synthesis snippet */}
                <div className="bg-[#14121b] border border-white/5 p-3 rounded text-[11px] text-[#c9c4d7]/80 flex gap-2 leading-relaxed">
                  <CornerDownRight className="h-4 w-4 text-[#ffb598] shrink-0 mt-0.5" />
                  <span>
                    <strong>Descrição da Ideia:</strong> {cert.summary}
                  </span>
                </div>

                {/* Footer and reaction elements */}
                <div className="mt-6 pt-4 border-t border-white/5 flex justify-between items-center">
                  <div className="flex items-center gap-4">
                    <span className="font-mono text-[9px] text-[#4edea3] bg-[#4edea3]/5 border border-[#4edea3]/10 px-2 py-0.5 tracking-wider rounded-sm">
                      AFINIDADE COGNITIVA: {cert.humanScore}%
                    </span>
                  </div>

                  <span className="font-mono text-[10px] text-[#c9c4d7]/40 group-hover:text-[#e6e0ed] transition-colors flex items-center gap-1">
                    Ver Certificado →
                  </span>
                </div>

              </div>
            );
          })}
        </div>

        {/* Right side check status indicators */}
        <div className="flex flex-col gap-6 w-full">
          
          <div className="bg-[#1c1a23] border border-white/5 p-6 relative overflow-hidden">
            <div className="texture-overlay"></div>
            <h4 className="font-serif text-sm font-semibold text-white uppercase tracking-wider mb-4 flex items-center gap-1.5 border-b border-white/5 pb-2">
              <Activity className="h-4 w-4 text-[#785fee]" />
              Validação de Registro
            </h4>
            <div className="space-y-4 font-mono text-[11px]">
              <div className="p-3 bg-[#14121b] border border-white/5 rounded">
                <p className="text-[#c9c4d7]/40">BLOCO ATUAL</p>
                <p className="text-white font-bold text-sm">Bloco #16.402.119</p>
              </div>

              <div className="p-3 bg-[#14121b] border border-white/5 rounded">
                <p className="text-[#c9c4d7]/40">SINAL DE TRANSMISSÃO</p>
                <p className="text-[#4edea3] font-semibold flex items-center gap-1.5">
                  <span className="relative flex h-2 w-2">
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-[#4edea3]"></span>
                  </span>
                  Estável (Verificação Ativa)
                </p>
              </div>

              <div className="p-3 bg-[#14121b] border border-white/5 rounded">
                <p className="text-[#c9c4d7]/40">VALIDADOR DA PLATAFORMA</p>
                <p className="text-[#785fee] font-semibold">Autenticador Chefe v4</p>
              </div>
            </div>
          </div>

          <div className="bg-[#1c1a23]/60 border border-white/5 p-6">
            <h4 className="font-serif text-sm font-semibold text-[#ffb598] uppercase tracking-wider mb-2 flex items-center gap-1.5">
              Protocolos de Defesa
            </h4>
            <p className="font-sans text-xs text-[#c9c4d7]/60 leading-relaxed mb-4">
              Cada transação submetida passa pelo crivo hermético de nossa IA local baseada nos modelos Google Gemini. A tese é rejeitada se contiver indícios explícitos de autômatos ou repetições semânticas prévias sem profundidade crítica.
            </p>
            <div className="p-4 border border-[#ffb598]/20 bg-[#ffb598]/3 text-[10px] font-mono text-[#ffb598]/80 leading-relaxed">
              ATENÇÃO: Tentativas de larping sistêmico ou simulações robóticas sem alma receberão score abaixo de 70% e serão excluídas da galeria de autoria.
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}
