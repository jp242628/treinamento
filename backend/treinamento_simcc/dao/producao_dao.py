from pprint import pprint

import pandas as pd

from langchain_openai import OpenAIEmbeddings
from dao.banco import Connection
from model.producao import Producao


def _converter_registros(registro):
    df = pd.DataFrame(
        registro,
        columns=[
            "producoes_id",
            "pesquisadores_id",
            "issn",
            "nomeartigo",
            "anoartigo",
            "qualis",
        ],
    )

    df = df.fillna("")

    lista_de_producoes = list()
    for _, dados in df.iterrows():
        producao = Producao()
        producao.producoes_id = dados["producoes_id"]
        producao.pesquisadores_id = dados["pesquisadores_id"]
        producao.issn = dados["issn"]
        producao.nomeartigo = dados["nomeartigo"]
        producao.anoartigo = dados["anoartigo"]
        producao.qualis = dados["qualis"]
        lista_de_producoes.append(producao.gerar_json())

    return lista_de_producoes


def consultar_producoes():
    script_sql = """
        SELECT
            producoes_id,
            pesquisadores_id,
            issn,
            nomeartigo,
            anoartigo,
            qualis
        FROM
            producoes
        ORDER BY
            anoartigo DESC, nomeartigo;
    """

    with Connection() as conn:
        registro = conn.select(script_sql)

    pprint(registro)
    return _converter_registros(registro)


def consultar_producao_por_id(producoes_id: str):
    script_sql = """
        SELECT
            producoes_id,
            pesquisadores_id,
            issn,
            nomeartigo,
            anoartigo,
            qualis
        FROM
            producoes
        WHERE
            producoes_id = %s;
    """

    with Connection() as conn:
        registro = conn.select(script_sql, [producoes_id])

    if not registro:
        return None

    lista = _converter_registros(registro)
    return lista[0]


def inserir_producao(producao: Producao):
    script_sql = """
        INSERT INTO producoes (
            producoes_id,
            pesquisadores_id,
            issn,
            nomeartigo,
            anoartigo,
            qualis
        )
        VALUES (%s, %s, %s, %s, %s, %s)
        RETURNING
            producoes_id,
            pesquisadores_id,
            issn,
            nomeartigo,
            anoartigo,
            qualis;
    """

    with Connection() as conn:
        registro = conn.select(
            script_sql,
            [
                producao.producoes_id,
                producao.pesquisadores_id,
                producao.issn,
                producao.nomeartigo,
                producao.anoartigo,
                producao.qualis,
            ],
        )

    if not registro:
        return None

    return _converter_registros(registro)[0]


def atualizar_producao(producoes_id: str, producao: Producao):
    script_sql = """
        UPDATE producoes
        SET
            pesquisadores_id = %s,
            issn = %s,
            nomeartigo = %s,
            anoartigo = %s,
            qualis = %s
        WHERE
            producoes_id = %s
        RETURNING
            producoes_id,
            pesquisadores_id,
            issn,
            nomeartigo,
            anoartigo,
            qualis;
    """

    with Connection() as conn:
        registro = conn.select(
            script_sql,
            [
                producao.pesquisadores_id,
                producao.issn,
                producao.nomeartigo,
                producao.anoartigo,
                producao.qualis,
                producoes_id,
            ],
        )

    if not registro:
        return None

    return _converter_registros(registro)[0]


def deletar_producao(producoes_id: str):
    script_sql = """
        DELETE FROM producoes
        WHERE producoes_id = %s
        RETURNING producoes_id;
    """

    with Connection() as conn:
        registro = conn.select(script_sql, [producoes_id])

    return bool(registro)


def listar_por_pesquisador(pesquisador_id: str):
    script_sql = """
        SELECT
            producoes_id,
            pesquisadores_id,
            issn,
            nomeartigo,
            anoartigo,
            qualis
        FROM
            producoes
        WHERE
            pesquisadores_id = %s
        ORDER BY
            anoartigo DESC, nomeartigo;
    """

    with Connection() as conn:
        registro = conn.select(script_sql, [pesquisador_id])

    return _converter_registros(registro)

def buscar_por_semantica(termo_busca, limite=10):
    from dao.banco import Connection
    import pandas as pd
    from langchain_openai import OpenAIEmbeddings

    try:
        # TENTATIVA 1: Busca Semântica com Inteligência Artificial (OpenAI)
        embeddings_model = OpenAIEmbeddings(model="text-embedding-3-small")
        vetor_busca = embeddings_model.embed_query(termo_busca)
        vetor_str = str(vetor_busca)
        
        query = """
            SELECT producoes_id, pesquisadores_id, issn, nomeartigo, anoartigo, qualis,
                   1 - (embedding <=> %s) AS similaridade,
                   true AS usou_ia
            FROM producoes
            WHERE embedding IS NOT NULL
            ORDER BY embedding <=> %s
            LIMIT %s
        """
        with Connection() as conn:
            df = pd.read_sql_query(query, conn.connection, params=(vetor_str, vetor_str, limite))

    except Exception as e:
        # TENTATIVA 2 (FALLBACK): A IA falhou! Caindo para a Busca Lexical (tsvector)
        print(f"⚠️ Aviso: IA falhou ({e}). Iniciando busca de emergência (Lexical)...")
        
        # Usamos o plainto_tsquery para transformar o texto do usuário em formato de busca do Postgres
        query_fallback = """
            SELECT producoes_id, pesquisadores_id, issn, nomeartigo, anoartigo, qualis,
                   ts_rank(tsv_nomeartigo, plainto_tsquery('portuguese', %s)) AS similaridade,
                   false AS usou_ia
            FROM producoes
            WHERE tsv_nomeartigo @@ plainto_tsquery('portuguese', %s)
            ORDER BY similaridade DESC
            LIMIT %s
        """
        with Connection() as conn:
            df = pd.read_sql_query(query_fallback, conn.connection, params=(termo_busca, termo_busca, limite))
    
    # Limpeza e formatação final (serve para ambos os casos)
    df = df.fillna("")
    
    if not df.empty:
        df['similaridade'] = df['similaridade'].round(4)
        
    return df.to_dict(orient='records')