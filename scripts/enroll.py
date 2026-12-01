"""Enroll an approved existing email. Supplied passwords never appear in command arguments."""
import base64, getpass, hashlib, json, os, secrets, subprocess, sys, tempfile, uuid
email=input("Account email: ").strip().lower()
password=getpass.getpass("Existing account password: ")
if not email or "@" not in email or not password: sys.exit("Email and password required.")
def b64(x): return base64.b64encode(x).decode()
master=hashlib.pbkdf2_hmac("sha256",password.encode(),("game-library:v2:"+email).encode(),600000,64)
proof=b64(master[:32])
salt=secrets.token_hex(24)
verifier=b64(hashlib.pbkdf2_hmac("sha256",proof.encode(),salt.encode(),100000))
def literal(x): return "'"+x.replace("'","''")+"'"
values=",".join(map(literal,[str(uuid.uuid4()),email,salt,verifier]))
with tempfile.NamedTemporaryFile("w",suffix=".sql",delete=False,encoding="utf8") as f:
 f.write("INSERT INTO users(id,email,salt,verifier) VALUES("+values+");")
try:
 mode="--local" if "--local" in sys.argv else "--remote"
 subprocess.run(["npx.cmd" if os.name=="nt" else "npx","wrangler","d1","execute","DB",mode,"--file",f.name],check=True)
finally: os.unlink(f.name)

