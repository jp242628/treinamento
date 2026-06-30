from flask import Blueprint, jsonify, request

from dao import producao_dao
from model.producao import Producao


rest_producao = Blueprint("rest_producao", __name__)


@rest_producao.route("/producoes", methods=["GET"])
def consultar_producoes():
    lista = producao_dao.consultar_producoes()
    return jsonify(lista)


@rest_producao.route("/producoes/<string:producoes_id>", methods=["GET"])
def consultar_producao_por_id(producoes_id):
    producao = producao_dao.consultar_producao_por_id(producoes_id)
    if producao is None:
        return jsonify({"erro": "Produção não encontrada"}), 404

    return jsonify(producao)


@rest_producao.route("/producoes/pesquisador/<string:pesquisador_id>", methods=["GET"])
def consultar_producoes_por_pesquisador(pesquisador_id):
    lista = producao_dao.listar_por_pesquisador(pesquisador_id)
    return jsonify(lista)


@rest_producao.route("/producoes", methods=["POST"])
def inserir_producao():
    dados = request.get_json(silent=True) or {}

    # Se o campo 'qualis' for obrigatório no envio, adicione dados.get("qualis") nesta lista
    if not all(
        [
            dados.get("pesquisadores_id"),
            dados.get("issn"),
            dados.get("nomeartigo"),
            dados.get("anoartigo"),
        ]
    ):
        return jsonify({"erro": "Campos obrigatórios: pesquisadores_id, issn, nomeartigo e anoartigo"}), 400

    producao = Producao(
        producoes_id=dados.get("producoes_id"),
        pesquisadores_id=dados.get("pesquisadores_id"),
        issn=dados.get("issn"),
        nomeartigo=dados.get("nomeartigo"),
        anoartigo=dados.get("anoartigo"),
        qualis=dados.get("qualis"),
    )

    nova_producao = producao_dao.inserir_producao(producao)
    return jsonify(nova_producao), 201


@rest_producao.route("/producoes/<string:producoes_id>", methods=["PUT"])
def atualizar_producao(producoes_id):
    dados = request.get_json(silent=True) or {}

    if not all(
        [
            dados.get("pesquisadores_id"),
            dados.get("issn"),
            dados.get("nomeartigo"),
            dados.get("anoartigo"),
        ]
    ):
        return jsonify({"erro": "Campos obrigatórios: pesquisadores_id, issn, nomeartigo e anoartigo"}), 400

    producao = Producao(
        pesquisadores_id=dados.get("pesquisadores_id"),
        issn=dados.get("issn"),
        nomeartigo=dados.get("nomeartigo"),
        anoartigo=dados.get("anoartigo"),
        qualis=dados.get("qualis"),
    )

    producao_atualizada = producao_dao.atualizar_producao(producoes_id, producao)
    if producao_atualizada is None:
        return jsonify({"erro": "Produção não encontrada"}), 404

    return jsonify(producao_atualizada)


@rest_producao.route("/producoes/<string:producoes_id>", methods=["DELETE"])
def deletar_producao(producoes_id):
    deletado = producao_dao.deletar_producao(producoes_id)
    if not deletado:
        return jsonify({"erro": "Produção não encontrada"}), 404

    return jsonify({"mensagem": "Produção removida com sucesso"})

@rest_producao.route('/producoes/busca', methods=['GET'])
def busca_inteligente():
    termo = request.args.get('q', '')
    
    if not termo:
        return jsonify({"erro": "Parâmetro 'q' é obrigatório"}), 400
        
    try:
        # Chama a função semântica do DAO
        resultados = producao_dao.buscar_por_semantica(termo)
        return jsonify(resultados), 200
    except Exception as e:
        print(f"Erro na busca semântica: {e}")
        return jsonify({"erro": "Erro interno na busca"}), 500