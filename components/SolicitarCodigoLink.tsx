import { MessageCircle } from "lucide-react";

const WA_NUMBER = "5491124932724";

interface SolicitarCodigoLinkProps {
  salaName: string;
  className?: string;
}

/** Reemplaza al código de afiliado en las salas donde se entrega por WhatsApp. */
export function SolicitarCodigoLink({ salaName, className = "" }: SolicitarCodigoLinkProps) {
  const message = encodeURIComponent(`Hola, quiero solicitar el código de afiliado de ${salaName}`);

  return (
    <a
      href={`https://wa.me/${WA_NUMBER}?text=${message}`}
      target="_blank"
      rel="noopener noreferrer"
      className={`flex items-center justify-center gap-2 rounded-lg border border-green-500/50 bg-green-500/10 px-5 py-3 text-sm font-bold text-green-400 transition-colors hover:bg-green-500/20 ${className}`}
    >
      <MessageCircle className="h-4 w-4 flex-shrink-0" />
      Solicitar código
    </a>
  );
}
