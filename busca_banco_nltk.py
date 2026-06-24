import os
import psycopg2
import nltk
from dotenv import load_dotenv

# Carrega as variáveis do arquivo .env
load_dotenv()

# =============================================================================
# CONFIGURAÇÃO DA CONEXÃO VIA VARIÁVEIS DE AMBIENTE
# =============================================================================
def conectar_banco():
    return psycopg2.connect(
        host=os.getenv('DB_HOST'),
        port=os.getenv('DB_PORT'),
        database=os.getenv('DB_NAME'),
        user=os.getenv('DB_USER'),
        password=os.getenv('DB_PASS')
    )

def integrar_postgres_nltk():
    conn = None
    try:
        print("--- Conectando ao Banco (via .env)... ---")
        conn = conectar_banco()
        cur = conn.cursor()

        # Consulta usando Full-Text Search
        query = """
            SELECT nomeartigo 
            FROM producoes 
            WHERE tsv_nomeartigo @@ to_tsquery('portuguese', 'covid');
        """
        cur.execute(query)
        artigos = cur.fetchall()
        
        if not artigos:
            print("Nenhum artigo encontrado.")
            return

        print(f"Sucesso! {len(artigos)} artigos recuperados.\n")

        # Configuração do NLTK
        tagger = nltk.DefaultTagger('N')

        for i, (titulo,) in enumerate(artigos, 1):
            print(f"Processando #{i}: {titulo}")
            tokens = nltk.word_tokenize(titulo, language='portuguese')
            tags = tagger.tag(tokens)
            print(f"Tags: {tags}\n" + "-"*30)

        cur.close()

    except Exception as error:
        print(f"Erro de conexão ou processamento: {error}")
    
    finally:
        if conn is not None:
            conn.close()
            print("--- Conexão encerrada. ---")

if __name__ == "__main__":
    integrar_postgres_nltk()