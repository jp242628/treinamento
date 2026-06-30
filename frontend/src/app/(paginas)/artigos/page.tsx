'use client';

import { useEffect, useState } from "react";
import { Artigo } from "@/core/artigos";
import { getTodosArtigos, buscarArtigosSemantica } from "@/services/artigos";

export default function ArtigosBuscaGeral() {
    const [artigos, setArtigos] = useState<any[]>([]);
    const [termoBusca, setTermoBusca] = useState("");
    const [carregando, setCarregando] = useState(true);
    const [usandoIA, setUsandoIA] = useState(false);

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

    return (
        <div className="flex flex-col gap-5">
            <h1 className="text-3xl font-bold text-[#153050]">Busca Inteligente (IA Semântica)</h1>
            
            <form onSubmit={executarBuscaInteligente} className="flex gap-4 bg-slate-200 p-4 rounded-md shadow-sm">
                <input 
                    type="text" 
                    placeholder="Descreva o tema que procura (Ex: inovações no ensino e tecnologia)..." 
                    value={termoBusca}
                    onChange={(e) => setTermoBusca(e.target.value)}
                    className="flex-1 p-3 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-purple-500 text-black text-lg"
                />
                <button type="submit" className="bg-purple-600 text-white px-6 py-3 rounded-md font-bold hover:bg-purple-700 transition-colors">
                    Pesquisar com IA
                </button>
            </form>

            {carregando ? (
                <p className="text-lg text-gray-600 mt-4">A consultar a rede neural vetorial...</p>
            ) : (
                <>
                    <p className="text-sm text-gray-500 font-semibold">
                        A mostrar {artigos.length} artigo(s) {usandoIA && "ordenados por relevância semântica"}
                    </p>
                    <ul className="flex flex-col gap-4">
                        {Array.isArray(artigos) && artigos.length > 0 ? (
                            artigos.map((artigo: any) => (
                                <li
                                    className={`flex flex-col gap-2 bg-white border-l-4 px-4 py-3 rounded-md shadow-sm ${usandoIA ? 'border-purple-500' : 'border-sky-500'}`}
                                    key={artigo.producoes_id}
                                >
                                    <div className="flex justify-between items-start">
                                        <p className="text-lg font-medium text-slate-800 w-4/5">{artigo.nomeartigo}</p>
                                        
                                        {/* Mostra a tag de IA ou a tag de Texto Exato dependendo do Fallback */}
                                        {usandoIA && artigo.similaridade !== undefined && (
                                            <span className={`px-2 py-1 rounded text-xs font-bold whitespace-nowrap ${artigo.usou_ia ? 'bg-purple-100 text-purple-800' : 'bg-blue-100 text-blue-800'}`}>
                                                {artigo.usou_ia ? `Match IA: ${(artigo.similaridade * 100).toFixed(1)}%` : 'Busca por Palavra-chave'}
                                            </span>
                                        )}
                                    </div>
                                    <div className="flex gap-6 text-sm text-slate-600 mt-1">
                                        <p><span className="font-semibold text-slate-700">Qualis:</span> {artigo.qualis || 'N/A'}</p>
                                        <p><span className="font-semibold text-slate-700">Ano:</span> {artigo.anoartigo}</p>
                                    </div>
                                </li>
                            ))
                        ) : (
                            <div className="bg-orange-100 border-l-4 border-orange-500 text-orange-700 p-4 rounded-md mt-4">
                                Nenhum artigo encontrado. Tente outros termos.
                            </div>
                        )}
                    </ul>
                </>
            )}
        </div>
    );
}