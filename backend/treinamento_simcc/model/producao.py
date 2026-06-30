class Producao:
    producoes_id = str()
    pesquisadores_id = str()
    issn = str()
    nomeartigo = str()
    anoartigo = int()
    qualis = str()

    def __init__(
        self,
        producoes_id=None,
        pesquisadores_id=None,
        issn=None,
        nomeartigo=None,
        anoartigo=None,
        qualis=None,
    ):
        self.producoes_id = producoes_id
        self.pesquisadores_id = pesquisadores_id
        self.issn = issn
        self.nomeartigo = nomeartigo
        self.anoartigo = anoartigo
        self.qualis = qualis

    def gerar_json(self) -> dict:
        producao = {
            "producoes_id": self.producoes_id,
            "pesquisadores_id": self.pesquisadores_id,
            "issn": self.issn,
            "nomeartigo": self.nomeartigo,
            "anoartigo": self.anoartigo,
            "qualis": self.qualis,
        }
        return producao