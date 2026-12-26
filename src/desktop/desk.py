import server, threading, sys
with server.QuietServer(('127.0.0.1',0),server.Handler) as s:
    s.daemon_threads=True
    threading.Thread(target=s.serve_forever,daemon=True).start()
    print(s.server_port,flush=True)
    sys.stdin.buffer.read()
    s.shutdown()
