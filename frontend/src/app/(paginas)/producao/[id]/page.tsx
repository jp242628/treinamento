'use client';

import { useEffect, useState } from "react";
import Link from "next/link";
import { BookOpen, Calendar, Barcode, Award, ArrowLeft, User } from "lucide-react";
import { getArtigoPorId } from "@/services/artigos";

interface ArtigoDetalhe {
  producoes_id: string;
  nomeartigo: string;
  anoartigo: number;
  qualis: string;
  issn: string;
  pesquisadores_id: string;
}

const coresQualis: Record<string, string> = {
  'A1': '#006B3F',
  'A2': '#8CB82B',
  'A3': '#A1C07A',
  'A4': '#B8C2A6',
  'B1': '#E96B26',
  'B2': '#F08F22',
  'B3': '#F3B47F',
  'B4': '#F2A893',
  'C':  '#E32322',
  'SQ': '#60191B',
  'N/A': '#94a3b8'
};

export default function PaginaProducao({ params }: { params: { id: string } }) {
  const [artigo, setArtigo] = useState<ArtigoDetalhe | null>(null);
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    async function carregar() {
      setCarregando(true);
      const data = await getArtigoPorId(params.id);
      setArtigo(data);
      setCarregando(false);
    }
    carregar();
  }, [params.id]);

  if (carregando) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <p className="text-xl text-slate-500 animate-pulse">Carregando...</p>
      </div>
    );
  }

  if (!artigo) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center gap-6">
        <BookOpen className="h-16 w-16 text-slate-300" />
        <p className="text-2xl font-semibold text-slate-400">Artigo não encontrado</p>
        <Link href="/" className="text-sky-500 hover:text-sky-600 underline transition-colors">
          Voltar para a página inicial
        </Link>
      </div>
    );
  }

  const corQualis = coresQualis[artigo.qualis] || coresQualis['N/A'];

  return (
    <div className="min-h-screen bg-slate-50 py-10 px-4">
      <div className="max-w-4xl mx-auto">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-slate-600 hover:text-slate-900 transition-colors mb-6 group"
        >
          <ArrowLeft className="h-5 w-5 group-hover:-translate-x-1 transition-transform" />
          <span className="font-medium">Voltar</span>
        </Link>

        <div
          className="bg-white shadow-xl rounded-2xl p-10 border-t-8"
          style={{ borderTopColor: corQualis }}
        >
          <h1 className="text-3xl lg:text-4xl font-black text-slate-800 mb-8 leading-tight">
            {artigo.nomeartigo}
          </h1>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-sky-50 rounded-xl p-5 flex flex-col items-center justify-center gap-3 text-center">
              <Calendar className="h-8 w-8 text-sky-600" />
              <p className="text-xs font-semibold uppercase text-sky-700 tracking-wide">Ano</p>
              <p className="text-2xl font-black text-sky-900">{artigo.anoartigo}</p>
            </div>

            <div className="rounded-xl p-5 flex flex-col items-center justify-center gap-3 text-center"
              style={{ backgroundColor: `${corQualis}18` }}
            >
              <Award className="h-8 w-8" style={{ color: corQualis }} />
              <p className="text-xs font-semibold uppercase tracking-wide" style={{ color: corQualis }}>Qualis</p>
              <span
                className="text-sm font-bold px-4 py-1.5 rounded-full text-white"
                style={{ backgroundColor: corQualis }}
              >
                {artigo.qualis}
              </span>
            </div>

            <div className="bg-emerald-50 rounded-xl p-5 flex flex-col items-center justify-center gap-3 text-center">
              <Barcode className="h-8 w-8 text-emerald-600" />
              <p className="text-xs font-semibold uppercase text-emerald-700 tracking-wide">ISSN</p>
              <p className="text-lg font-bold text-emerald-900 break-all">{artigo.issn || 'N/A'}</p>
            </div>

            <div className="bg-amber-50 rounded-xl p-5 flex flex-col items-center justify-center gap-3 text-center">
              <User className="h-8 w-8 text-amber-600" />
              <p className="text-xs font-semibold uppercase text-amber-700 tracking-wide">ID Autor</p>
              <p className="text-lg font-bold text-amber-900">#{artigo.pesquisadores_id}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
