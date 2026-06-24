import nltk

# =============================================================================
# BLOCO 1: DOWNLOADS ESSENCIAIS
# =============================================================================
nltk.download('punkt', quiet=True)
nltk.download('punkt_tab', quiet=True)
nltk.download('stopwords', quiet=True)
nltk.download('rslp', quiet=True)
nltk.download('mac_morpho', quiet=True)

print("--- Recursos baixados com sucesso! ---\n")

# =============================================================================
# BLOCO 2: PRÉ-PROCESSAMENTO
# =============================================================================
titulo_producao = "Desenvolvimento de um Projeto Python Integrado ao PostgreSQL com a Extensão pgvector para Dados Vetoriais"

# Tokenização: Exatamente como o tsvector faz no banco, mas aqui no Python
tokens = nltk.word_tokenize(titulo_producao, language='portuguese')

print("--- Análise da Produção Científica ---")
print(f"Título: {titulo_producao}")
print(f"Tokens extraídos: {tokens}\n")

# =============================================================================
# BLOCO 3: CONSTRUINDO O TAGGER (Seção 5.4.1.1 do Tutorial)
# =============================================================================
print("--- Treinando o Etiquetador (Tagger) ---")
palavras_etiquetadas = nltk.corpus.mac_morpho.tagged_words()
tags = [tag for (palavra, tag) in palavras_etiquetadas]

tag_mais_frequente = nltk.FreqDist(tags).max()
print(f"A classe gramatical mais frequente no português é: '{tag_mais_frequente}' (Substantivo)\n")

default_tagger = nltk.DefaultTagger(tag_mais_frequente)
resultado_final = default_tagger.tag(tokens)

print("--- Resultado da Etiquetagem no Título da Produção ---")
# Imprimindo de uma forma mais bonita e fácil de ler na apresentação:
for palavra, tag in resultado_final:
    print(f"{palavra.ljust(20)} -> {tag}")

# Nota: Como é um DefaultTagger, ele vai chutar que todas as palavras do 
# título do seu artigo são Substantivos ('N'). No tutorial avançado, 
# treinaríamos taggers com Bigramas para ele saber a diferença entre o que é 
# preposição ('de', 'com') e o que é substantivo.