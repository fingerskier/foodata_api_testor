"""Exercise an existing production build; needs Python 3, Chromium and chromedriver."""
import functools
import json
import os
from pathlib import Path
import socket
import subprocess
import threading
import time
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from urllib.error import HTTPError
from urllib.request import Request, urlopen

BUILD = Path(__file__).resolve().parents[1] / 'build'
PREFIX = '/foodata_api_testor/'


class Pages(SimpleHTTPRequestHandler):
    def do_GET(self):
        if not self.path.startswith(PREFIX):
            self.send_error(404)
            return
        self.path = self.path[len(PREFIX) - 1:]
        super().do_GET()

    def log_message(self, format, *args):
        pass


def main():
    assert (BUILD / 'index.html').is_file(), 'Run npm run build first'
    handler = functools.partial(Pages, directory=str(BUILD))
    with ThreadingHTTPServer(('127.0.0.1', 0), handler) as server, socket.socket() as reserve:
        threading.Thread(target=server.serve_forever, daemon=True).start()
        home = f'http://127.0.0.1:{server.server_port}{PREFIX}'
        reserve.bind(('127.0.0.1', 0))
        port = reserve.getsockname()[1]
        reserve.close()
        driver = subprocess.Popen(['chromedriver', f'--port={port}'], stdout=subprocess.DEVNULL)
        session = None

        def command(path, body=None, method=None):
            data = json.dumps(body).encode() if body is not None else None
            req = Request(f'http://127.0.0.1:{port}{path}', data, {'Content-Type': 'application/json'}, method=method)
            try:
                with urlopen(req, timeout=25) as response:
                    return json.load(response)['value']
            except HTTPError as exc:
                raise RuntimeError(json.load(exc)['value']['message']) from exc

        try:
            for _ in range(50):
                try:
                    command('/status')
                    break
                except OSError:
                    time.sleep(0.1)
            args = ['--headless=new', '--disable-background-networking', '--disable-dev-shm-usage', '--no-proxy-server', '--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1, EXCLUDE localhost']
            if hasattr(os, 'geteuid') and os.geteuid() == 0:
                args.append('--no-sandbox')
            caps = {'browserName': 'chrome', 'goog:chromeOptions': {'args': args}}
            session = '/session/' + command('/session', {'capabilities': {'alwaysMatch': caps}})['sessionId']

            def js(source):
                return command(session + '/execute/sync', {'script': source, 'args': []})

            def cdp(cmd, **params):
                return command(session + '/goog/cdp/execute', {'cmd': cmd, 'params': params})

            command(session + '/url', {'url': home})
            for _ in range(80):
                if js('return !!navigator.serviceWorker.controller'):
                    break
                time.sleep(0.1)
            assert js('return navigator.serviceWorker.controller?.scriptURL') == home + 'service-worker.js', 'No controlling worker at Pages scope'
            assert js('return navigator.serviceWorker.ready.then(r => r.scope)') == home
            assert cdp('Page.getInstallabilityErrors')['installabilityErrors'] == [], 'Chromium installability check failed'
            cdp('Network.enable')
            cdp('Network.setCacheDisabled', cacheDisabled=True)
            cdp('Network.emulateNetworkConditions', offline=True, latency=0, downloadThroughput=0, uploadThroughput=0)
            server.shutdown()  # Independent outage proof: no server can answer a fresh request.
            command(session + '/refresh', {})
            assert js("return document.querySelector('#root')?.innerText.trim().length > 0"), 'Offline shell did not render'
            assert js("return fetch('./uncached-probe.json').then(() => false, () => true)"), 'Non-shell URL should not be served offline'
            print('Chromium: installability passed; scoped worker rendered app offline with HTTP cache disabled and server stopped.')
        finally:
            try:
                if session:
                    command(session, method='DELETE')
            finally:
                driver.terminate()
                driver.wait(timeout=5)


if __name__ == '__main__':
    main()
