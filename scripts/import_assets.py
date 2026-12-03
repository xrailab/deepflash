"""Import the original DeepFlash media and verify each downloaded file."""
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from urllib.request import Request, urlopen
import hashlib
import json
import time

ROOT = Path(__file__).resolve().parent.parent
manifest = json.loads((ROOT / 'scripts/media-manifest.json').read_text())


def import_asset(item):
    target = ROOT / item['path']
    if target.exists() and hashlib.sha256(target.read_bytes()).hexdigest() == item['sha256']:
        return item['path'] + ': verified'
    target.parent.mkdir(parents=True, exist_ok=True)
    for attempt in range(3):
        try:
            request = Request(item['url'], headers={'User-Agent': 'DeepFlash-XRAI-migration'})
            with urlopen(request, timeout=120) as response:
                content = response.read()
            if len(content) != item['bytes'] or hashlib.sha256(content).hexdigest() != item['sha256']:
                raise ValueError('The source media does not match the verified original: ' + item['path'])
            target.write_bytes(content)
            return item['path'] + ': imported and verified'
        except Exception:
            if attempt == 2:
                raise
            time.sleep(2)


with ThreadPoolExecutor(max_workers=4) as executor:
    for result in executor.map(import_asset, manifest):
        print(result, flush=True)
