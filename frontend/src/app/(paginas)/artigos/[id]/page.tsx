'use client';

import { useEffect, useState } from "react";
import Link from "next/link";
import { Artigo } from "@/core/artigos";
import getArtigosPorPesquisador from "@/services/artigos";
import { getMetricasPesquisador } from "@/services/pesquisadores";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';

export default function ArtigosDashboard({ params }: { params: { id: string } }) {
    const [artigos, setArtigos] = useState<Artigo[]>([]);
    const [metricas, setMetricas] = useState<any>(null);
    const [dadosGrafico, setDadosGrafico] = useState<any[]>([]);
    const [carregando, setCarregando] = useState(true);

    useEffect(() => {
        async function carregarTudo() {
            setCarregando(true);
            const [artigosData, metricasData] = await Promise.all([
                getArtigosPorPesquisador(params.id),
                getMetricasPesquisador(params.id)
            ]);
            
            setArtigos(artigosData);
            setMetricas(metricasData);

            // Preparar dados para o Gráfico (agrupar artigos por ano)
            if (artigosData && artigosData.length > 0) {
                const contagemPorAno = artigosData.reduce((acc: any, artigo: Artigo) => {
                    acc[artigo.anoartigo] = (acc[artigo.anoartigo] || 0) + 1;
                    return acc;
                }, {});

                const arrayGrafico = Object.keys(contagemPorAno).map(ano => ({
                    ano: ano,
                    quantidade: contagemPorAno[ano]
                })).sort((a, b) => Number(a.ano) - Number(b.ano)); // Ordena do mais antigo pro mais novo

                setDadosGrafico(arrayGrafico);
            }
            setCarregando(false);
        }
        carregarTudo();
    }, [params.id]);

    if (carregando) return <p className="p-8 text-xl">A construir o dashboard...</p>;

    return (
        <div className="flex flex-col gap-6">
            <div className="flex justify-between items-center bg-slate-800 text-white p-4 rounded-md">
                <h1 className="text-2xl font-bold">Dashboard do Pesquisador</h1>
                <Link href="/pesquisadores" className="bg-sky-500 px-4 py-2 rounded-md hover:bg-sky-600">
                    Voltar
                </Link>
            </div>

            {/* Cartões de Métricas (OpenAlex) */}
            {metricas ? (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="bg-blue-100 p-4 rounded-md shadow text-center border-b-4 border-blue-500">
                        <p className="text-sm text-blue-800 font-bold uppercase">Índice H</p>
                        <p className="text-3xl font-black text-blue-900">{metricas.h_index}</p>
                    </div>
                    <div className="bg-green-100 p-4 rounded-md shadow text-center border-b-4 border-green-500">
                        <p className="text-sm text-green-800 font-bold uppercase">Índice i10</p>
                        <p className="text-3xl font-black text-green-900">{metricas.i10_index}</p>
                    </div>
                    <div className="bg-purple-100 p-4 rounded-md shadow text-center border-b-4 border-purple-500">
                        <p className="text-sm text-purple-800 font-bold uppercase">Citações Globais</p>
                        <p className="text-3xl font-black text-purple-900">{metricas.total_citacoes}</p>
                    </div>
                    <div className="bg-orange-100 p-4 rounded-md shadow text-center border-b-4 border-orange-500">
                        <p className="text-sm text-orange-800 font-bold uppercase">Trabalhos (OpenAlex)</p>
                        <p className="text-3xl font-black text-orange-900">{metricas.total_trabalhos}</p>
                    </div>
                </div>
            ) : (
                <p className="text-sm text-gray-500 italic">Métricas do OpenAlex indisponíveis para este pesquisador.</p>
            )}

            {/* Gráfico de Produções por Ano */}
            {dadosGrafico.length > 0 && (
                <div className="bg-white p-6 rounded-md shadow-md h-80 border border-gray-200">
                    <h2 className="text-xl font-bold mb-4 text-slate-700">Produções por Ano</h2>
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={dadosGrafico}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey="ano" />
                            <YAxis allowDecimals={false} />
                            <Tooltip cursor={{fill: 'transparent'}} />
                            <Bar dataKey="quantidade" fill="#0ea5e9" radius={[4, 4, 0, 0]} name="Artigos" />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            )}

            {/* Lista de Artigos */}
            <h2 className="text-2xl font-bold mt-4 text-[#153050]">Artigos Indexados no Banco</h2>
            <ul className="grid grid-cols-1 gap-4">
                {artigos.map((artigo: Artigo) => (
                    <li key={artigo.producoes_id} className="bg-slate-100 border-l-4 border-slate-500 p-4 rounded-md shadow-sm">
                        <p className="text-lg font-medium text-slate-800">{artigo.nomeartigo}</p>
                        <div className="flex gap-6 text-sm text-slate-600 mt-2">
                            <p><span className="font-semibold">Qualis:</span> {artigo.qualis || 'N/A'}</p>
                            <p><span className="font-semibold">Ano:</span> {artigo.anoartigo}</p>
                            <p><span className="font-semibold">ISSN:</span> {artigo.issn}</p>
                        </div>
                    </li>
                ))}
            </ul>
        </div>
    );
}