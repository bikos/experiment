"""Writes tests.json: the hidden test inputs for each function of the tiny set, with the reference's answers.
`python3 make_tests.py` (from this folder). Fixed seed, so the file is the same every time."""
import importlib.util, json, pathlib, random, sys
here = pathlib.Path(__file__).parent
sys.path.insert(0, str(here.parent))
from runner import plain
spec = importlib.util.spec_from_file_location('reference', here / 'reference.py')
ref = importlib.util.module_from_spec(spec); spec.loader.exec_module(ref)
rnd = random.Random(1052)

NAMES = ['x', 'y', 'n', 'x1', '_t', 'total']
def expr(depth):
    """A random well-formed expression as text, with random spacing."""
    sp = lambda: rnd.choice(['', '', ' ', '  ', '\t'])
    if depth == 0 or rnd.random() < 0.25:
        return rnd.choice([str(rnd.randint(0, 30)), rnd.choice(NAMES)])
    k = rnd.random()
    if k < 0.15: return '-' + sp() + expr(depth - 1)
    if k < 0.3: return '(' + sp() + expr(depth - 1) + sp() + ')'
    return expr(depth - 1) + sp() + rnd.choice('+-*/%^+-*') + sp() + expr(depth - 1)
def broken(text):
    """A well-formed expression damaged in one place (it may still be well formed by chance: the reference decides)."""
    k = rnd.random(); i = rnd.randrange(len(text) + 1)
    if k < 0.3: return text[:i] + rnd.choice(['$', '.', '=', '!', '"']) + text[i:]
    if k < 0.6: return text[:i] + rnd.choice(['(', ')', '+', '*', '^', ' 3 4 ']) + text[i:]
    return text[:max(0, i - 1)] + text[i:]
ENV = {'x': 3, 'y': -2, 'n': 10, 'x1': 0, '_t': 7}   # 'total' is never set: an unknown variable

texts = ['', ' ', '7', 'x', '-x', '--3', '2^3^2', '1-2-3', '8/2/2', '(1)', '((x))', '2*(3+4)', '7%3', '-2^2', '1/0', '2^-1', '0^0', 'total+1', '10 % 0']
texts += [expr(rnd.randint(1, 4)) for _ in range(40)]
bad = ['(', ')', '1+', '*2', '1 2', '(1', '1)', 'x y', '3x', 'a$b', '1 + + 2', '()', '^'] + [broken(expr(rnd.randint(1, 3))) for _ in range(25)]
def tokens_of(t):
    try: return ref.tokenize(t)
    except ValueError: return None
token_lists = [t for t in map(tokens_of, texts + bad) if t is not None]
def tree_of(ts):
    try: return ref.parse(ts)
    except ValueError: return None
trees = [t for t in map(tree_of, token_lists) if t is not None]
strings = ['', ' ', 'a  b', '\t\tz', '12+3', 'x1+y', '_a b', '007', 'abc', '9', 'a_b9 c', '   ', 'A1', '1a']

cases = {
    'skip_spaces': [[s, i] for s in strings for i in range(len(s) + 1)][:45],
    'read_number': [[s, i] for s in strings for i in range(len(s) + 1)][:45],
    'read_name': [[s, i] for s in strings for i in range(len(s) + 1)][:45],
    'tokenize': [[t] for t in texts + bad],
    'precedence': [[c] for c in ['+', '-', '*', '/', '%', '^', '(', '', 'x', '**', '+-']],
    'expect': [[ts, i, k] for ts in token_lists[:12] for i in range(len(ts) + 1) for k in ['num', 'rparen', 'op']][:60],
    'parse_expr': [[ts, i, p] for ts in token_lists for i in range(min(len(ts), 2) + 1) for p in (1, 2, 3)][:90],
    'parse': [[ts] for ts in token_lists],
    'apply_op': [[op, a, b] for op in ['+', '-', '*', '/', '%', '^', '&', ''] for a, b in [(7, 2), (-7, 2), (7, -2), (0, 0), (5, 0), (2, 10), (-3, 3)]],
    'eval_tree': [[t, ENV] for t in trees] + [[t, {}] for t in trees[:10]],
    'fold_constants': [[t] for t in trees],
    'evaluate': [[t, ENV] for t in texts + bad] + [[t, {}] for t in texts[:12]],
}
out = {}
for name, inputs in cases.items():
    f, rows = getattr(ref, name), []
    for args in inputs:
        try: rows.append([args, {'ok': plain(f(*json.loads(json.dumps(args))))}])
        except Exception as e: rows.append([args, {'error': type(e).__name__}])
    out[name] = rows
    errs = sum(1 for _, r in rows if 'error' in r)
    kinds = sorted({r['error'] for _, r in rows if 'error' in r})
    print(f'{name}: {len(rows)} cases, {errs} raise {kinds}')
(here / 'tests.json').write_text(json.dumps(out, separators=(',', ':')) + '\n')
