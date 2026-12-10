# Builds the owner's snore-score chart for the hero from his real nightly numbers.
# Add later nights to PARTS as he supplies them; None = a night with no score (drawn as a gap).
import io, re
import os
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '')
# (label, source, first date label, last date label, nights)
PARTS = [
    ('24 to 30 Nov', 'Another app', [46, 32, 33, 28, 39, 41, 25]),            # SnoreLab; typed in by the owner, 10 Dec 2026. Shown as "Another app" at his request
    ('1 to 9 Dec', 'Breathe Strong recorder', [25, 13, 49, 17, 13, 20, 16, 19, 39]),  # read from his Sleep screen, 10 Dec 2026
]
W, H = 560, 230
L, Rm, T, B = 34, 14, 30, 30
# nights the owner says he skipped the exercises on purpose (index into the whole run): 1, 3 and 9 Dec
SKIP = {7, 9, 15}
# the night he did half the routine, to see what it would do: 6 Dec
HALF = {12}
ALL = [v for p in PARTS for v in p[2]]
n = len(ALL)
ymax = 50
x = lambda i: L + (W - L - Rm) * (i / (n - 1))
y = lambda v: T + (H - T - B) * (1 - v / ymax)
mean = lambda a: sum(v for v in a if v is not None) / len([v for v in a if v is not None])

g = []
for v in (0, 25, 50):
    g.append('<line x1="%d" x2="%d" y1="%.1f" y2="%.1f" class="g"/><text x="%d" y="%.1f" class="ax" text-anchor="end">%d</text>' % (L, W - Rm, y(v), y(v), L - 8, y(v) + 4, v))
i0 = 0
avgs = []
for k, (label, src, vals) in enumerate(PARTS):
    i1 = i0 + len(vals) - 1
    m = mean(vals); avgs.append(m)
    xa, xb = x(i0), x(i1)
    if k > 0:
        xd = (x(i0 - 1) + x(i0)) / 2
        g.append('<line x1="%.1f" x2="%.1f" y1="%d" y2="%d" class="div"/>' % (xd, xd, T - 18, H - B))
    g.append('<text x="%.1f" y="%d" class="ax" text-anchor="middle">%s · avg %d</text>' % ((xa + xb) / 2, H - 8, label, round(m)))
    g.append('<text x="%.1f" y="%d" class="src" text-anchor="middle">%s</text>' % ((xa + xb) / 2, T - 12, src))
    g.append('<line x1="%.1f" x2="%.1f" y1="%.1f" y2="%.1f" class="avg"/>' % (xa, xb, y(m), y(m)))
    seg, segs = [], []
    for j, v in enumerate(vals):
        if v is None:
            if seg: segs.append(seg); seg = []
        else: seg.append('%.1f,%.1f' % (x(i0 + j), y(v)))
    if seg: segs.append(seg)
    for sg in segs:
        g.append('<polyline points="%s" class="ln"/>' % ' '.join(sg))
    for j, v in enumerate(vals):
        if v is not None:
            if i0 + j in SKIP:
                g.append('<rect x="%.1f" y="%.1f" width="11" height="11" transform="rotate(45 %.1f %.1f)" class="sk"><title>%s, night %d: %d (%s). Skipped the exercises.</title></rect>' % (x(i0 + j) - 5.5, y(v) - 5.5, x(i0 + j), y(v), label, j + 1, v, src))
            elif i0 + j in HALF:
                g.append('<rect x="%.1f" y="%.1f" width="10" height="10" class="hf"><title>%s, night %d: %d (%s). Did half the routine.</title></rect>' % (x(i0 + j) - 5, y(v) - 5, label, j + 1, v, src))
            else:
                g.append('<circle cx="%.1f" cy="%.1f" r="4.5" class="pt%s"><title>%s, night %d: %d (%s)</title></circle>' % (x(i0 + j), y(v), ' p2' if k else '', label, j + 1, v, src))
    i0 = i1 + 1
alt = "Line chart of Craig's nightly snore score. " + ' '.join('%s, scored by %s: %s; average %d.' % (p[0], p[1], ', '.join(str(v) for v in p[2] if v is not None), round(mean(p[2]))) for p in PARTS)
sk = [ALL[i] for i in sorted(SKIP)]; did = [v for i, v in enumerate(ALL) if i >= 7 and i not in SKIP and i not in HALF]; hf = [ALL[i] for i in sorted(HALF)]
alt += ' Marked as nights he skipped the exercises: ' + ', '.join(str(v) for v in sk) + '. Marked as the night he did half: ' + ', '.join(str(v) for v in hf) + '.'
svg = '<svg viewBox="0 0 %d %d" role="img" aria-label="%s">%s</svg>' % (W, H, alt, ''.join(g))

block = '''      <!-- SNORECHART: built by a script from the owner's own numbers. Real data, one person. Do not edit by hand.
           The two parts were scored by different apps and are labelled as such; do not present them as one measure. -->
      <figure class="mychart">
        <figcaption><b>Craig’s snore score, night by night</b><span>The founder’s own record. Lower is quieter.</span></figcaption>
        %s
        <p class="mykey"><i class="kd"></i>Full routine<i class="kh"></i>Half<i class="ks"></i>Skipped on purpose</p>
        <p class="mynote">Average <b>%d</b> over the first seven nights and <b>%d</b> over the next nine. Of those nine, the five nights Craig did the full routine averaged <b>%d</b>, the night he did half scored <b>%d</b>, and the three he skipped averaged <b>%d</b>. On the last of them, 9 December, he also had a couple of drinks, a late night and no training. The first seven nights were scored by another app, so the two parts are not an exact like-for-like comparison. One man’s record, not a trial. Results vary.</p>
      </figure>
      <!-- /SNORECHART -->
''' % (svg, round(avgs[0]), round(avgs[1]), round(mean(did)), hf[0], round(mean(sk)))

s = io.open(R + 'index.html', encoding='utf-8').read()
if '<!-- SNORECHART' in s:
    s = re.sub(r'      <!-- SNORECHART.*?<!-- /SNORECHART -->\n', lambda m: block, s, flags=re.S)
else:
    a = '      <p class="note">The aim:'
    assert s.count(a) == 1
    s = s.replace(a, block + a)
io.open(R + 'index.html', 'w', encoding='utf-8').write(s)
c = io.open(R + 'site.css', encoding='utf-8').read()
CSS2 = ".mychart .sk{fill:var(--amb);stroke:var(--card);stroke-width:2}\n.mykey{margin:0 0 8px;color:var(--ink);font-size:var(--t-fine)}\n.mykey i{display:inline-block;width:11px;height:11px;margin:0 8px 0 0;vertical-align:-1px}\n.mykey .kd{border-radius:50%;border:2.5px solid var(--acc)}\n.mykey .ks{background:var(--amb);transform:rotate(45deg);margin-left:18px}\n"
if '.mychart .sk{' not in c:
    c += CSS2
    io.open(R + 'site.css', 'w', encoding='utf-8').write(c)
if '.mychart{' not in c:
    c += io.open('/dev/null', encoding='utf-8').read()
    c += ".mychart .div{stroke:var(--edge);stroke-width:1;stroke-dasharray:2 4}\n.mychart .src{fill:var(--ink);font:600 13px Barlow,sans-serif}\n.mychart .avl{fill:var(--ink);font:600 13px Barlow,sans-serif}\n.mychart .pt.p2{fill:var(--card);stroke:var(--acc);stroke-width:2.5}\n"
    c += CSS2
    io.open(R + 'site.css', 'w', encoding='utf-8').write(c)
print('nights', n, [round(a, 1) for a in avgs])
