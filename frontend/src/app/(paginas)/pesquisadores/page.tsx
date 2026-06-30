import { use } from "react";
import Link from "next/link";
import { Pesquisador } from "@/core/pesquisadores";
import getPesquisadores from "@/services/pesquisadores";

export default function Pesquisadores() {
    const pesquisadores = use(getPesquisadores());

    return (
        <div>
            <h1 className="text-2xl font-bold">Pesquisadores</h1>
            <ul className="flex flex-col gap-3 mt-7">
                {pesquisadores.map((pesquisador: Pesquisador) => (
                    <li
                        className="flex flex-col gap-3 bg-slate-300 px-3 py-2 rounded-md transition-all text-white"
                        key={pesquisador.pesquisadores_id}
                    >
                        <p className="flex justify-between items-center bg-slate-400 rounded-md p-2 mt-2">
                            <span className="text-lg font-semibold">Pesquisador: {pesquisador.nome}</span>
                            <span className="text-lg font-semibold">ID Lattes: {pesquisador.lattes_id}</span>
                        </p>
                        {/* Botão para ir para a página de artigos daquele pesquisador */}
                        <Link 
                            href={`/artigos/${pesquisador.pesquisadores_id}`}
                            className="bg-blue-600 hover:bg-blue-700 text-center py-1 rounded-md mt-2 transition-colors"
                        >
                            Ver Produções Científicas
                        </Link>
                    </li>
                ))}
            </ul>
        </div>
    );
}