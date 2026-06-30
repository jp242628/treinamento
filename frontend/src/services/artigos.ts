export default async function getArtigosPorPesquisador(pesquisador_id: string) {
    const response = await fetch(`http://127.0.0.1:5000/producoes/pesquisador/${pesquisador_id}`, { cache: 'no-store' });
    return response.json();
}

export async function getTodosArtigos() {
    const response = await fetch("http://127.0.0.1:5000/producoes", { cache: 'no-store' });
    return response.json();
}

export async function buscarArtigosSemantica(termo: string) {
    const response = await fetch(`http://127.0.0.1:5000/producoes/busca?q=${termo}`, { cache: 'no-store' });
    return response.json();
}

export async function getArtigoPorId(id: string) {
    try {
        const response = await fetch(`http://127.0.0.1:5000/producoes/${id}`, { cache: 'no-store' });
        if (!response.ok) return null;
        return response.json();
    } catch (error) { return null; }
}