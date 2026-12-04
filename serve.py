#!/usr/bin/env python3
"""Run the TCA Timer on your own computer:  python3 serve.py   then open http://localhost:8080"""
import http.server,socketserver,os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
class H(http.server.SimpleHTTPRequestHandler):
    extensions_map={**http.server.SimpleHTTPRequestHandler.extensions_map,'.webmanifest':'application/manifest+json','.js':'text/javascript'}
with socketserver.TCPServer(('',8080),H) as s:
    print('TCA Timer: http://localhost:8080   (Ctrl+C to stop)');s.serve_forever()
