import React, { useState } from "react";
import { Certificate } from "../types";
import { ShieldCheck, Fingerprint, Download, Share2, Copy, Check, Info, FileText, Cpu, Compass } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface CertificateDocumentProps {
  certificate: Certificate;
  onShare: (cert: Certificate) => void;
  onToggleVisibility?: (certId: string, visible: boolean) => Promise<void>;
}

export default function CertificateDocument({ certificate, onShare, onToggleVisibility }: CertificateDocumentProps) {
  const [copiedHash, setCopiedHash] = useState(false);
  const [activeTab, setActiveTab] = useState<"document" | "forensics">("document");
  const [showNotification, setShowNotification] = useState("");
  const [isDownloadingPdf, setIsDownloadingPdf] = useState(false);
  const [isUpdatingVisibility, setIsUpdatingVisibility] = useState(false);

  const handleCopyHash = () => {
    navigator.clipboard.writeText(certificate.hashDigest);
    setCopiedHash(true);
    triggerNotification("Hash Digest copiado para a área de transferência!");
    setTimeout(() => setCopiedHash(false), 2000);
  };

  const triggerNotification = (msg: string) => {
    setShowNotification(msg);
    setTimeout(() => setShowNotification(""), 3000);
  };

  const jsPDF = null as any;

  const generateDirectPdf = (cert: Certificate) => {
    try {
      const pdf = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: "a4"
      });

      const pageWidth = pdf.internal.pageSize.getWidth(); // A4 is 210mm
      const pageHeight = pdf.internal.pageSize.getHeight(); // A4 is 297mm

      // Outer margin background filling
      pdf.setFillColor(18, 16, 26); // Hex #12101a
      pdf.rect(0, 0, pageWidth, pageHeight, "F");

      // Draw aesthetic elegant double-borders
      pdf.setDrawColor(201, 190, 255); // Hex #c9beff
      pdf.setLineWidth(0.4);
      pdf.rect(6, 6, pageWidth - 12, pageHeight - 12);

      pdf.setDrawColor(120, 95, 238); // Hex #785fee
      pdf.setLineWidth(0.8);
      pdf.rect(9, 9, pageWidth - 18, pageHeight - 18);

      // 1. Crest & Federal Headers (Y: 15 to 35)
      const crestX = pageWidth / 2;
      pdf.setDrawColor(201, 190, 255, 0.4);
      pdf.setLineWidth(0.3);
      pdf.circle(crestX, 18, 5);
      pdf.setDrawColor(120, 95, 238, 0.6);
      pdf.circle(crestX, 18, 6.5);
      
      pdf.setTextColor(255, 181, 152); // #ffb598
      pdf.setFont("courier", "bold");
      pdf.setFontSize(6.5);
      pdf.text("REPÚBLICA FEDERATIVA DE PRESERVAÇÃO COGNITIVA", crestX, 29, { align: "center" });

      pdf.setTextColor(201, 196, 215); // #c9c4d7
      pdf.setFont("helvetica", "normal");
      pdf.setFontSize(6);
      pdf.text("MINISTÉRIO DA AUTORIA ORGANIZADA & CIDADANIA DIGITAL", crestX, 33, { align: "center" });

      pdf.setTextColor(230, 224, 237); // #e6e0ed
      pdf.setFont("serif", "bold");
      pdf.setFontSize(16);
      pdf.text("KRIA - Certificado de Autoria Humana", crestX, 42, { align: "center" });

      // Fine divider line
      pdf.setDrawColor(120, 95, 238, 0.4);
      pdf.setLineWidth(0.4);
      pdf.line(pageWidth / 2 - 30, 46, pageWidth / 2 + 30, 46);

      // 2. Registry Information Banner (Y: 50 to 62)
      // Subtle background box for meta cards
      pdf.setFillColor(25, 22, 35); // lighter slate background
      pdf.rect(14, 50, pageWidth - 28, 12, "F");
      pdf.setDrawColor(255, 255, 255, 0.05);
      pdf.rect(14, 50, pageWidth - 28, 12, "S");

      // Grid text inside the metadata banner
      pdf.setFont("courier", "bold");
      pdf.setFontSize(6);
      pdf.setTextColor(201, 196, 215);
      
      pdf.text("ID DE REGISTRO", 24, 54);
      pdf.setTextColor(201, 190, 255);
      pdf.setFontSize(7.5);
      pdf.text(cert.id, 24, 59);

      pdf.setFont("courier", "bold");
      pdf.setFontSize(6);
      pdf.setTextColor(201, 196, 215);
      pdf.text("DATA DE EMISSÃO", 124, 54);
      pdf.setTextColor(255, 255, 255);
      pdf.setFontSize(7.5);
      pdf.text(cert.issuedDate, 124, 59);

      // Simple divider lines
      pdf.setDrawColor(255, 255, 255, 0.05);
      pdf.line(pageWidth / 2, 51, pageWidth / 2, 61);

      // 3. Formal Certification Statement (Y: 68 to 82)
      pdf.setFont("helvetica", "oblique");
      pdf.setFontSize(9);
      pdf.setTextColor(201, 196, 215);
      
      const certificationStmt = `O Registro de Criatividade Humana certifica que ${cert.author} é o(a) autor(a) humano(a) verificado(a) e criador(a) original do conceito registrado.`;
      const stmtLines = pdf.splitTextToSize(certificationStmt, pageWidth - 40);
      pdf.text(stmtLines, pageWidth / 2, 70, { align: "center" });

      // 4. Registered Idea Title (Y: 82 to 98)
      pdf.setFont("courier", "bold");
      pdf.setFontSize(6.5);
      pdf.setTextColor(120, 95, 238);
      pdf.text("TÍTULO DO CONCEITO REGISTRADO", pageWidth / 2, 83, { align: "center" });

      pdf.setFont("serif", "bolditalic");
      pdf.setFontSize(14);
      pdf.setTextColor(230, 224, 237);
      pdf.text(`"${cert.title}"`, pageWidth / 2, 90, { align: "center" });

      // 5. Idea Description (Y: 98 to 135)
      // Subtle container card for idea description
      pdf.setFillColor(20, 18, 28);
      pdf.rect(14, 96, pageWidth - 28, 32, "F");
      pdf.setDrawColor(120, 95, 238, 0.2);
      pdf.rect(14, 96, pageWidth - 28, 32, "S");
      // Accent purple bar on the left
      pdf.setFillColor(120, 95, 238);
      pdf.rect(14, 96, 1.2, 32, "F");

      pdf.setFont("courier", "bold");
      pdf.setFontSize(6);
      pdf.setTextColor(120, 95, 238);
      pdf.text("CONCEITO DOCUMENTADO", 18, 101);

      pdf.setFont("helvetica", "normal");
      pdf.setFontSize(8);
      pdf.setTextColor(180, 175, 195);
      const descLines = pdf.splitTextToSize(cert.description, pageWidth - 36);
      pdf.text(descLines, 18, 106);

      // 6. Human Creativity Analysis section with institutional language (Y: 133 to 155)
      pdf.setFillColor(25, 20, 30);
      pdf.rect(14, 133, pageWidth - 28, 20, "F");
      pdf.setDrawColor(255, 181, 152, 0.25);
      pdf.rect(14, 133, pageWidth - 28, 20, "S");

      pdf.setFont("courier", "bold");
      pdf.setFontSize(6.5);
      pdf.setTextColor(255, 181, 152); // #ffb598
      pdf.text("ANÁLISE HEURÍSTICA DE CRIATIVIDADE HUMANA", 18, 138);

      pdf.setFont("helvetica", "normal");
      pdf.setFontSize(7.5);
      pdf.setTextColor(201, 196, 215);
      const analysisText = "Sob a Lei nº 14.850/2085, o conceito exibe latência semântica e desvios metacognitivos significativos, qualificando-o como uma criação intelectual orgânica imune à automatização robótica. Analisado e auditado sob a supervisão criptográfica do sistema Chief Authenticator.";
      const analysisLines = pdf.splitTextToSize(analysisText, pageWidth - 36);
      pdf.text(analysisLines, 18, 143);

      // 7, 8, 9, 11: Score de Autoria Humana, Fingerprint seal / Gov box, Signature Section (Y: 160 to 220)
      const leftColX = 14;
      const midColX = 90;
      const rightColX = 146;
      const tripleY = 160;

      // Left column: Score de Autoria Humana Panel (Formerly Future Society Status)
      pdf.setFillColor(20, 18, 28);
      pdf.rect(leftColX, tripleY, 52, 48, "F");
      pdf.setDrawColor(255, 255, 255, 0.05);
      pdf.rect(leftColX, tripleY, 52, 48, "S");

      pdf.setFont("courier", "bold");
      pdf.setFontSize(6);
      pdf.setTextColor(255, 181, 152); // gold
      pdf.text("SCORE DE AUTORIA HUMANA", leftColX + 4, tripleY + 5);
      pdf.setDrawColor(255, 255, 255, 0.1);
      pdf.line(leftColX + 4, tripleY + 7, leftColX + 48, tripleY + 7);

      // Big score text
      pdf.setFont("serif", "bold");
      pdf.setFontSize(22);
      pdf.setTextColor(78, 222, 163); // green #4edea3
      pdf.text(`${cert.humanScore}%`, leftColX + 4, tripleY + 16);

      pdf.setTextColor(201, 196, 215);
      pdf.setFont("courier", "normal");
      pdf.setFontSize(4.5);
      pdf.text("ÍNDICE DE ORIGINALIDADE", leftColX + 4, tripleY + 21);

      pdf.setDrawColor(255, 255, 255, 0.05);
      pdf.line(leftColX + 4, tripleY + 24, leftColX + 48, tripleY + 24);

      pdf.setFont("courier", "normal");
      pdf.setFontSize(5);
      pdf.text("MECANICIDADE:", leftColX + 4, tripleY + 29);
      pdf.setTextColor(255, 120, 120); // soft red
      pdf.setFont("courier", "bold");
      pdf.text("BAIXA", leftColX + 4, tripleY + 33);

      pdf.setTextColor(201, 196, 215);
      pdf.setFont("courier", "normal");
      pdf.text("DIVERGÊNCIA:", leftColX + 4, tripleY + 39);
      pdf.setTextColor(255, 255, 255);
      pdf.setFont("courier", "bold");
      pdf.text("MÍNIMA", leftColX + 4, tripleY + 43);

      // Mid column: Human Authenticity Seal & Government Authentication Block (Center)
      const sealX = midColX + 15;
      const sealY = tripleY + 20;
      pdf.setDrawColor(78, 222, 163, 0.5); // Green #4edea3
      pdf.setLineWidth(0.3);
      pdf.circle(sealX, sealY, 15);
      // Inner concentric rings to mimic elegant fingerprint/groove patterns with no text inside
      for (let r = 2.5; r <= 13.5; r += 2.5) {
        pdf.setDrawColor(78, 222, 163, 0.4 * (1 - r / 16));
        pdf.circle(sealX, sealY, r);
      }

      // Gov Block text below seal
      pdf.setFont("courier", "bold");
      pdf.setFontSize(5);
      pdf.setTextColor(78, 222, 163);
      pdf.text("\u2713 gov.br IDENTIDADE VERIFICADA", sealX, tripleY + 40, { align: "center" });
      pdf.setTextColor(201, 196, 215, 0.5);
      pdf.text("REGISTRO DE CRIATIVIDADE HUMANA", sealX, tripleY + 44, { align: "center" });
      pdf.text("DEPTº DE PRESERVAÇÃO COGNITIVA", sealX, tripleY + 47, { align: "center" });

      // Right column: Digital Signature Section
      // Stylized digital signature lines
      pdf.setDrawColor(201, 190, 255, 0.5);
      pdf.setLineWidth(0.3);
      // Let's draw an elegant signature path in PDF
      pdf.line(rightColX, tripleY + 30, rightColX + 50, tripleY + 30);
      pdf.setLineWidth(0.4);
      pdf.line(rightColX + 5, tripleY + 25, rightColX + 18, tripleY + 12);
      pdf.line(rightColX + 12, tripleY + 18, rightColX + 32, tripleY + 16);
      pdf.line(rightColX + 28, tripleY + 28, rightColX + 45, tripleY + 12);

      pdf.setTextColor(255, 255, 255);
      pdf.setFont("serif", "bold");
      pdf.setFontSize(8.5);
      pdf.text("Dr. Helena Soares", rightColX + 25, tripleY + 34, { align: "center" });

      pdf.setTextColor(201, 196, 215, 0.6);
      pdf.setFont("helvetica", "normal");
      pdf.setFontSize(6);
      pdf.text("Diretora do Departamento", rightColX + 25, tripleY + 38, { align: "center" });
      pdf.text("de Preservação Cognitiva", rightColX + 25, tripleY + 41, { align: "center" });

      // 10. Validation block (QR Code & Node verification) (Y: 220 to 255)
      pdf.setDrawColor(255, 255, 255, 0.05);
      pdf.line(14, 218, pageWidth - 14, 218);

      // QR Code Box Placeholder
      const qrOffset = 14;
      const qrY = 224;
      const qrSize = 14;
      pdf.setFillColor(20, 18, 28);
      pdf.rect(qrOffset, qrY, qrSize, qrSize, "F");
      pdf.setDrawColor(120, 95, 238, 0.5);
      pdf.rect(qrOffset, qrY, qrSize, qrSize, "S");
      // Inner squares
      pdf.setFillColor(120, 95, 238);
      pdf.rect(qrOffset + 1, qrY + 1, 3.5, 3.5, "F");
      pdf.rect(qrOffset + qrSize - 4.5, qrY + 1, 3.5, 3.5, "F");
      pdf.rect(qrOffset + 1, qrY + qrSize - 4.5, 3.5, 3.5, "F");
      // Dot pixels
      pdf.setFillColor(201, 196, 215);
      pdf.rect(qrOffset + 5.5, qrY + 5.5, 1.5, 1.5, "F");
      pdf.rect(qrOffset + 9, qrY + 6, 2.5, 1.5, "F");
      pdf.rect(qrOffset + 6, qrY + 9, 1.5, 2.5, "F");
      pdf.rect(qrOffset + 10, qrY + 10, 1.5, 1.5, "F");

      // Validation details texts
      pdf.setFont("courier", "bold");
      pdf.setFontSize(5.5);
      pdf.setTextColor(120, 95, 238);
      pdf.text("VALIDA\u00C7\u00C3O OFICIAL DO REGISTRO", 32, 228);

      pdf.setFont("courier", "normal");
      pdf.setFontSize(5);
      pdf.setTextColor(201, 196, 215, 0.7);
      pdf.text(`URL: https://kria.preservacao.gov.br/verify/${cert.id}`, 32, 232);
      
      pdf.text("NODE ID: ", 32, 236);
      pdf.setTextColor(255, 181, 152); // #ffb598
      pdf.setFont("courier", "bold");
      pdf.text("SYSTEM_NODE_09X", 42, 236);

      // 12. Legal Footer Centered (Y: 255 to 285)
      pdf.setFont("helvetica", "normal");
      pdf.setFontSize(6.5);
      pdf.setTextColor(201, 196, 215, 0.4);
      const legalFooterText = "Este certificado representa um registro digital permanente de autoria humana verificada sob o Protocolo de Registro KRIA.";
      pdf.text(legalFooterText, pageWidth / 2, 264, { align: "center" });

      // Save PDF file
      pdf.save(`KRIA_Oficial_${cert.id}.pdf`);
      triggerNotification("Certificado PDF exportado com sucesso!");
    } catch (err) {
      console.error("Direct PDF Error: ", err);
      triggerNotification("Erro ao processar PDF nativo. Baixando backups...");
      handleDownloadTxt();
    }
  };

  const handleDownloadPdf = async () => {
    setIsDownloadingPdf(true);
    triggerNotification("Gerando PDF oficial de alta resolução...");

    const originalElement = document.getElementById("certificate-canvas");
    if (!originalElement) {
      triggerNotification("Contêiner ausente. Gerando PDF estrutural direto...");
      generateDirectPdf(certificate);
      setIsDownloadingPdf(false);
      return;
    }

    try {
      // Get the exact raw HTML content of the certificate card as rendered in real time!
      const htmlContent = originalElement.outerHTML;

      // Make a POST request to Express server-side Puppeteer API
      const response = await fetch("/api/certificate/pdf", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          html: htmlContent,
          certificateId: certificate.id,
        }),
      });

      if (!response.ok) {
        throw new Error("HTTP error on certificate PDF endpoint");
      }

      // Convert the binary stream into browser-level blob
      const blob = await response.blob();
      const downloadUrl = URL.createObjectURL(blob);
      
      const link = document.createElement("a");
      link.href = downloadUrl;
      link.download = `KRIA_Oficial_${certificate.id}.pdf`;
      document.body.appendChild(link);
      link.click();
      
      // Clean up DOM objects
      document.body.removeChild(link);
      URL.revokeObjectURL(downloadUrl);

      triggerNotification("Certificado PDF exportado com sucesso!");
    } catch (error) {
      console.error("Puppeteer server export fell back on Direct PDF:", error);
      triggerNotification("Erro no servidor Puppeteer. Gerando PDF alternativo...");
      generateDirectPdf(certificate);
    } finally {
      setIsDownloadingPdf(false);
    }
  };

  const handleDownloadTxt = () => {
    const fileContent = `
============================================================
           CERTIFICADO DE AUTORIA HUMANA
============================================================
ID DE REGISTRO: ${certificate.id}
EMITIDO EM:     ${certificate.issuedDate}
TIPO DE CLASSE: ${certificate.classType}

ESTE DOCUMENTO CERTIFICA QUE
Autor(a):    ${certificate.author}

É O(A) AUTÊNTICO(A) CRIADOR(A) HUMANO(A) DE:
Obra/Ideia:  "${certificate.title}"

DESCRIÇÃO DO CONCEITO:
${certificate.description}

DESCRIÇÃO DA IDEIA:
${certificate.summary}

------------------------------------------------------------
MÉTRICAS DE SEGURANÇA E FORENSE COGNITIVA:
------------------------------------------------------------
Pontuação de Autoria Humana: ${certificate.humanScore}%
Status de Validação:        Seguro (Auditado por Chef Authenticator)
Âncora Temporal:            ${certificate.temporalAnchor}
Digest Criptográfico (SHA): ${certificate.hashDigest}

SINAIS BIOMÉTRICOS VERIFICADOS:
${certificate.biometricMatches.map((m) => `- ${m}`).join("\n")}

MARCADORES COGNITIVOS IDENTIFICADOS:
${certificate.cognitiveMarkers.map((m) => `- ${m}`).join("\n")}

============================================================
              REGISTRO CERTIFICADO POR KRIA
============================================================
`;
    const blob = new Blob([fileContent], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `KRIA_${certificate.id}.txt`;
    link.click();
    URL.revokeObjectURL(url);
    triggerNotification("Certificado salvo no portfólio (.txt)!");
  };

  return (
    <div className="w-full max-w-4xl mx-auto flex flex-col items-center">
      
      {/* Toast Notification */}
      <AnimatePresence>
        {showNotification && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed top-24 z-50 bg-[#785fee] text-white py-3 px-6 rounded shadow-xl border border-white/20 font-sans text-sm flex items-center gap-2"
          >
            <ShieldCheck className="h-4 w-4" />
            {showNotification}
          </motion.div>
        )}
      </AnimatePresence>

      {onToggleVisibility && (
        <div className="w-full bg-[#1c1a23]/60 border border-[#785fee]/10 p-4 mb-6 flex flex-row justify-between items-center gap-4 text-left rounded-sm">
          <div>
            <h5 className="font-sans text-xs font-semibold text-white flex items-center gap-2">
              <Compass className={`h-4 w-4 ${certificate.publicVisible !== false ? "text-[#4edea3]" : "text-[#ff6b6b]/80"}`} />
              Exibição Pública na Galeria Geral
            </h5>
            <p className="font-sans text-[11px] text-[#c9c4d7]/60 mt-1">
              {certificate.publicVisible !== false 
                ? "Esta ideia humana está visível para toda a rede na Galeria Pública." 
                : "Privado: ideia visível exclusivamente para você nesta tela pessoal."}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <span className="font-mono text-[9px] text-[#c9c4d7]/40 uppercase tracking-widest">
              {certificate.publicVisible !== false ? "Público" : "Privado"}
            </span>
            <button
              onClick={async () => {
                if (isUpdatingVisibility) return;
                setIsUpdatingVisibility(true);
                try {
                  const targetState = certificate.publicVisible === false; // toggle
                  await onToggleVisibility(certificate.id, targetState);
                  triggerNotification(targetState ? "Ideia compartilhada com a galeria pública!" : "Ideia definida como privada.");
                } catch (err) {
                  triggerNotification("Erro ao atualizar visibilidade.");
                } finally {
                  setIsUpdatingVisibility(false);
                }
              }}
              disabled={isUpdatingVisibility}
              className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                certificate.publicVisible !== false ? "bg-[#785fee]" : "bg-white/10"
              }`}
              title={certificate.publicVisible !== false ? "Tornar Privado" : "Tornar Público"}
            >
              <span
                className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                  certificate.publicVisible !== false ? "translate-x-4" : "translate-x-0"
                }`}
              />
            </button>
          </div>
        </div>
      )}

      {/* Mode Selector Tab (Document View vs. Forensics Laboratory Reports) */}
      <div className="flex gap-1 bg-[#1c1a23] border border-white/5 p-1 mb-8 self-end font-mono text-xs">
        <button
          onClick={() => setActiveTab("document")}
          className={`px-4 py-2 flex items-center gap-1.5 transition-all ${
            activeTab === "document"
              ? "bg-[#785fee] text-white font-medium"
              : "text-[#c9c4d7]/60 hover:text-[#e6e0ed]"
          }`}
        >
          <FileText className="h-3.5 w-3.5" />
          Certificado Físico
        </button>
        <button
          onClick={() => setActiveTab("forensics")}
          className={`px-4 py-2 flex items-center gap-1.5 transition-all ${
            activeTab === "forensics"
              ? "bg-[#785fee] text-white font-medium"
              : "text-[#c9c4d7]/60 hover:text-[#e6e0ed]"
          }`}
          id="btn-forensics-tab"
        >
          <Cpu className="h-3.5 w-3.5" />
          Análise de Risco Forense
        </button>
      </div>

      <AnimatePresence mode="wait">
        {activeTab === "document" ? (
          /* CERTIFICATE DOCUMENT VIEW */
          <motion.div
            key="document-view"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.4 }}
            className="w-full relative"
          >
            {/* Certificate Core Canvas wrapper */}
            <div id="certificate-canvas" className="certificate-border bg-[#12101a] py-12 px-6 md:py-16 md:px-12 flex flex-col items-center relative overflow-hidden min-h-[920px] watermark-bg select-none">
              <div className="texture-overlay"></div>

              {/* Precise Architectural Corner Accents */}
              <div className="absolute top-4 left-4 w-12 h-12 border-t border-l border-[#c9beff]/20"></div>
              <div className="absolute top-4 right-4 w-12 h-12 border-t border-r border-[#c9beff]/20"></div>
              <div className="absolute bottom-4 left-4 w-12 h-12 border-b border-l border-[#c9beff]/20"></div>
              <div className="absolute bottom-4 right-4 w-12 h-12 border-b border-r border-[#c9beff]/20"></div>

              {/* Dynamic Crest / Armas de Preservação Cognitiva */}
              <div className="flex justify-center mb-5 relative z-10">
                <svg className="h-14 w-14 text-[#c9beff] animate-[pulse_6s_ease-in-out_infinite]" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <circle cx="50" cy="50" r="45" stroke="currentColor" strokeWidth="1.2" strokeDasharray="3 3" />
                  <circle cx="50" cy="50" r="38" stroke="currentColor" strokeWidth="0.8" />
                  <polygon points="50,15 61,38 85,38 66,53 73,78 50,63 27,78 34,53 15,38 39,38" fill="currentColor" opacity="0.12" />
                  <path d="M50,22 L50,78 M22,50 L78,50" stroke="currentColor" strokeWidth="1.0" opacity="0.4" />
                  <path d="M32,32 L68,68 M68,32 L32,68" stroke="currentColor" strokeWidth="0.8" opacity="0.2" strokeDasharray="2 2" />
                  <circle cx="50" cy="50" r="13" fill="#12101a" stroke="currentColor" strokeWidth="1.2" />
                  <path d="M46,48 Q50,42 54,48 T50,58" stroke="#4edea3" strokeWidth="1.5" fill="none" strokeLinecap="round" />
                  <circle cx="50" cy="50" r="2.2" fill="#4edea3" />
                </svg>
              </div>

              {/* Title & Federal Headers */}
              <div className="text-center mb-8 w-full relative z-10">
                <p className="font-mono text-[9px] text-[#ffb598] tracking-[0.22em] uppercase font-bold mb-1">
                  República Federativa de Preservação Cognitiva
                </p>
                <p className="font-sans text-[9px] text-[#c9c4d7]/50 tracking-[0.08em] uppercase mb-4">
                  Ministério da Autoria Organizada & Cidadania Digital
                </p>
                <h1 className="font-serif text-2xl md:text-4xl font-semibold text-[#e6e0ed] uppercase tracking-[0.10em] leading-tight">
                  KRIA - Certificado de Autoria Humana
                </h1>
                <p className="font-mono text-[8px] text-[#785fee]/80 tracking-[0.15em] uppercase mt-2">
                  Protocolo de Segurança Heurística de Autoria Crítica
                </p>
                <div className="flex items-center justify-center gap-1.5 mt-4">
                  <div className="h-[1px] w-12 bg-gradient-to-r from-transparent to-[#785fee]/30"></div>
                  <div className="h-1.5 w-1.5 rounded-full bg-[#785fee]"></div>
                  <div className="h-[1px] w-12 bg-gradient-to-l from-transparent to-[#785fee]/30"></div>
                </div>
              </div>

              {/* Sophisticated Registry details grid */}
              <div className="w-full grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 border border-white/5 bg-white/[0.01] mb-8 text-xs font-mono tracking-wider text-[#c9c4d7]/70 relative z-10 rounded">
                <div className="flex flex-col gap-1 sm:border-r border-white/5 pr-2">
                  <span className="text-[#c9c4d7]/40 text-[9px] uppercase tracking-widest">ID de Registro</span>
                  <span className="text-[#c9beff] font-semibold">{certificate.id}</span>
                </div>
                <div className="flex flex-col gap-1 pl-2">
                  <span className="text-[#c9c4d7]/40 text-[9px] uppercase tracking-widest">Data de Emissão</span>
                  <span className="text-white font-medium">{certificate.issuedDate}</span>
                </div>
              </div>

              {/* Certification Statement */}
              <div className="w-full max-w-3xl text-center flex flex-col gap-6 relative z-10 mb-8">
                <div className="px-4">
                  <p className="font-sans text-sm md:text-base text-[#c9c4d7]/85 leading-relaxed italic max-w-2xl mx-auto">
                    "O Registro de Criatividade Humana certifica que <span className="text-[#785fee] font-serif font-bold not-italic text-lg md:text-xl">{certificate.author}</span> é o(a) autor(a) humano(a) verificado(a) e criador(a) original do conceito registrado."
                  </p>
                </div>

                <div className="pt-2 border-t border-white/[0.04]">
                  <p className="font-mono text-[9px] text-[#c9c4d7]/40 tracking-[0.25em] uppercase mb-2">
                    Título do Conceito Registrado
                  </p>
                  <p className="font-serif text-2xl md:text-3xl text-[#e6e0ed] font-semibold italic tracking-wide leading-snug px-6">
                    "{certificate.title}"
                  </p>
                </div>

                {/* Concept documented description card */}
                <div className="bg-white/[0.01] border border-white/[0.03] p-5 md:p-6 rounded relative overflow-hidden text-left">
                  <div className="absolute top-0 left-0 w-1 h-full bg-[#785fee]"></div>
                  <span className="font-mono text-[9px] text-[#785fee] uppercase tracking-widest block mb-2 font-bold">CONCEITO DOCUMENTADO</span>
                  <p className="font-sans text-xs md:text-sm text-[#c9c4d7]/80 leading-relaxed font-light">
                    {certificate.description}
                  </p>
                </div>
              </div>

              {/* Heuristic Analysis report container */}
              <div className="w-full max-w-3xl relative z-10 mb-8">
                <div className="border border-[#785fee]/10 bg-[#785fee]/3 p-4 rounded text-left">
                  <span className="font-mono text-[9px] text-[#ffb598] uppercase tracking-widest block mb-1 font-bold">
                    Análise Heurística de Criatividade Humana
                  </span>
                  <p className="font-sans text-[11px] text-[#c9c4d7]/70 leading-relaxed">
                    Sob a Lei nº 14.850/2085, o conceito exibe latência semântica e desvios metacognitivos significativos, qualificando-o como uma criação intelectual orgânica imune à automatização robótica. Analisado e auditado sob a supervisão criptográfica do sistema Chief Authenticator.
                  </p>
                </div>
              </div>

              {/* Detailed triple grid: Status, Seal, Signature */}
              <div className="w-full grid grid-cols-1 md:grid-cols-3 gap-8 items-center border-t border-white/5 pt-10 mt-auto relative z-10">
                
                {/* Score de Autoria Humana Panel */}
                <div className="flex flex-col gap-4 font-mono text-[10px] text-[#c9c4d7]/60 bg-white/[0.01] p-4 border border-white/5 rounded-md text-left">
                  <span className="text-[#ffb598] font-bold uppercase tracking-widest text-[9px] border-b border-white/5 pb-2">
                    Score de Autoria Humana
                  </span>
                  <div className="flex flex-col items-start gap-1 py-1">
                    <span className="text-[32px] font-serif font-black text-[#4edea3] leading-none mb-1">
                      {certificate.humanScore}%
                    </span>
                    <span className="text-[8px] text-[#c9c4d7]/40 uppercase tracking-widest leading-relaxed">
                      Índice de Originalidade Cognitiva
                    </span>
                  </div>
                  <div className="flex justify-between items-center py-1 border-t border-white/5 pt-2">
                    <span>Mecanicidade:</span>
                    <span className="text-red-400 font-bold uppercase">Baixa</span>
                  </div>
                  <div className="flex justify-between items-center py-1">
                    <span>Divergência:</span>
                    <span className="text-white font-semibold">Mínima</span>
                  </div>
                </div>

                {/* Central Rotating Fingerprint Seal & Gov confirmation bottom */}
                <div className="flex flex-col items-center gap-3">
                  <div className="relative w-32 h-32 rounded-full border border-[#4edea3]/40 flex items-center justify-center bg-[#14121b]/95 shadow-lg group">
                    <div className="absolute inset-1.5 rounded-full border border-dashed border-[#4edea3]/20 animate-[spin_35s_linear_infinite]"></div>
                    <div className="absolute inset-3 rounded-full border border-[#4edea3]/5"></div>
                    
                    <div className="flex flex-col items-center text-[#4edea3] relative z-10">
                      <Fingerprint className="h-14 w-14 text-[#4edea3] animate-pulse" />
                    </div>
                  </div>

                  <div className="text-center flex flex-col items-center gap-1">
                    <div className="flex items-center gap-1.5 bg-[#4edea3]/5 border border-[#4edea3]/20 text-[#4edea3] px-2 py-0.5 rounded text-[8px] font-mono font-bold tracking-wider">
                      <ShieldCheck className="h-3 w-3" />
                      <span>gov.br IDENTIDADE VERIFICADA</span>
                    </div>
                    <p className="font-mono text-[8px] text-[#c9c4d7]/40 uppercase tracking-widest mt-1">
                      Registro de Criatividade Humana &bull; Preservação Cognitiva
                    </p>
                  </div>
                </div>

                {/* Digital Signature section */}
                <div className="flex flex-col items-center text-center">
                  <div className="h-14 w-44 mb-2 flex flex-col justify-end items-center relative">
                    <svg viewBox="0 0 150 50" className="h-11 w-32 text-[#c9beff]" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M15,35 Q30,10 45,25 T75,15 T105,30 T135,15 M25,45 Q75,30 140,20 M35,15 L120,40" strokeWidth="1" opacity="0.15"/>
                      <path d="M22,32 C30,12 40,6 48,18 C54,28 50,42 42,35 C35,29 52,15 68,10 C84,6 98,22 105,19 C115,15 122,8 135,11" />
                    </svg>
                    <div className="w-full h-[1px] bg-white/10 mt-1"></div>
                  </div>
                  <p className="font-serif text-xs text-white font-medium">Dr. Helena Soares</p>
                  <p className="font-mono text-[8px] text-[#c9c4d7]/40 uppercase tracking-widest mt-0.5">
                    Diretora do Departamento de Preservação Cognitiva
                  </p>
                </div>

              </div>

              {/* Validation Block and footer bar */}
              <div className="w-full border-t border-white/5 pt-5 mt-8 flex flex-col sm:flex-row items-center justify-between gap-6 relative z-10 text-[9px] font-mono text-[#c9c4d7]/40 tracking-wider">
                <div className="flex items-center gap-4 bg-[#14121b]/50 p-2.5 border border-white/5 rounded-md max-w-sm">
                  {/* Detailed CSS/SVG QR Code */}
                  <div className="h-10 w-10 border border-[#785fee]/30 p-1 bg-[#12101a] flex flex-col justify-between shrink-0">
                    <div className="flex justify-between">
                      <span className="h-3 w-3 bg-[#785fee]"></span>
                      <span className="h-3 w-3 bg-[#785fee]"></span>
                    </div>
                    <div className="flex justify-between items-end">
                      <span className="h-3 w-3 bg-[#785fee]"></span>
                      <span className="h-1.5 w-1.5 bg-[#c9beff]"></span>
                    </div>
                  </div>
                  
                  <div className="flex flex-col gap-0.5 text-left">
                    <span className="text-[#785fee] font-bold text-[8px] uppercase tracking-widest">VALIDAÇÃO OFICIAL DO REGISTRO</span>
                    <span className="text-white select-text truncate max-w-[170px]" title={`https://kria.preservacao.gov.br/verify/${certificate.id}`}>
                      URL: https://kria.preservacao.gov.br/verify/{certificate.id}
                    </span>
                    <span>NODE: <span className="text-[#ffb598] font-bold">SYSTEM_NODE_09X</span></span>
                  </div>
                </div>

                <p className="text-center sm:text-right max-w-md leading-relaxed text-[8px]">
                  "Este certificado representa um registro digital permanente de autoria humana verificada sob o Protocolo de Registro KRIA."
                </p>
              </div>

            </div>

            {/* ACTION FLOATING BAR */}
            <div className="absolute -bottom-6 left-1/2 -translate-x-1/2 w-[95%] sm:w-auto glass-panel p-2 flex gap-2 items-center shadow-2xl z-20 rounded animate-[fade-in_0.5s_ease-out]">
              <button
                onClick={handleDownloadPdf}
                disabled={isDownloadingPdf}
                className="flex-1 sm:flex-none whitespace-nowrap bg-[#785fee] text-white hover:bg-[#614cb6] disabled:bg-[#785fee]/50 disabled:cursor-not-allowed transition-colors duration-200 font-sans text-xs font-semibold px-5 py-3.5 flex items-center justify-center gap-2 rounded"
                id="btn-download-pdf"
              >
                {isDownloadingPdf ? (
                  <>
                    <span className="animate-spin h-3.5 w-3.5 border-2 border-white border-t-transparent rounded-full"></span>
                    <span>Gerando PDF...</span>
                  </>
                ) : (
                  <>
                    <Download className="h-4 w-4" />
                    <span>Baixar PDF</span>
                  </>
                )}
              </button>
              <button
                onClick={handleDownloadTxt}
                className="flex-1 sm:flex-none whitespace-nowrap bg-[#e6e0ed] text-[#14121b] hover:bg-white transition-colors duration-200 font-sans text-xs font-semibold px-4 py-3.5 flex items-center justify-center gap-2 rounded"
                id="btn-download-portfolio"
              >
                <FileText className="h-4 w-4" />
                <span>Backup (.txt)</span>
              </button>
              <button
                onClick={() => onShare(certificate)}
                className="flex-1 sm:flex-none whitespace-nowrap border border-[#e6e0ed]/15 hover:border-[#e6e0ed]/30 text-[#e6e0ed] hover:bg-white/5 transition-colors duration-200 font-sans text-xs font-medium px-4 py-3.5 flex items-center justify-center gap-2 rounded"
                id="btn-share-gallery"
              >
                <Share2 className="h-4 w-4 text-[#785fee]" />
                <span>Compartilhar</span>
              </button>
            </div>

          </motion.div>
        ) : (
          /* DETAILED FORENSICS REPORT VIEW */
          <motion.div
            key="forensics-view"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.4 }}
            className="w-full bg-[#1c1a23] border border-white/5 p-6 md:p-12 text-left relative overflow-hidden"
          >
            <div className="texture-overlay"></div>
            
            {/* Laboratory report branding indicator */}
            <div className="flex justify-between items-start border-b border-white/5 pb-6 mb-8 font-mono text-xs text-[#c9c4d7]/50">
              <div className="flex gap-2 items-center">
                <ShieldCheck className="h-4 w-4 text-[#4edea3]" />
                <span>LABORATÓRIO KRIA DE COGNIÇÃO FORENSE</span>
              </div>
              <span>REF_RELATÓRIO: MD-22-COGNITIVO</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-12 mb-12">
              <div>
                <h3 className="font-serif text-lg font-medium text-[#ffb598] mb-4 flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 text-[#ffb598]" />
                  Atestado de Autor(a) Humano(a)
                </h3>
                <div className="bg-[#14121b] border border-white/5 p-5 font-sans font-light text-sm text-[#c9c4d7]/80 leading-relaxed italic mb-4">
                  "{certificate.summary}"
                </div>
                <div className="flex items-center gap-4 bg-white/5 p-4 border border-white/5">
                  <div className="text-3xl font-serif text-[#4edea3] font-bold">
                    {certificate.humanScore}%
                  </div>
                  <div className="font-mono text-[11px] text-[#c9c4d7]/50 leading-tight">
                    Índice de Complexidade Heurística.<br />
                    Mecanicidade: <span className="text-red-400 font-semibold">BAIXA</span>
                  </div>
                </div>
              </div>

              <div>
                <h3 className="font-serif text-lg font-medium text-white mb-4 flex items-center gap-2">
                  <Compass className="h-4 w-4 text-[#785fee]" />
                  Cenário Técnico de Validação
                </h3>
                <div className="flex flex-col gap-3 font-mono text-xs">
                  <div className="flex justify-between py-1 border-b border-white/5">
                    <span className="text-[#c9c4d7]/50">BLOCO DA BLOCKCHAIN</span>
                    <span className="text-white">{certificate.temporalAnchor}</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-white/5">
                    <span className="text-[#c9c4d7]/50">PROTOCOLO DE VALIDAÇÃO</span>
                    <span className="text-[#4edea3] font-semibold">Ativo & Verificado</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-white/5">
                    <span className="text-[#c9c4d7]/50">REGISTRO CRIPTOGRÁFICO SHA256</span>
                    <span className="text-[#785fee] truncate max-w-[180px]" title={certificate.hashDigest}>
                      {certificate.hashDigest}
                    </span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-white/5">
                    <span className="text-[#c9c4d7]/50">CATEGORIA DE AUTORIA</span>
                    <span className="text-[#ffb598] font-semibold">{certificate.classType}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* In depth signals maps */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {/* Biometrics Signals */}
              <div className="bg-[#14121b] border border-white/5 p-6">
                <h4 className="font-serif text-sm font-semibold text-white uppercase tracking-wider mb-4 border-b border-white/5 pb-2">
                  ✓ Sinais Biométricos Coletados
                </h4>
                <ul className="flex flex-col gap-3.5">
                  {certificate.biometricMatches.map((signal, index) => (
                    <li key={index} className="flex gap-2 text-xs font-sans text-[#c9c4d7]/80">
                      <span className="text-[#4edea3] font-bold">1.{index + 1}</span>
                      <span>{signal}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Cognitive Anomalies */}
              <div className="bg-[#14121b] border border-white/5 p-6">
                <h4 className="font-serif text-sm font-semibold text-white uppercase tracking-wider mb-4 border-b border-white/5 pb-2">
                  ✓ Marcadores Cognitivos de Inovação
                </h4>
                <ul className="flex flex-col gap-3.5">
                  {certificate.cognitiveMarkers.map((marker, index) => (
                    <li key={index} className="flex gap-2 text-xs font-sans text-[#c9c4d7]/80">
                      <span className="text-[#785fee] font-bold">2.{index + 1}</span>
                      <span>{marker}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="mt-8 border-t border-white/5 pt-6 text-center">
              <button
                onClick={() => setActiveTab("document")}
                className="text-[#785fee] hover:text-[#c9beff] font-mono text-xs tracking-wider uppercase transition-colors"
              >
                ← Voltar para o Certificado Escrito
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Grid below certificate containing Technical anchors */}
      <div className="w-full max-w-4xl mt-16 grid grid-cols-1 md:grid-cols-3 gap-y-4 md:gap-y-0 border border-white/5 bg-[#14121b]">
        
        {/* Hash digest copyable */}
        <div 
          onClick={handleCopyHash}
          className="border-b md:border-b-0 md:border-r border-white/5 p-6 flex flex-col gap-2 cursor-pointer hover:bg-white/5 transition-colors group"
          title="Clique para copiar o Resumo Criptográfico"
        >
          <span className="font-mono text-[10px] text-[#c9c4d7]/40 uppercase tracking-widest flex justify-between items-center w-full">
            Resumo Criptográfico (Hash)
            {copiedHash ? (
              <Check className="h-3 w-3 text-[#4edea3]" />
            ) : (
              <Copy className="h-3 w-3 text-[#785fee] opacity-0 group-hover:opacity-100 transition-opacity" />
            )}
          </span>
          <span className="font-mono text-xs text-[#785fee] truncate" id="hash-digest-field">
            {certificate.hashDigest.substring(0, 12)}...{certificate.hashDigest.substring(certificate.hashDigest.length - 8)}
          </span>
        </div>

        {/* Verification status indicators */}
        <div className="border-b md:border-b-0 md:border-r border-white/5 p-6 flex flex-col gap-2">
          <span className="font-mono text-[10px] text-[#c9c4d7]/40 uppercase tracking-widest">
            Status de Validação
          </span>
          <span className="font-mono text-xs text-[#4edea3] flex items-center gap-2 font-medium">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#4edea3] opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-[#4edea3]"></span>
            </span>
            Ativa & Homologada
          </span>
        </div>

        {/* Temporal Anchor block details */}
        <div className="p-6 flex flex-col gap-2">
          <span className="font-mono text-[10px] text-[#c9c4d7]/40 uppercase tracking-widest">
            Âncora Temporal
          </span>
          <span className="font-mono text-xs text-[#e6e0ed]">
            {certificate.temporalAnchor}
          </span>
        </div>

      </div>

    </div>
  );
}
