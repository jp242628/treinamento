-- =============================================================================
-- SCRIPT: Implementação de Full-Text Search (FTS) na tabela 'producoes'
-- OBJETIVO: Otimizar buscas textuais nos títulos dos artigos
-- AUTOR: DBA Especialista PostgreSQL
-- =============================================================================

-- PASSO 1: Adicionar a coluna tsvector
-- Esta coluna armazenará a versão "lexicográfica" processada do texto.
ALTER TABLE producoes 
ADD COLUMN tsv_nomeartigo tsvector;

-- PASSO 2: Popular a nova coluna com os dados existentes
-- Usamos 'portuguese' para garantir que stop words (de, com, o) sejam ignoradas
-- e que o radical das palavras seja extraído corretamente.
UPDATE producoes 
SET tsv_nomeartigo = to_tsvector('portuguese', COALESCE(nomeartigo, ''));

-- PASSO 3: Criar um índice GIN (Generalized Inverted Index)
-- O índice GIN é o padrão ouro para FTS, permitindo buscas em milissegundos
-- mesmo em tabelas com milhões de registros.
CREATE INDEX idx_producoes_tsv_nomeartigo ON producoes USING GIN (tsv_nomeartigo);

-- PASSO 4: Criar a Trigger Function e a Trigger
-- Isso garante que a coluna tsvector esteja sempre sincronizada com o nomeartigo.

-- 4.1: Criar a função que processa o texto
CREATE OR REPLACE FUNCTION producoes_tsvector_trigger_fn() 
RETURNS trigger AS $$BEGIN
  -- Atualiza o tsvector sempre que o nome do artigo for inserido ou alterado
  NEW.tsv_nomeartigo := to_tsvector('portuguese', COALESCE(NEW.nomeartigo, ''));
  RETURN NEW;
END$$ LANGUAGE plpgsql;

-- 4.2: Criar a Trigger associada à tabela
CREATE TRIGGER trg_atualiza_tsv_nomeartigo
BEFORE INSERT OR UPDATE OF nomeartigo ON producoes
FOR EACH ROW
EXECUTE FUNCTION producoes_tsvector_trigger_fn();

-- =============================================================================
-- EXEMPLOS PRÁTICOS DE CONSULTA
-- =============================================================================

-- EXEMPLO 1: Busca simples por uma palavra (ex: Educação)
-- O to_tsquery vai converter 'Educação' na sua raiz e buscar no índice.
SELECT 
    p.nome AS pesquisador,
    prod.nomeartigo,
    prod.anoartigo
FROM producoes prod
JOIN pesquisadores p ON p.pesquisadores_id = prod.pesquisadores_id
WHERE prod.tsv_nomeartigo @@ to_tsquery('portuguese', 'Educação')
ORDER BY prod.anoartigo DESC;

-- EXEMPLO 2: Busca combinada (AND) - Artigos que contenham 'Bahia' E 'COVID-19'
-- O operador & representa o AND lógico no tsquery.
SELECT 
    p.nome AS pesquisador,
    prod.nomeartigo
FROM producoes prod
JOIN pesquisadores p ON p.pesquisadores_id = prod.pesquisadores_id
WHERE prod.tsv_nomeartigo @@ to_tsquery('portuguese', 'Bahia & COVID-19');

-- EXEMPLO 3: Busca por prefixo ou variação (OR) - 'Computação' OU 'Software'
-- O operador | representa o OR lógico.
SELECT 
    p.nome AS pesquisador,
    prod.nomeartigo,
    prod.issn
FROM producoes prod
JOIN pesquisadores p ON p.pesquisadores_id = prod.pesquisadores_id
WHERE prod.tsv_nomeartigo @@ to_tsquery('portuguese', 'Computação | Software')
LIMIT 10;

-- EXEMPLO 4: Demonstração de Geração de Lexemas (Depuração)
-- Útil para entender como o PostgreSQL "enxerga" o texto após remover 
-- preposições (stopwords) e aplicar o radical (stemming).
SELECT 
    'Os computadores estão evoluindo na educação' AS texto_original,
    to_tsvector('portuguese', 'Os computadores estão evoluindo na educação') AS tokens_gerados;

-- EXEMPLO 5: Ranqueamento por Relevância (ts_rank)
-- Ordena os resultados com base na frequência e proximidade dos termos.
-- Ideal para quando o usuário faz uma busca ampla (OR).
SELECT 
    p.nome AS pesquisador,
    prod.nomeartigo,
    ts_rank(prod.tsv_nomeartigo, query) AS relevancia
FROM producoes prod
JOIN pesquisadores p ON p.pesquisadores_id = prod.pesquisadores_id,
to_tsquery('portuguese', 'Saúde | Tecnologia') query -- Definimos a query uma vez para usar no SELECT e WHERE
WHERE prod.tsv_nomeartigo @@ query
ORDER BY relevancia DESC; -- O artigo com maior ocorrência dos termos aparece primeiro

-- EXEMPLO 6: Destaque de Texto para Front-end (ts_headline)
-- A função ts_headline marca os termos encontrados no texto original.
-- Configuramos para envolver a palavra em tags HTML <b>.
SELECT 
    p.nome AS pesquisador,
    ts_headline('portuguese', prod.nomeartigo, query, 
                'StartSel=<b>, StopSel=</b>, MaxWords=50, MinWords=15') AS titulo_com_highlight
FROM producoes prod
JOIN pesquisadores p ON p.pesquisadores_id = prod.pesquisadores_id,
to_tsquery('portuguese', 'Sistema') query
WHERE prod.tsv_nomeartigo @@ query;

-- EXEMPLO 7: Busca com Filtro de Relacionamento (JOIN Complexo)
-- Filtra artigos que contenham o termo 'Revisão', mas apenas para um pesquisador específico.
-- Aqui demonstramos a integração do FTS com filtros relacionais padrão.
SELECT 
    p.nome AS pesquisador,
    prod.nomeartigo,
    prod.anoartigo
FROM producoes prod
INNER JOIN pesquisadores p ON p.pesquisadores_id = prod.pesquisadores_id
WHERE prod.tsv_nomeartigo @@ to_tsquery('portuguese', 'Revisão')
  AND p.nome ILIKE '%Hugo%' -- Filtro relacional comum
ORDER BY prod.anoartigo DESC;