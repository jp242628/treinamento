'use client';

import { useEffect, useState } from "react";
import Link from "next/link";
import { Artigo } from "@/core/artigos";
import getArtigosPorPesquisador from "@/services/artigos";
import { getMetricasPesquisador } from "@/services/pesquisadores";
import { 
    AreaChart, Area, PieChart, Pie, Cell, Legend, // Novos imports adicionados
    XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid 
} from 'recharts';
import { TrendingUp, Quote, Users, BookOpen, ArrowLeft } from "lucide-react";

// Paleta de Cores Qualis
const coresQualis: Record<string, string> = {
  'A1': '#006B3F', // Verde escuro
  'A2': '#8CB82B', // Verde claro
  'A3': '#A1C07A', // Verde pálido
  'A4': '#B8C2A6', // Verde acinzentado
  'B1': '#E96B26', // Laranja escuro
  'B2': '#F08F22', // Laranja
  'B3': '#F3B47F', // Laranja claro
  'B4': '#F2A893', // Pêssego
  'C':  '#E32322', // Vermelho
  'SQ': '#60191B', // Vinho/Bordô
  'N/A': '#94a3b8' // Slate 400 (Padrão)
};

export default function ArtigosDashboard({ params }: { params: { id: string } }) {
    const [artigos, setArtigos] = useState<Artigo[]>([]);
    const [metricas, setMetricas] = useState<any>(null);
    const [dadosGrafico, setDadosGrafico] = useState<any[]>([]);
    const [dadosQualis, setDadosQualis] = useState<any[]>([]); // Novo estado para o gráfico de rosca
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

            if (artigosData && artigosData.length > 0) {
                // 1. Preparar dados para o Gráfico de Evolução (agrupar artigos por ano)
                const contagemPorAno = artigosData.reduce((acc: any, artigo: Artigo) => {
                    acc[artigo.anoartigo] = (acc[artigo.anoartigo] || 0) + 1;
                    return acc;
                }, {});

                const arrayGrafico = Object.keys(contagemPorAno).map(ano => ({
                    ano: ano,
                    quantidade: contagemPorAno[ano]
                })).sort((a, b) => Number(a.ano) - Number(b.ano));

                setDadosGrafico(arrayGrafico);

                // 2. Preparar dados para o Gráfico de Qualis (agrupar artigos por qualis)
                const contagemQualis = artigosData.reduce((acc: any, artigo: Artigo) => {
                    const qualis = artigo.qualis || 'N/A';
                    acc[qualis] = (acc[qualis] || 0) + 1;
                    return acc;
                }, {});

                const arrayQualis = Object.keys(contagemQualis).map(qualis => ({
                    name: qualis,
                    value: contagemQualis[qualis]
                })).sort((a, b) => b.value - a.value); // Opcional: ordenar do maior pro menor

                setDadosQualis(arrayQualis);
            }
            setCarregando(false);
        }
        carregarTudo();
    }, [params.id]);

    if (carregando) return <p className="p-8 text-xl text-slate-600">A construir o dashboard...</p>;

    // Card de métrica
    const MetricCard = ({ icon: Icon, title, value, bgColor, borderColor, textColor }: {
        icon: React.ElementType;
        title: string;
        value: string | number;
        bgColor: string;
        borderColor: string;
        textColor: string;
    }) => (
        <div className={`${bgColor} p-4 rounded-xl shadow-sm text-center border-b-4 ${borderColor} flex flex-col items-center justify-center space-y-2`}>
            <Icon className={`h-8 w-8 ${textColor}`} />
            <p className={`text-sm ${textColor} font-semibold uppercase`}>{title}</p>
            <p className={`text-3xl font-black ${textColor}`}>{value}</p>
        </div>
    );

    return (
        <div className="flex flex-col gap-8 py-8">
            {/* Cabeçalho do Dashboard */}
            <div className="flex justify-between items-center bg-slate-800 text-white p-4 rounded-xl shadow-lg">
                <h1 className="text-3xl font-bold">Dashboard do Pesquisador</h1>
                <Link href="/pesquisadores" className="bg-sky-500 hover:bg-sky-600 transition-colors px-5 py-2 rounded-lg flex items-center space-x-2 font-semibold">
                    <ArrowLeft className="h-5 w-5" />
                    <span>Voltar</span>
                </Link>
            </div>

            {/* Cartões de Métricas (OpenAlex) */}
            {metricas ? (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                    <MetricCard
                        icon={TrendingUp}
                        title="Índice H"
                        value={metricas.h_index}
                        bgColor="bg-sky-50"
                        borderColor="border-sky-500"
                        textColor="text-sky-800"
                    />
                    <MetricCard
                        icon={Users}
                        title="Índice i10"
                        value={metricas.i10_index}
                        bgColor="bg-emerald-50"
                        borderColor="border-emerald-500"
                        textColor="text-emerald-800"
                    />
                    <MetricCard
                        icon={Quote}
                        title="Citações Globais"
                        value={metricas.total_citacoes}
                        bgColor="bg-purple-50"
                        borderColor="border-purple-500"
                        textColor="text-purple-800"
                    />
                    <MetricCard
                        icon={BookOpen}
                        title="Trabalhos (OpenAlex)"
                        value={metricas.total_trabalhos}
                        bgColor="bg-amber-50"
                        borderColor="border-amber-500"
                        textColor="text-amber-800"
                    />
                </div>
            ) : (
                <p className="text-center text-lg text-slate-600 italic">Métricas do OpenAlex indisponíveis para este pesquisador.</p>
            )}

            {/* Secção de Gráficos de Visualização de Dados */}
            {(dadosGrafico.length > 0 || dadosQualis.length > 0) && (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    
                    {/* Gráfico 1: Evolução Histórica (AreaChart) */}
                    <div className="bg-white p-6 rounded-xl shadow-md h-96 border border-slate-200 flex flex-col">
                        <h2 className="text-2xl font-bold mb-4 text-slate-800">Evolução Histórica</h2>
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart
                                data={dadosGrafico}
                                margin={{ top: 10, right: 30, left: 0, bottom: 0 }}
                            >
                                <defs>
                                    <linearGradient id="colorQuantidade" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#0ea5e9" stopOpacity={0.8}/>
                                        <stop offset="95%" stopColor="#0ea5e9" stopOpacity={0}/>
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                                <XAxis dataKey="ano" stroke="#64748b" />
                                <YAxis allowDecimals={false} stroke="#64748b" />
                                <Tooltip
                                    cursor={{ stroke: '#94a3b8', strokeWidth: 1, strokeDasharray: '3 3' }}
                                    contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '8px', color: 'white' }}
                                    itemStyle={{ color: 'white' }}
                                    labelStyle={{ color: '#94a3b8' }}
                                />
                                <Area 
                                    type="monotone" 
                                    dataKey="quantidade" 
                                    stroke="#0ea5e9" 
                                    strokeWidth={3}
                                    fillOpacity={1} 
                                    fill="url(#colorQuantidade)" 
                                    name="Artigos" 
                                />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>

                    {/* Gráfico 2: Distribuição por Qualis (PieChart/Donut) */}
                    <div className="bg-white p-6 rounded-xl shadow-md h-96 border border-slate-200 flex flex-col">
                        <h2 className="text-2xl font-bold mb-4 text-slate-800">Qualidade (Distribuição Qualis)</h2>
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart margin={{ top: 10, right: 10, left: 10, bottom: 10 }}>
                                <Pie
                                    data={dadosQualis}
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={60}
                                    outerRadius={90}
                                    paddingAngle={3}
                                    dataKey="value"
                                    nameKey="name"
                                    stroke="none"
                                >
                                    {dadosQualis.map((entry, index) => (
                                        <Cell 
                                            key={`cell-${index}`} 
                                            fill={coresQualis[entry.name] || coresQualis['N/A']} 
                                        />
                                    ))}
                                </Pie>
                                <Tooltip 
                                    contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '8px', color: 'white' }}
                                    itemStyle={{ color: 'white' }}
                                />
                                <Legend 
                                    verticalAlign="bottom" 
                                    height={36} 
                                    iconType="circle"
                                />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>

                </div>
            )}

            {/* Lista de Artigos */}
            <h2 className="text-3xl font-bold mt-4 text-slate-800">Artigos Indexados no Banco</h2>
            <ul className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {artigos.map((artigo: Artigo) => (
                    <li
                        key={artigo.producoes_id}
                        className="bg-white border-l-8 p-6 rounded-lg shadow-sm hover:shadow-md transition-shadow flex flex-col gap-3"
                        style={{ borderLeftColor: coresQualis[artigo.qualis as keyof typeof coresQualis] || coresQualis['N/A'] }}
                    >
                        <Link href={`/producao/${artigo.producoes_id}`} className="block">
                            <h3 className="text-xl font-semibold text-slate-900 leading-tight">{artigo.nomeartigo}</h3>
                            <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-slate-600 mt-2">
                                <p><span className="font-medium text-slate-700">Qualis:</span> {artigo.qualis || 'N/A'}</p>
                                <p><span className="font-medium text-slate-700">Ano:</span> {artigo.anoartigo}</p>
                                {/* <p><span className="font-medium text-slate-700">Periódico:</span> {artigo.periodico || 'N/A'}</p> */}
                            </div>
                        </Link>
                    </li>
                ))}
            </ul>
        </div>
    );
}