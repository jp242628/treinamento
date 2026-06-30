from flask import jsonify, Blueprint, request
from dao import dao_pesquisadores
import requests
from dao.banco import Connection


rest_pesquisador = Blueprint("rest_pesquisador", __name__)


@rest_pesquisador.route("/pesquisador", methods=["GET"])
def consultar_pesquisadores():
    lista = dao_pesquisadores.consultar_pesquisadores()
    return jsonify(lista)

@rest_pesquisador.route('/pesquisador/<string:pesquisadores_id>/metricas', methods=['GET'])
def obter_metricas_openalex(pesquisadores_id):
    # 1. Buscar o nome do pesquisador no nosso banco PostgreSQL
    with Connection() as conn:
        registro = conn.select("SELECT nome FROM pesquisadores WHERE pesquisadores_id = %s", [pesquisadores_id])
    
    if not registro:
        return jsonify({"erro": "Pesquisador não encontrado"}), 404
        
    nome_pesquisador = registro[0][0] # Pega a primeira coluna da primeira linha
    
    # 2. Consultar a API do OpenAlex buscando pelo nome
    # O OpenAlex é amigável e busca por aproximação
    url = f"https://api.openalex.org/authors?search={nome_pesquisador}"
    
    try:
        response = requests.get(url)
        dados = response.json()
        
        # Verifica se o OpenAlex encontrou alguém com esse nome
        if dados.get("meta", {}).get("count", 0) > 0:
            # Pega o primeiro autor retornado (que pela relevância é o mais provável)
            autor = dados["results"][0]
            
            metricas = {
                "nome_encontrado_openalex": autor.get("display_name"),
                "total_trabalhos": autor.get("works_count"),
                "total_citacoes": autor.get("cited_by_count"),
                "h_index": autor.get("summary_stats", {}).get("h_index"),
                "i10_index": autor.get("summary_stats", {}).get("i10_index")
            }
            return jsonify(metricas), 200
        else:
            return jsonify({"erro": "Métricas não encontradas no OpenAlex para este nome."}), 404
            
    except Exception as e:
        print(f"Erro ao consultar OpenAlex: {e}")
        return jsonify({"erro": "Falha na comunicação com a API OpenAlex"}), 500