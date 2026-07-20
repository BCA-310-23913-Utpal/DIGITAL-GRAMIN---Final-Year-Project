import http.client

conn = http.client.HTTPConnection('127.0.0.1', 8000, timeout=10)
conn.request('GET', '/api/complaints/')
res = conn.getresponse()
print(res.status)
print(res.reason)
print(res.read().decode('utf-8'))
