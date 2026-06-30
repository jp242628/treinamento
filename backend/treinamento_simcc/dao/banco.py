import os
from pathlib import Path

import psycopg2


def _carregar_env_local():
    candidatos = [
        Path(__file__).resolve().parents[2] / ".env",
        Path(__file__).resolve().parents[3] / ".env",
    ]

    for arquivo_env in candidatos:
        if not arquivo_env.exists():
            continue

        with arquivo_env.open(encoding="utf-8") as arquivo:
            for linha in arquivo:
                linha = linha.strip()
                if not linha or linha.startswith("#") or "=" not in linha:
                    continue

                chave, valor = linha.split("=", 1)
                os.environ.setdefault(chave.strip(), valor.strip())


_carregar_env_local()


class Connection:
    def __init__(
        self,
        database: str = os.getenv("DB_NAME"),
        user: str = os.getenv("DB_USER"),
        password: str = os.getenv("DB_PASS"),
        host: str = os.getenv("DB_HOST"),
        port: int = int(os.getenv("DB_PORT")),
    ):
        self.database = database
        self.user = user
        self.password = password
        self.host = host
        self.port = port
        self.connection = None

    def __enter__(self):
        self.connection = psycopg2.connect(
            dbname=self.database,
            user=self.user,
            host=self.host,
            password=self.password,
            port=self.port,
        )
        return self

    def __exit__(self, exc_type, exc_value, traceback):
        if self.connection:
            try:
                self.connection.close()
            except Exception as e:
                print(f"Erro ao fechar a conexão: {e}")
                raise

    def select(self, script_sql: str, parameters: list = []):
        with self.connection.cursor() as cursor:
            cursor.execute(script_sql, parameters)
            return cursor.fetchall()

    def exec(self, script_sql: str, parameters: list = []):
        with self.connection.cursor() as cursor:
            cursor.execute(script_sql, parameters)
            self.connection.commit()

    def execmany(self, script_sql: str, parameters: list = []):
        with self.connection.cursor() as cursor:
            cursor.executemany(script_sql, parameters)
            self.connection.commit()
