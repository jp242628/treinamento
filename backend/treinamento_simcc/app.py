from flask import Flask, jsonify
from rest.rest_pesquisador import rest_pesquisador
from rest.rest_producao import rest_producao
from flask_cors import CORS # no topo do arquivo

app = Flask(__name__)
CORS(app)
app.register_blueprint(rest_pesquisador)
app.register_blueprint(rest_producao)


@app.route("/", methods=["GET"])
def home():
    return jsonify({"Hellow World": "🪄"})


if __name__ == "__main__":
    app.run()
