"""Create a local sound-only resource pack from the user's original 1.8.0 archive."""
import sys, hashlib, zipfile, json
from pathlib import Path
src = Path(sys.argv[1])
if hashlib.sha512(src.read_bytes()).hexdigest() != '16b4ae3311c36594054ea653f58a8976eaba15eec9ceebf776bd94c73882c86f92f8b2c464e8db81dc6a90fae406e0f9d13ca4840ba42105705f7f5ecea3d207':
    sys.exit('Expected original JR West Style PIDS 1.8.0 ZIP')
with zipfile.ZipFile(src) as source, zipfile.ZipFile('JRWest-local-sound.zip','x',8) as out:
    out.writestr('pack.mcmeta',json.dumps({'pack':{'pack_format':15,'description':'JR West PIDS - local sound'}}))
    for name in ('sounds.json','sounds/c.ogg'):
        key='assets/jr_departure_board/'+name
        out.writestr(key,source.read(key))
    out.write(Path(__file__).with_name('NOTICE.md'),'NOTICE.md')
