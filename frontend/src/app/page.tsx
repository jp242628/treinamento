'use client';

import { useEffect, useState } from "react";
import Link from "next/link";
import { Artigo } from "@/core/artigos";
import { getTodosArtigos, buscarArtigosSemantica } from "@/services/artigos";
import { Sparkles, Search, Network, BarChart as BarChartIcon, Library } from "lucide-react"; // Renomeado BarChart para evitar conflito com recharts
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';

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

export default function Home() {
    const [artigos, setArtigos] = useState<Artigo[]>([]);
    const [termoBusca, setTermoBusca] = useState("");
    const [carregando, setCarregando] = useState(true);
    const [usandoIA, setUsandoIA] = useState(false);
    const [dadosGraficoQualis, setDadosGraficoQualis] = useState<any[]>([]); // Novo estado para dados do gráfico

    useEffect(() => {
        async function carregarIniciais() {
            setCarregando(true);
            const dados = await getTodosArtigos();
            setArtigos(dados);
            setCarregando(false);
            setUsandoIA(false);
        }
        carregarIniciais();
    }, []);

    // Efeito para preparar os dados do gráfico quando os artigos mudam
    useEffect(() => {
        if (artigos.length > 0) {
            const contagemQualis: Record<string, number> = {};
            artigos.forEach(artigo => {
                const qualis = artigo.qualis || 'N/A';
                contagemQualis[qualis] = (contagemQualis[qualis] || 0) + 1;
            });

            const dadosFormatados = Object.keys(contagemQualis)
                .sort() // Opcional: ordenar as categorias
                .map(qualis => ({
                    name: qualis,
                    count: contagemQualis[qualis],
                    fill: coresQualis[qualis] || coresQualis['N/A'] // Adiciona a cor
                }));
            setDadosGraficoQualis(dadosFormatados);
        } else {
            setDadosGraficoQualis([]); // Limpa os dados do gráfico se não houver artigos
        }
    }, [artigos]); // Dependência dos artigos

    async function executarBuscaInteligente(e: React.FormEvent) {
        e.preventDefault();
        if (!termoBusca.trim()) {
            // Se estiver vazio, volta ao padrão
            const dados = await getTodosArtigos();
            setArtigos(dados);
            setUsandoIA(false);
            return;
        }

        setCarregando(true);
        try {
            const dadosSemanticos = await buscarArtigosSemantica(termoBusca);

            // VERIFICAÇÃO DE SEGURANÇA: É realmente um array?
            if (Array.isArray(dadosSemanticos)) {
                setArtigos(dadosSemanticos);
                setUsandoIA(true);
            } else {
                // Se não for array (ex: veio {"erro": "..."}), limpamos a lista
                setArtigos([]);
                console.error("A API retornou algo inesperado:", dadosSemanticos);
                alert("Erro na busca: " + (dadosSemanticos.erro || "Erro desconhecido. Verifique o terminal do Python."));
            }

        } catch (error) {
            console.error("Erro na requisição com IA:", error);
            setArtigos([]); // Garante que artigos seja um array vazio em caso de falha de rede
        } finally {
            setCarregando(false);
        }
    }

    const QuickStatCard = ({ icon: Icon, title, description }: { icon: React.ElementType, title: string, description: string }) => (
        <div className="bg-white p-6 rounded-lg shadow-sm flex items-start space-x-4">
            <Icon className="h-8 w-8 text-sky-600 flex-shrink-0" />
            <div>
                <h3 className="text-xl font-semibold text-slate-900">{title}</h3>
                <p className="text-slate-600 mt-1">{description}</p>
            </div>
        </div>
    );

    return (
        <div className="flex flex-col gap-12 py-8">
            {/* Hero Section */}
            <section className="bg-slate-900 text-white rounded-xl shadow-lg p-12 text-center relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-slate-800 to-slate-950 opacity-90 z-0"></div>
                <div className="relative z-10 flex flex-col items-center">
                    <h1 className="text-5xl font-extrabold mb-4 leading-tight">Descubra Produções</h1>
                    <p className="text-xl text-slate-300 max-w-2xl mb-8">
                        Explore a produção científica utilizando Inteligência Artificial e Busca Semântica.
                    </p>

                    {/* Barra de Busca Inteligente */}
                    <form onSubmit={executarBuscaInteligente} className="w-full max-w-3xl flex flex-col sm:flex-row gap-4">
                        <input
                            type="text"
                            placeholder="Descreva o tema que procura (Ex: inovações no ensino e tecnologia)..."
                            value={termoBusca}
                            onChange={(e) => setTermoBusca(e.target.value)}
                            className="flex-1 p-4 rounded-full border border-slate-700 focus:outline-none focus:ring-2 focus:ring-purple-500 text-slate-900 text-lg shadow-inner bg-white"
                        />
                        <button
                            type="submit"
                            className="bg-purple-600 text-white px-8 py-4 rounded-full font-bold text-lg flex items-center justify-center space-x-2 hover:bg-purple-700 transition-colors shadow-md"
                        >
                            <Sparkles className="h-5 w-5" />
                            <span>Pesquisar com IA</span>
                        </button>
                    </form>
                </div>
            </section>

            {/* Estatísticas Rápidas */}
            <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <QuickStatCard
                    icon={Network}
                    title="Rede Vetorial"
                    description="Busca semântica ativada pelo pgvector."
                />
                <QuickStatCard
                    icon={BarChartIcon}
                    title="Métricas Globais"
                    description="Integração em tempo real com OpenAlex."
                />
                <QuickStatCard
                    icon={Library}
                    title="Milhares de Artigos"
                    description="Base de dados indexada."
                />
            </section>

            {/* Nova Seção: Visão Geral da Produção (Gráfico) */}
            <section>
                <h2 className="text-3xl font-bold text-slate-800 mb-6">Visão Geral da Produção por Qualis</h2>
                <div className="bg-white p-6 rounded-xl shadow-md h-96"> {/* Altura fixa para o gráfico */}
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart
                            data={dadosGraficoQualis}
                            margin={{ top: 10, right: 30, left: 0, bottom: 0 }}
                        >
                            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" /> {/* Linhas de grade suaves */}
                            <XAxis dataKey="name" stroke="#64748b" /> {/* Cor do texto do eixo X */}
                            <YAxis allowDecimals={false} stroke="#64748b" /> {/* Cor do texto do eixo Y */}
                            <Tooltip
                                cursor={{ fill: 'transparent' }} // Remove o cursor padrão de fundo
                                contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '8px', color: 'white' }}
                                itemStyle={{ color: 'white' }}
                                labelStyle={{ color: '#94a3b8' }}
                            />
                            <Bar dataKey="count" /> {/* A cor será sobrescrita por `fill` nos dados */}
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </section>

            {/* Lista de Resultados */}
            <section>
                {carregando ? (
                    <p className="text-lg text-slate-600 text-center mt-8">A consultar a rede neural vetorial...</p>
                ) : (
                    <>
                        <h2 className="text-3xl font-bold text-slate-800 mb-6">Resultados da Busca</h2>
                        {Array.isArray(artigos) && artigos.length > 0 ? (
                            <ul className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                {artigos.map((artigo: Artigo) => (
                                    <li
                                        key={artigo.producoes_id}
                                        className={`bg-white border-l-8 p-6 rounded-lg shadow-sm hover:shadow-md transition-shadow flex flex-col gap-3`}
                                        style={{ borderLeftColor: coresQualis[artigo.qualis as keyof typeof coresQualis] || coresQualis['N/A'] }} // Aplica a cor do Qualis
                                    >
                                        <Link href={`/producao/${artigo.producoes_id}`} className="block">
                                            <div className="flex justify-between items-start mb-2">
                                                <h3 className="text-xl font-semibold text-slate-900 leading-tight pr-4">{artigo.nomeartigo}</h3>
                                                {usandoIA && artigo.similaridade !== undefined && (
                                                    <span className={`px-3 py-1 rounded-full text-xs font-bold whitespace-nowrap ${artigo.usou_ia ? 'bg-purple-100 text-purple-700' : 'bg-blue-100 text-blue-700'}`}>
                                                        {artigo.usou_ia ? `Match IA: ${(artigo.similaridade * 100).toFixed(1)}%` : 'Busca por Palavra-chave'}
                                                    </span>
                                                )}
                                            </div>
                                            <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-slate-600">
                                                <p><span className="font-medium text-slate-700">Qualis:</span> {artigo.qualis || 'N/A'}</p>
                                                <p><span className="font-medium text-slate-700">Ano:</span> {artigo.anoartigo}</p>
                                                {/* <p><span className="font-medium text-slate-700">Periódico:</span> {artigo.periodico || 'N/A'}</p> */}
                                            </div>
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        ) : ( 
                            <p className="text-center text-lg text-slate-600 mt-8">Nenhum artigo encontrado. Tente refinar sua busca.</p>
                        )}
                    </>
                )}
            </section>
        </div>
    );
}
