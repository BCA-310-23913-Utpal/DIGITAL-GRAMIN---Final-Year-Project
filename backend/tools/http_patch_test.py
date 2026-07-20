import http.client

conn = http.client.HTTPConnection('127.0.0.1', 8000, timeout=10)
path = '/api/complaints/6a23bc3521ecb46bc38f7c57/status?status=RESOLVED&performed_by=1&description=auto-test'
conn.request('PATCH', path)
res = conn.getresponse()
print(res.status)
print(res.reason)
print(res.read().decode('utf-8'))
