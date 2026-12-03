"""Build js/data/drops.js for Кыргызча from the French course's deck structure
(+ illustration filenames) and the Kyrgyz translations in ky_*.tsv.
Keeps the older Kyrgyz topics as their own group, upgrading emoji to illustrations
where the English gloss matches an illustration filename."""
import json, re, os, subprocess, collections

B = '/home/claude/build/dr'
KG = '/home/claude/kyrgyzcha'
FR = '/home/claude/sparkdrago/frenchup'

src = json.load(open(f'{B}/src.json'))
ky = {}
for f in sorted(os.listdir(B)):
    if f.startswith('ky_0') and f.endswith('.tsv'):
        for l in open(f'{B}/{f}', encoding='utf-8'):
            if '\t' in l:
                i, t = l.rstrip('\n').split('\t', 1); ky[int(i)] = t.strip()
en_id = {}
for l in open(f'{B}/en_list.tsv', encoding='utf-8'):
    i, lv, deck, e = l.rstrip('\n').split('\t', 3); en_id[e] = int(i)
names_fr = json.load(open(f'{B}/deck_names_fr.json'))
names_en = [l.rstrip('\n') for l in open(f'{B}/deck_names_en.txt', encoding='utf-8')]
units_fr = json.load(open(f'{B}/units_fr.json'))
units_en = [l.rstrip('\n') for l in open(f'{B}/units_en.txt', encoding='utf-8')]
assert len(names_fr) == len(names_en) and len(units_fr) == len(units_en)
NAME = dict(zip(names_fr, names_en)); UNIT = dict(zip(units_fr, units_en))

# French data (for each French key: english, picture)
s = open(f'{FR}/js/data/drops.js', encoding='utf-8').read()
frd = json.loads(re.search(r'window\.DROPS = (\{.*\});', s, re.S).group(1))
frx = {x[0]: (x[1].strip(), x[2]) for x in frd['extra']}
svgs = set(os.listdir(f'{FR}/assets/drops'))

GROUP_EN = {'cat-108': 'A1 Beginner', 'cat-kg': 'Kyrgyz life', 'cat-95': 'Getting started', 'cat-96': 'Food', 'cat-97': 'Travel',
            'cat-98': 'Relationships', 'cat-99': 'Work', 'cat-100': 'Education', 'cat-101': 'Home', 'cat-102': 'Leisure',
            'cat-103': 'Outdoors', 'cat-104': 'Health & wellbeing', 'cat-105': 'Shopping', 'cat-107': 'Changing the world',
            'cat-301': 'A gourmet’s journey', 'cat-302': 'Everyday discoveries', 'cat-305': 'Cycling through Spain'}

extra = collections.OrderedDict()   # kyrgyz -> [kyrgyz, english, picture]
topics = []
dropped = 0
for t in src['decks']:
    words, seen = [], set()
    for fk in t['words']:
        en, pic = frx[fk]
        i = en_id.get(en)
        k = ky.get(i) if i is not None else None
        if not k or k == '-': continue
        if k in seen: continue
        seen.add(k)
        if k not in extra: extra[k] = [k, en, pic]
        words.append(k)
    if len(words) < 4: dropped += 1; continue
    topics.append({'id': t['id'], 'name': NAME[t['name']], 'unit': UNIT.get(t['unit'], ''), 'skillLevel': t['skillLevel'],
                   'kg': ' · '.join(words[:3]), 'icon': t.get('icon', ''), 'group': t['group'], 'color': t.get('color', ''),
                   'words': words})

# ------- older Kyrgyz topics (emoji) -> group "Kyrgyz life", upgraded to illustrations where possible
node = r"""
global.window = {}; const fs = require('fs');
eval(fs.readFileSync('%s/old_drops.js', 'utf8')); eval(fs.readFileSync('%s/old_drops_more.js', 'utf8'));
console.log(JSON.stringify(window.DROPS));
""" % (B, B)
old = json.loads(subprocess.check_output(['node', '-e', node]))
course = {k: en for k, en, *_ in json.load(open('/tmp/vocab.json'))}
def slug(en):
    e = en.lower().split(';')[0].split(',')[0].strip()
    e = re.sub(r'\(.*?\)', '', e).strip()
    e = e.replace("'", '').replace('’', '')
    e = re.sub(r'[^a-z0-9]+', '-', e).strip('-')
    return e
def upgrade(en, pic):
    for cand in (slug(en), slug(re.sub(r'^(a|an|the|to) ', '', en.lower()))):
        if cand and cand + '.svg' in svgs: return 'img:' + cand + '.svg'
    return pic
old_extra = {x[0]: x for x in old['extra']}
pics = {}
up = 0
for k, p in old['pics'].items():
    en = course.get(k, '')
    q = upgrade(en, p) if en else p
    up += q != p; pics[k] = q
for k, x in old_extra.items():
    q = upgrade(x[1], x[2]); up += q != x[2]
    if k not in extra: extra[k] = [k, x[1], q]
# Hand-picked illustrations for the words the English-name match can't find (data-src/drops/kg_pics.json): no emoji left.
OVR = json.load(open(f'{KG}/data-src/drops/kg_pics.json', encoding='utf-8'))
for k, f in OVR.items():
    assert f in svgs, f
    if k in extra: extra[k][2] = 'img:' + f
    else: pics[k] = 'img:' + f
def pic_of(k):
    return extra[k][2] if k in extra else pics.get(k, '')
for t in old['topics']:
    icon = t['icon']
    if not icon.startswith('img:'):  # deck icon: the first word's illustration
        icon = next((pic_of(k) for k in t['words'] if pic_of(k).startswith('img:')), icon)
    topics.append({'id': 'kg-' + t['id'], 'name': t['name'], 'unit': 'Кыргызча', 'skillLevel': 'Beginner',
                   'kg': t['kg'], 'icon': icon, 'group': 'cat-kg', 'color': t['color'], 'words': t['words']})
left = sorted({k for t in topics for k in t['words'] if not re.match(r'(img|anim):', pic_of(k))})
assert not left, ('words without an illustration', left[:20])
# Deck icons that point at a word animation use that word's still picture (named after its English word).
anim_en = {x[2]: x[1] for x in extra.values() if x[2].startswith('anim:')}
for t in topics:
    if t['icon'].startswith('anim:') and t['icon'] in anim_en:
        still = re.sub(r'[^a-z0-9]+', '-', anim_en[t['icon']].lower()).strip('-') + '.svg'
        if still in svgs: t['icon'] = 'img:' + still
assert all(t['icon'].startswith('img:') for t in topics), [t['id'] for t in topics if not t['icon'].startswith('img:')]

order = ['cat-108', 'cat-kg', 'cat-95', 'cat-96', 'cat-97', 'cat-98', 'cat-99', 'cat-100', 'cat-101', 'cat-102', 'cat-103', 'cat-104', 'cat-105', 'cat-107', 'cat-301', 'cat-302', 'cat-305']
LEVEL = {'Beginner-a1': 0, 'Beginner': 1, 'Intermediate': 2, 'Advanced': 3}
topics.sort(key=lambda t: (order.index(t['group']) if t['group'] in order else 99, LEVEL.get(t['skillLevel'], 1)))
present = {t['group'] for t in topics}
groups = [[g, GROUP_EN[g]] for g in order if g in present]
missing = present - set(order); assert not missing, missing

used_img = sorted({p[4:] for x in extra.values() for p in [x[2]] if p.startswith('img:')} | {p[4:] for p in pics.values() if p.startswith('img:')} | {t['icon'][4:] for t in topics if t['icon'].startswith('img:')})
used_anim = sorted({p[5:] for x in extra.values() for p in [x[2]] if p.startswith('anim:')})
miss = [f for f in used_img if f not in svgs]
pics = {k: v for k, v in pics.items() if re.match(r'(img|anim):', v) and k not in extra}  # emoji leftovers are never shown
data = {'extra': list(extra.values()), 'pics': pics, 'groups': groups, 'topics': topics}
nwords = len({w for t in topics for w in t['words']})
js = ('/* Word drops: %d picture decks in %d groups, %d Kyrgyz words and phrases.\n'
      '   Deck structure and illustrations follow the Français course; Kyrgyz translations: data-src/drops/ky_*.tsv.\n'
      '   Pictures: "img:file.svg" (assets/drops), "anim:id" (assets/wordAnimations), emoji, "c:#hex" swatch, "n:7" numeral. */\n'
      '(function () {\n  window.DROPS = ' % (len(topics), len(groups), nwords)) + json.dumps(data, ensure_ascii=False, separators=(',', ':')) + ';\n})();\n'
open(f'{KG}/js/data/drops.js', 'w', encoding='utf-8').write(js)
json.dump({'img': used_img, 'anim': used_anim}, open(f'{B}/used_assets.json', 'w'))
print(f'decks {len(topics)} (dropped {dropped} with <4 words), groups {len(groups)}, entries {len(extra)}, unique deck words {nwords}')
print(f'old pictures upgraded to illustrations: {up}; images used {len(used_img)} (missing {len(miss)}), animations {len(used_anim)}; bytes {len(js.encode())}')
print('missing', miss[:10])
