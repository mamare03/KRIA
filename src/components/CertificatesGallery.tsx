import React, { useState } from "react";
import { Certificate } from "../types";
import { Search, SlidersHorizontal, Award, Sparkles, BookOpen, AlertTriangle } from "lucide-react";
import { motion } from "motion/react";

interface CertificatesGalleryProps {
  certificates: Certificate[];
  onSelect: (cert: Certificate) => void;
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

export default function CertificatesGallery({ certificates, onSelect }: CertificatesGalleryProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedClass, setSelectedClass] = useState("ALL");

  // Extract classes
  const classes = ["ALL", ...Array.from(new Set(certificates.map(c => c.classType)))];

  const filtered = certificates.filter(cert => {
    const matchesSearch = 
      cert.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      cert.author.toLowerCase().includes(searchQuery.toLowerCase()) ||
      cert.description.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesClass = selectedClass === "ALL" || cert.classType === selectedClass;

    return matchesSearch && matchesClass;
  });

  return (
    <div className="w-full max-w-5xl mx-auto flex flex-col">
      
      {/* Banner / Header statistics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
        <div className="bg-[#1c1a23] border border-white/5 p-6 text-left relative overflow-hidden">
          <div className="texture-overlay"></div>
          <p className="font-mono text-[9px] text-[#c9c4d7]/40 uppercase tracking-widest mb-1">
            Certificados Ativos
          </p>
          <div className="text-3xl font-serif text-[#785fee] font-bold">
            {certificates.length}
          </div>
          <div className="text-[11px] text-[#c9c4d7]/50 mt-2 font-mono flex items-center gap-1">
            <Award className="h-3 w-3 text-[#785fee]" />
            Chaves Criptográficas Seladas
          </div>
        </div>

        <div className="bg-[#1c1a23] border border-white/5 p-6 text-left relative overflow-hidden">
          <div className="texture-overlay"></div>
          <p className="font-mono text-[9px] text-[#c9c4d7]/40 uppercase tracking-widest mb-1">
            Placar Humano Médio
          </p>
          <div className="text-3xl font-serif text-[#4edea3] font-bold">
            {certificates.length > 0 
              ? Math.floor(certificates.reduce((sum, c) => sum + c.humanScore, 0) / certificates.length)
              : 0}%
          </div>
          <div className="text-[11px] text-[#c9c4d7]/50 mt-2 font-mono flex items-center gap-1">
            <Sparkles className="h-3 w-3 text-[#4edea3]" />
            Divergência Autômata Crítica
          </div>
        </div>

        <div className="bg-[#1c1a23] border border-white/5 p-6 text-left relative overflow-hidden">
          <div className="texture-overlay"></div>
          <p className="font-mono text-[9px] text-[#c9c4d7]/40 uppercase tracking-widest mb-1">
            Validação da Rede
          </p>
          <div className="text-3xl font-serif text-[#ffb598] font-bold">
            142 Nodes
          </div>
          <div className="text-[11px] text-[#c9c4d7]/50 mt-2 font-mono flex items-center gap-1">
            <BookOpen className="h-3 w-3 text-[#ffb598]" />
            Regra de Bloco Sincronizado
          </div>
        </div>
      </div>

      {/* Filter and Search Box Controls */}
      <div className="flex flex-col md:flex-row gap-4 mb-8 justify-between items-center bg-[#1c1a23]/60 border border-white/5 p-4 rounded">
        
        {/* Search */}
        <div className="relative w-full md:w-80">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Buscar tese, autor ou descrição..."
            className="w-full bg-[#14121b] border border-white/10 hover:border-white/15 focus:border-[#785fee] pl-10 pr-4 py-2.5 text-xs text-white placeholder:text-[#c9c4d7]/30 focus:outline-none focus:ring-0 transition-all font-sans"
            id="search-certificates-input"
          />
          <Search className="absolute left-3.5 top-3 h-4 w-4 text-[#c9c4d7]/40" />
        </div>

        {/* Classes Tabs */}
        <div className="flex flex-wrap items-center gap-1.5 w-full md:w-auto">
          <span className="font-mono text-[9px] text-[#c9c4d7]/40 uppercase mr-2 flex items-center gap-1">
            <SlidersHorizontal className="h-3 w-3" />
            Classificar:
          </span>
          {classes.map(cl => (
            <button
              key={cl}
              onClick={() => setSelectedClass(cl)}
              className={`px-3 py-1.5 text-[10px] font-mono tracking-wider transition-all border ${
                selectedClass === cl
                  ? "bg-[#785fee] text-white border-[#785fee]"
                  : "bg-transparent text-[#c9c4d7]/50 border-white/5 hover:border-white/10 hover:text-white"
              }`}
            >
              {cl === "ALL" ? "TODOS" : mapClassType(cl)}
            </button>
          ))}
        </div>

      </div>

      {/* Grid of Cards */}
      {filtered.length === 0 ? (
        <div className="border border-white/5 bg-[#1c1a23]/30 p-16 text-center text-[#c9c4d7]/40 max-w-md mx-auto w-full">
          <AlertTriangle className="h-8 w-8 text-[#ffb598] mx-auto mb-4" />
          <h4 className="font-serif text-sm font-semibold text-white mb-1">
            Nenhum certificado localizado
          </h4>
          <p className="font-sans text-xs">
            Experimente mudar os parâmetros ou buscar por termos mais simples.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map(cert => (
            <div
              key={cert.id}
              onClick={() => onSelect(cert)}
              className="bg-[#1c1a23] hover:bg-[#1f1d27] border border-white/5 hover:border-[#785fee]/30 p-6 flex flex-col text-left justify-between cursor-pointer group hover:-translate-y-1 transition-all duration-300 relative overflow-hidden"
              style={{ minHeight: "260px" }}
            >
              <div className="texture-overlay"></div>
              
              {/* Card Header tag */}
              <div className="flex justify-between items-start mb-4">
                <span className="font-mono text-[9px] text-[#c9c4d7]/30">
                  {cert.id}
                </span>
                <span className="font-mono text-[9px] text-[#ffb598] tracking-wider uppercase bg-[#ffb598]/5 border border-[#ffb598]/10 px-2 py-0.5">
                  {mapClassType(cert.classType)}
                </span>
              </div>

              {/* Title & Author */}
              <div className="mt-2 flex-grow">
                <h3 className="font-serif text-base font-semibold text-[#e6e0ed] group-hover:text-[#785fee] transition-colors leading-snug line-clamp-2">
                  {cert.title}
                </h3>
                <p className="font-mono text-[10px] text-[#c9c4d7]/50 mt-1">
                  Por {cert.author}
                </p>
                <p className="font-sans text-xs text-[#c9c4d7]/60 mt-4 leading-relaxed line-clamp-3">
                  {cert.description}
                </p>
              </div>

              {/* Footer Meta metrics */}
              <div className="mt-6 pt-4 border-t border-white/5 flex justify-between items-center text-[10px] font-mono text-[#c9c4d7]/40">
                <span>{cert.issuedDate}</span>
                <span className="text-[#4edea3] flex items-center gap-1">
                  HUMANO: <span className="font-bold">{cert.humanScore}%</span>
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

    </div>
  );
}
