"""Sert l'app sur cet ordinateur seulement : npm start, puis http://localhost:4173

`python3 -m http.server` ne garde que 5 connexions en attente. L'app demande des dizaines
de fichiers d'un coup : certains étaient refusés, et la page restait blanche.
"""
import functools
import http.server
import pathlib
import sys

PORT = int(sys.argv[1]) if len(sys.argv) > 1 else 4173
DOSSIER = pathlib.Path(__file__).resolve().parent.parent


class Serveur(http.server.ThreadingHTTPServer):
    request_queue_size = 128


if __name__ == "__main__":
    fichiers = functools.partial(http.server.SimpleHTTPRequestHandler, directory=str(DOSSIER))
    try:
        serveur = Serveur(("127.0.0.1", PORT), fichiers)
    except OSError as e:
        sys.exit(f"Impossible d'ouvrir le port {PORT} : {e.strerror}. L'app est peut-être déjà ouverte : http://localhost:{PORT}")
    print(f"Leopo est ouverte : http://localhost:{PORT} (Ctrl+C pour arrêter)", flush=True)
    try:
        serveur.serve_forever()
    except KeyboardInterrupt:
        print()
