import uuid, re, secrets, threading
from time import sleep
from datetime import timedelta
from functools import reduce
from flask import Flask, request, session, jsonify, render_template, redirect

# create app
app = Flask(__name__)
app.secret_key = secrets.token_hex(32)

# lib
def reduceFunc(a, b):
    if hasattr(a, '__dict__'):
        return getattr(a, b)
    elif isinstance(a, dict):
        return a[b]
    elif isinstance(a, list):
        return a[int(b)]
    else:
        raise Exception(':/')

class KnoDB():
    def addEntry(self, name, entry):
        setattr(self, name, entry)
    def queryByPath(self, path):
        try:
            value = reduce(reduceFunc, path, self)
        except:
            return 'An error occurred.'
        return value
    
uuid_KnoDB_map = {}

# display routes
@app.get('/')
def index():
    sess_uuid = session.get('uuid')
    if not sess_uuid:
        sess_uuid = uuid.uuid4()
        session['uuid'] = sess_uuid
        uuid_KnoDB_map[sess_uuid] = KnoDB()
    elif not uuid_KnoDB_map.get(sess_uuid):
        uuid_KnoDB_map[sess_uuid] = KnoDB()
    return render_template('index.html', sess_uuid=sess_uuid)

# api routes
@app.post('/createDB/<string:name>')
def createDB(name):
    sess_uuid = session.get('uuid')
    db = uuid_KnoDB_map.get(sess_uuid)
    if not sess_uuid or not db:
        return { 'error': 'Session expired. :(' }
    
    content = request.get_json()

    if not re.match(r'^[a-zA-Z]+$', name):
        return 'Invalid name', 400

    db.addEntry(name, content)
    return jsonify({})

@app.get('/getDBs')
def getDBs():
    sess_uuid = session.get('uuid')
    db = uuid_KnoDB_map.get(sess_uuid)
    if not sess_uuid or not db:
        return { 'error': 'Session expired. :(' }
    
    dbs = list(db.__dict__.keys())
    return jsonify(dbs)

@app.post('/queryDB')
def queryDB():
    sess_uuid = session.get('uuid')
    db = uuid_KnoDB_map.get(sess_uuid)
    if not sess_uuid or not db:
        return { 'error': 'Session expired. :(' }
    
    query = request.get_json()
    is_array = type(query) == type([])
    all_strings = all([type(x) == type('') for x in query])
    if not is_array or not all_strings:
        return 'Invalid input :(', 400
    
    result = db.queryByPath(query)
    return jsonify({ 'result': result })

# reset uuid_KnoDB_map every 5 minutes
def reset_map():
    global uuid_KnoDB_map
    while True:
        sleep(300)
        uuid_KnoDB_map = {}
t = threading.Thread(target=reset_map)
t.start()


# protected routes
@app.get('/admin')
def admin():
    username = session.get('username')
    if username == 'admin':
        return 'kno{<REDACTED>}'
    return 'Unauthorized :(', 401

app.run(host='0.0.0.0', port=3001)
