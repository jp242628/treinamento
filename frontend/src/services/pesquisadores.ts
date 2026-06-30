export default async function getPesquisadores() {
    const response = await fetch("http://127.0.0.1:5000/pesquisador", { cache: 'no-store' });
    return response.json();
}

export async function getMetricasPesquisador(id: string) {
    try {
        const response = await fetch(`http://127.0.0.1:5000/pesquisador/${id}/metricas`, { cache: 'no-store' });
        if (!response.ok) return null;
        return response.json();
    } catch (error) {
        return null;
    }
}