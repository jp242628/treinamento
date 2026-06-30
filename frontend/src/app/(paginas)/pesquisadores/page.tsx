import { use } from "react";
import Link from "next/link";
import { Pesquisador } from "@/core/pesquisadores";
import getPesquisadores from "@/services/pesquisadores";
import { UserRound } from "lucide-react"; // Importa o ícone UserRound

export default function Pesquisadores() {
    const pesquisadores: Pesquisador[] = use(getPesquisadores());

    return (
        <div className="flex flex-col gap-8 py-8">
            {/* Cabeçalho da Página */}
            <div className="text-center">
                <h1 className="text-4xl font-extrabold text-slate-800 mb-2">Corpo de Pesquisadores</h1>
                <p className="text-lg text-slate-600">Selecione um perfil para visualizar o dashboard de produções e métricas.</p>
            </div>

            {/* Grid de Cards dos Pesquisadores */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {pesquisadores.map((pesquisador: Pesquisador) => (
                    <div
                        key={pesquisador.pesquisadores_id}
                        className="bg-white rounded-xl border border-slate-200 shadow-md p-6 flex flex-col items-center transition-all hover:shadow-lg hover:-translate-y-1"
                    >
                        {/* Avatar/Ícone */}
                        <div className="bg-sky-100 text-sky-600 p-4 rounded-full mb-4">
                            <UserRound className="h-12 w-12" /> {/* Ícone UserRound */}
                        </div>

                        {/* Informações do Pesquisador */}
                        <h2 className="text-xl font-bold text-center text-slate-800 mb-2 line-clamp-2">{pesquisador.nome}</h2>
                        <p className="text-sm text-center text-slate-500 mb-6">ID Lattes: {pesquisador.lattes_id}</p>

                        {/* Botão de Ação */}
                        <Link
                            href={`/artigos/${pesquisador.pesquisadores_id}`} // Mantém o link para /artigos/[id]
                            className="w-full block text-center bg-sky-500 text-white py-3 rounded-lg font-semibold hover:bg-sky-600 transition-colors"
                        >
                            Ver Dashboard
                        </Link>
                    </div>
                ))}
            </div>
        </div>
    );
}