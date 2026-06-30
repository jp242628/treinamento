import os
from dotenv import load_dotenv
import psycopg2
from langchain_openai import OpenAIEmbeddings

# Carrega as variáveis do .env (Banco de dados e OpenAI)
load_dotenv()

def gerar_vetores_producoes():
    print("Conectando ao banco de dados...")
    # Usa as variáveis do seu .env
    conexao = psycopg2.connect(
        host=os.getenv("DB_HOST"),
        port=os.getenv("DB_PORT"),
        dbname=os.getenv("DB_NAME"),
        user=os.getenv("DB_USER"),
        password=os.getenv("DB_PASS")
    )
    cursor = conexao.cursor()

    # Inicializa o modelo de embeddings da OpenAI
    print("Inicializando o LangChain OpenAI Embeddings...")
    embeddings_model = OpenAIEmbeddings(model="text-embedding-3-small")

    # Busca produções que ainda não têm embedding
    cursor.execute("SELECT producoes_id, nomeartigo FROM producoes WHERE embedding IS NULL")
    registros = cursor.fetchall()
    
    if not registros:
        print("Todos os artigos já possuem embeddings!")
        return

    print(f"Gerando embeddings para {len(registros)} artigos. Isso pode levar alguns segundos...")
    
    for producoes_id, nomeartigo in registros:
        if nomeartigo:
            # Pede à OpenAI para transformar o título em um vetor de 1536 números
            vetor = embeddings_model.embed_query(nomeartigo)
            
            # Salva o vetor de volta no PostgreSQL
            cursor.execute(
                "UPDATE producoes SET embedding = %s WHERE producoes_id = %s",
                (vetor, producoes_id)
            )
            conexao.commit()
            
    print("Vetorização concluída com sucesso!")
    cursor.close()
    conexao.close()

if __name__ == "__main__":
    gerar_vetores_producoes()