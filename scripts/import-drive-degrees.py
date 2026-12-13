"""Import an owner-approved Drive inventory into CDN assets, staged outside the repo.
Run with --inventory and --output; requires the linked Google Drive credentials.
The inventory is produced by authenticated Drive folder listing (including pagination).
"""
import argparse, concurrent.futures, hashlib, json, os, pathlib, re, subprocess, urllib.request

parser = argparse.ArgumentParser()
parser.add_argument('--inventory', required=True)
parser.add_argument('--output', required=True)
args = parser.parse_args()
out = pathlib.Path(args.output)
out.mkdir(parents=True, exist_ok=True)
files = json.loads(pathlib.Path(args.inventory).read_text())
unique = {}
for item in files:
    if item['mimeType'] == 'application/pdf':
        unique.setdefault(item['md5Checksum'], item)
headers = {'Authorization': 'Bearer ' + os.environ['LOVABLE_API_KEY'], 'X-Connection-Api-Key': os.environ['GOOGLE_DRIVE_API_KEY']}
existing = [json.loads(p.read_text()) for p in pathlib.Path('src/assets/degrees').glob('*.asset.json')]

def slug(name):
    return re.sub(r'[^a-z0-9]+', '-', name.lower()).strip('-')

def import_one(item):
    digest = item['md5Checksum']
    file = out / (digest + '.pdf')
    pointer = out / (slug(item['name'][:-4]) + '-' + digest[:8] + '.pdf.asset.json')
    if not file.exists():
        request = urllib.request.Request('https://connector-gateway.lovable.dev/google_drive/drive/v3/files/' + item['id'] + '?alt=media', headers=headers)
        with urllib.request.urlopen(request, timeout=120) as response:
            file.write_bytes(response.read())
    data = file.read_bytes()
    if hashlib.md5(data).hexdigest() != digest or len(data) != int(item['size']) or not data.startswith(b'%PDF-') or b'%%EOF' not in data[-2048:]:
        raise ValueError('Invalid PDF: ' + item['name'])
    from pypdf import PdfReader
    reader = PdfReader(file)
    pages = len(reader.pages)
    if not pages:
        raise ValueError('Empty PDF: ' + item['name'])
    old_match = None
    for old in existing:
        if old['size'] == len(data):
            old_file = out / ('existing-' + old['original_filename'])
            if not old_file.exists():
                try:
                    with urllib.request.urlopen('https://college-degree-gpt.lovable.app' + old['url'], timeout=120) as response:
                        old_file.write_bytes(response.read())
                except urllib.error.HTTPError:
                    # The published access gate may require a browser session.
                    # Keep the validated Drive PDF; reconcile the existing checksum in-browser.
                    continue
            if hashlib.md5(old_file.read_bytes()).hexdigest() == digest:
                old_match = old['url']
                break
    if not old_match and not pointer.exists():
        result = subprocess.run(['lovable-assets', 'create', '--file', str(file), '--filename', pointer.name[:-11]], capture_output=True, text=True)
        if result.returncode:
            raise RuntimeError('Asset upload failed: ' + item['name'] + ': ' + result.stderr)
        asset = json.loads(result.stdout)
        pointer.write_text(json.dumps(asset, indent=2) + '\n')
    result = dict(item, pages=pages, pointer=None if old_match else pointer.name, existingUrl=old_match)
    print('OK', item['name'], 'existing' if old_match else 'uploaded', flush=True)
    return result

results, failures = [], []
with concurrent.futures.ThreadPoolExecutor(max_workers=6) as pool:
    futures = {pool.submit(import_one, item): item for item in unique.values()}
    for future in concurrent.futures.as_completed(futures):
        try:
            results.append(future.result())
        except Exception as error:
            failures.append({'file': futures[future], 'error': str(error)})
            print('FAILED', futures[future]['name'], str(error), flush=True)
(out / 'results.json').write_text(json.dumps(results, indent=2))
(out / 'failures.json').write_text(json.dumps(failures, indent=2))
print('SUMMARY', len(results), 'validated;', len(failures), 'failed', flush=True)
if failures:
    raise SystemExit(1)
