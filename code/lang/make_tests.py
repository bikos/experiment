"""Writes tests.json: the hidden test inputs for each function of the lang set, with the reference's answers.
`python3 make_tests.py` (from this folder). Fixed seed, so the file is the same every time."""
import importlib.util, json, pathlib, random, sys
here = pathlib.Path(__file__).parent
sys.path.insert(0, str(here.parent))
sys.setrecursionlimit(5000)
from runner import plain
spec = importlib.util.spec_from_file_location('reference', here / 'reference.py')
ref = importlib.util.module_from_spec(spec); spec.loader.exec_module(ref)
rnd = random.Random(1052)

PREC = {'||': 1, '&&': 2, '==': 3, '!=': 3, '<': 4, '<=': 4, '>': 4, '>=': 4, '+': 5, '-': 5, '*': 6, '/': 6, '%': 6}


def sp():
    return rnd.choice(['', ' ', ' ', ' ', '  ', '\t', '\n'])


# --- Random well-typed programs, as trees, printed as text --------------------------------------------------

def gen_expr(t, scopes, fns, depth):
    """A random expression of type t ('int' or 'bool') over the variables in scopes ({name: type} dicts)."""
    visible = {}
    for s in scopes:  # an inner declaration hides an outer one of the same name
        visible.update(s)
    names = [n for n, ty in visible.items() if ty == t]
    if depth <= 0 or rnd.random() < 0.3:
        if t == 'int':
            return ['var', rnd.choice(names)] if names and rnd.random() < 0.6 else ['num', rnd.randint(0, 12)]
        return ['var', rnd.choice(names)] if names and rnd.random() < 0.5 else ['bool', rnd.random() < 0.5]
    k = rnd.random()
    if t == 'int':
        if k < 0.12:
            return ['un', '-', gen_expr('int', scopes, fns, depth - 1)]
        if k < 0.25 and fns:
            name, arity = rnd.choice(fns)
            return ['call', name, [gen_expr('int', scopes, fns, depth - 2) for _ in range(arity)]]
        op = rnd.choice(['+', '-', '*', '+', '-', '/', '%'])
        right = gen_expr('int', scopes, fns, depth - 1)
        if op in '/%' and rnd.random() < 0.85:
            right = ['num', rnd.randint(1, 5)]  # mostly no division by zero
        return ['bin', op, gen_expr('int', scopes, fns, depth - 1), right]
    if k < 0.15:
        return ['un', '!', gen_expr('bool', scopes, fns, depth - 1)]
    if k < 0.55:
        return ['bin', rnd.choice(['<', '<=', '>', '>=', '==', '!=']), gen_expr('int', scopes, fns, depth - 1), gen_expr('int', scopes, fns, depth - 1)]
    if k < 0.65:
        return ['bin', rnd.choice(['==', '!=']), gen_expr('bool', scopes, fns, depth - 1), gen_expr('bool', scopes, fns, depth - 1)]
    return ['bin', rnd.choice(['&&', '||']), gen_expr('bool', scopes, fns, depth - 1), gen_expr('bool', scopes, fns, depth - 1)]


def show_expr(e, extra=0.1):
    """The text of an expression tree, with the brackets it needs and now and then one it does not."""
    kind = e[0]
    if kind == 'num':
        s = str(e[1])
    elif kind == 'bool':
        s = 'true' if e[1] else 'false'
    elif kind == 'var':
        s = e[1]
    elif kind == 'un':
        inner = show_expr(e[2], extra)
        s = e[1] + sp().replace('\n', '') + (('(' + inner + ')') if e[2][0] == 'bin' else inner)
    elif kind == 'call':
        s = e[1] + '(' + (',' + sp()).join(show_expr(a, extra) for a in e[2]) + ')'
    else:
        p = PREC[e[1]]
        left, right = show_expr(e[2], extra), show_expr(e[3], extra)
        if e[2][0] == 'bin' and PREC[e[2][1]] < p:
            left = '(' + left + ')'
        if e[3][0] == 'bin' and PREC[e[3][1]] <= p:
            right = '(' + right + ')'
        s = left + sp() + e[1] + sp() + right
    return '(' + s + ')' if rnd.random() < extra else s


FRESH = ['a', 'b', 'c', 'x', 'y', 'z', 'n', 'm', 'total', 'flag', 'ok', 'x1', '_t', 'acc']


def gen_block(scopes, fns, depth, in_fn, counters, length):
    """A random list of statement texts; scopes[-1] gets this block's declarations."""
    out = []
    for _ in range(length):
        k = rnd.random()
        declared = sorted({n for s in scopes for n in s if n not in counters})
        if k < 0.3 or not declared:
            name = rnd.choice([n for n in FRESH if n not in scopes[-1]] or ['extra'])
            t = rnd.choice(['int', 'int', 'bool'])
            out.append('let ' + name + sp() + '=' + sp() + show_expr(gen_expr(t, scopes, fns, 3)) + ';')
            scopes[-1][name] = t
        elif k < 0.45:
            name = rnd.choice(declared)
            t = [s[name] for s in scopes if name in s][-1]
            out.append(name + sp() + '=' + sp() + show_expr(gen_expr(t, scopes, fns, 3)) + ';')
        elif k < 0.65:
            out.append('print(' + show_expr(gen_expr(rnd.choice(['int', 'bool']), scopes, fns, 3)) + ');')
        elif k < 0.8 and depth > 0:
            cond = show_expr(gen_expr('bool', scopes, fns, 2))
            then = gen_block(scopes + [{}], fns, depth - 1, in_fn, counters, rnd.randint(0, 3))
            text = 'if' + sp() + '(' + cond + ')' + sp() + '{' + sp() + ' '.join(then) + sp() + '}'
            r = rnd.random()
            if r < 0.4:
                other = gen_block(scopes + [{}], fns, depth - 1, in_fn, counters, rnd.randint(0, 2))
                text += sp() + 'else' + sp() + '{' + ' '.join(other) + '}'
            elif r < 0.55:
                cond2 = show_expr(gen_expr('bool', scopes, fns, 2))
                other = gen_block(scopes + [{}], fns, depth - 1, in_fn, counters, rnd.randint(1, 2))
                text += ' else if (' + cond2 + ') {' + ' '.join(other) + '}'
            out.append(text)
        elif k < 0.9 and depth > 0:
            c = 'k' + str(len(counters))
            counters = counters + [c]
            body_scope = {}
            body = gen_block(scopes + [{c: 'int'}, body_scope], fns, depth - 1, in_fn, counters, rnd.randint(1, 3))
            out.append('{ let ' + c + ' = 0; while (' + c + ' < ' + str(rnd.randint(0, 5)) + ') { ' + ' '.join(body) + ' ' + c + ' = ' + c + ' + 1; } }')
        elif in_fn and rnd.random() < 0.5:
            out.append('return ' + show_expr(gen_expr('int', scopes, fns, 3)) + ';')
        else:
            out.append('{' + sp() + ' '.join(gen_block(scopes + [{}], fns, depth - 1, in_fn, counters, rnd.randint(0, 2))) + sp() + '}')
        if rnd.random() < 0.08:
            out[-1] += ' # ' + rnd.choice(['note', 'x = 1;', 'print(0);', '{']) + '\n'
    return out


def gen_program():
    fns, texts = [], []
    for k in range(rnd.choice([0, 0, 1, 2, 3])):
        name = rnd.choice(['f', 'g', 'h', 'sq', 'add', 'pick']) + str(k)
        params = rnd.sample(['p', 'q', 'r', 's'], rnd.randint(0, 3))
        scope = {p: 'int' for p in params}
        body = gen_block([scope], list(fns), 2, True, [], rnd.randint(1, 4))
        body.append('return ' + show_expr(gen_expr('int', [scope], list(fns), 2)) + ';')
        texts.append('fn ' + name + '(' + ', '.join(params) + ')' + sp() + '{' + sp() + (sp() or ' ').join(body) + sp() + '}')
        fns.append((name, len(params)))
    top = gen_block([{}], fns, 2, False, [], rnd.randint(2, 6))
    items = texts + top
    if rnd.random() < 0.3 and texts:  # functions may come after their use
        items = top + texts
    return '\n'.join(items)


def broken(text):
    """A program damaged in one place (it may still be fine by chance: the reference decides)."""
    k = rnd.random(); i = rnd.randrange(len(text) + 1)
    if k < 0.25: return text[:i] + rnd.choice(['$', '.', '"', '&', '|', '@']) + text[i:]
    if k < 0.55: return text[:i] + rnd.choice(['(', ')', '{', '}', ';', ',', '=', '+', ' let ', ' else ', ' fn ', ' 3 ']) + text[i:]
    if k < 0.75: return text[:max(0, i - 1)] + text[i:]
    if k < 0.9:  # a type error, usually: a number becomes a bool, or the other way round
        parts = text.split(' ')
        j = rnd.randrange(len(parts))
        parts[j] = 'true' if parts[j].isdigit() else ('1' if parts[j] in ['true', 'false'] else parts[j])
        return ' '.join(parts)
    return text.replace('let ', '', 1)


HAND = [
    '', '   ', '# only a comment', 'print(1);', 'print(true);', 'print(-3 / 2); print(-3 % 2); print(7 / -2);',
    'print(1 + 2 * 3 - 4);', 'print((1 + 2) * 3);', 'print(10 - 3 - 2);', 'print(100 / 10 / 5);', 'print(2 * -3);',
    'print(--4);', 'print(!true || true);', 'print(!(true || true));', 'print(1 < 2 == true);', 'print(1 == 1 == true);',
    'print(true && false || true);', 'print(false || true && false);', 'print(1 / 0);', 'print(5 % 0);',
    'print(false && 1 / 0 == 0);', 'print(true || 1 / 0 == 0);', 'print(true && 1 / 0 == 0);',
    'let x = 1; print(x); x = x + 1; print(x);', 'let x = 1; let x = 2;', 'let x = 1; { let x = 2; print(x); } print(x);',
    'let x = 1; { x = 5; } print(x);', 'x = 1;', 'print(y);', 'let b = true; b = 1;', 'let b = true; b = !b; print(b);',
    'if (1) { print(1); }', 'if (true) { print(1); } else { print(2); }', 'if (false) { print(1); }',
    'if (false) { print(1); } else if (true) { print(2); } else { print(3); }',
    'if (1 < 2) { let t = 3; } print(t);', 'while (false) { print(1); }', 'let i = 0; while (i < 3) { print(i); i = i + 1; }',
    'let i = 0; while (true) { i = i + 1; }', 'while (1) { }', 'return 1;', 'fn f() { return 1; } print(f());',
    'fn f() { } print(f());', 'fn f(n) { if (n == 0) { return 1; } return n * f(n - 1); } print(f(5)); print(f(10));',
    'fn fib(n) { if (n < 2) { return n; } return fib(n - 1) + fib(n - 2); } print(fib(12));',
    'fn gcd(a, b) { while (b != 0) { let t = b; b = a % b; a = t; } return a; } print(gcd(84, 36)); print(gcd(17, 5));',
    'fn down(n) { if (n == 0) { return 0; } return down(n - 1); } print(down(99));',
    'fn down(n) { if (n == 0) { return 0; } return down(n - 1); } print(down(100));',
    'fn down(n) { if (n == 0) { return 0; } return down(n - 1); } print(down(101));',
    'fn loop(n) { return loop(n); } print(loop(1));', 'print(later(2)); fn later(a) { return a + 1; }',
    'fn f(a) { return a; } print(f());', 'fn f(a) { return a; } print(f(1, 2));', 'fn f(a) { return a; } print(f(true));',
    'fn f() { return true; }', 'fn f(a, a) { return a; }', 'fn f() { return 1; } fn f() { return 2; }',
    'let g = 1; fn f() { return g; } print(f());', 'fn f(n) { let n = 2; return n; }', 'fn f(n) { { let n = 2; } return n; } print(f(7));',
    'fn f(n) { while (true) { if (n > 3) { return n; } n = n + 1; } } print(f(0));', 'print(g(1)); fn g(x) { print(x); return 0; }',
    'fn side(x) { print(x); return x; } print(side(1) + side(2)); print(side(0) > 0 && side(5) > 0);',
    'fn f() { return 1; print(2); } print(f());', 'print(1)', 'print(1;', 'let = 3;', 'let x 3;', 'if true { }', 'fn () { }',
    'fn f(1) { }', 'fn f(a,) { }', 'else { }', '{ print(1);', 'print(1); }', 'f(;', 'print(f(1,));', 'x == 1;', '1 + 2;',
    'let x = 3; x;', 'print(3x);', 'print(a&b);', 'print(1 = 2);', 'let while = 1;', 'print(true + 1);', 'print(1 == true);',
    'print(-true);', 'print(!1);', 'let x = 2147483647 * 2147483647; print(x * x);', 'print(0 - 0 % 3);',
    '#c\nlet\tx\n=\n4;#d\nprint(x);', 'fn f(n) { if (n > 0) { return 1; } else { return 2; } } print(f(1)); print(f(0));',
    'fn f(n) { if (n > 0) { return 1; } } print(f(0));', 'fn steps(n) { let i = 0; while (i < n) { i = i + 1; } return i; } print(steps(4000));',
    'fn steps(n) { let i = 0; while (i < n) { i = i + 1; } return i; } print(steps(6000));',
]

random_programs = [gen_program() for _ in range(70)]
programs = HAND + random_programs
bad_programs = [broken(rnd.choice(random_programs + HAND[30:])) for _ in range(40)]
texts = programs + bad_programs

# Expressions on their own (for the expression functions).
exprs = [show_expr(gen_expr(rnd.choice(['int', 'bool']), [{'x': 'int', 'y': 'int', 'b': 'bool'}], [('f', 1), ('g', 2)], rnd.randint(1, 4))) for _ in range(50)]
exprs += ['1', 'x', 'f()', 'f(1, 2)', '-x', '!b', '(1)', '((x))', 'a.b', '1 +', '+ 1', '(1', 'f(1', 'f(1,', 'f(,)', '1 2', '()',
          'x = 1', '1 < 2 < 3', '- - 1', '!!true', 'true', 'false', 'let', 'f(x)(y)', 'g(f(1), -2)']


def tokens_of(t):
    try: return ref.tokenize(t)
    except ValueError: return None


def tree_of(f, *args):
    try: return f(*args)
    except ValueError: return None


expr_tokens = [t for t in map(tokens_of, exprs) if t is not None]
expr_trees = [t for t in (tree_of(ref.parse_expression, ts) for ts in expr_tokens) if t is not None]
prog_tokens = [t for t in map(tokens_of, texts) if t is not None]
prog_trees = [t for t in (tree_of(ref.parse_program, ts) for ts in prog_tokens) if t is not None]
typed = [p for p in prog_trees if tree_of(ref.check_program, p)]
call_free = [p for p in typed if not p[1] and 'call' not in json.dumps(p)]
stmt_texts = ['let x = 1;', 'x = 2;', 'print(x);', 'return 1;', 'f(1);', '{ }', '{ print(1); { } }', 'if (b) { } else { x = 1; }',
              'if (b) { } else if (c) { } else { }', 'while (x < 3) { x = x + 1; }', 'fn f() { }', 'let x = ;', 'if b { }',
              'else { }', 'x;', '1 + 2;', 'print(1)', '{ print(1);', 'if (b) { } else print(1);', 'while (b) print(1);']
stmt_tokens = [t for t in map(tokens_of, stmt_texts) if t is not None]
for p in prog_tokens[:40]:
    stmt_tokens.append(p)
fn_tokens = [t for t in map(tokens_of, ['fn f() { }', 'fn f(a) { return a; }', 'fn g(a, b) { let c = a + b; return c; }', 'fn (a) { }',
             'fn f(a b) { }', 'fn f(a) return a;', 'fn f(a) { return a;', 'f(a) { }', 'fn f(a,) { }', 'fn f() { fn g() { } }']) if t]
TYPE_SCOPES = [[{'x': 'int', 'y': 'int', 'b': 'bool'}], [{'x': 'bool'}, {'x': 'int'}], [{}]]
TABLE = {'f': 1, 'g': 2}
values = [0, 1, -7, 7, 2, -2, 5, True, False]
strings = ['', ' ', 'a  b', '\t\nz', 'x # c\ny', '#\n#\n1', '12+3', 'x1+y', '_a b', '007', 'abc', '<=1', '&&', '|', '!=', '=x', 'a<b', '9']

cases = {
    'skip_blank': [[s, i] for s in strings for i in range(len(s) + 1)][:60],
    'read_number': [[s, i] for s in strings for i in range(len(s) + 1)][:60],
    'read_word': [[s, i] for s in strings for i in range(len(s) + 1)][:60],
    'read_operator': [[s, i] for s in strings for i in range(len(s) + 1) if i < len(s)][:60],
    'word_token': [[w] for w in ['let', 'if', 'else', 'while', 'fn', 'return', 'print', 'true', 'false', 'lets', 'If', 'x', '_', 'printf']],
    'tokenize': [[t] for t in texts + exprs],
    'binary_precedence': [[o] for o in ['||', '&&', '==', '!=', '<', '<=', '>', '>=', '+', '-', '*', '/', '%', '!', '=', '', '(', '**']],
    'is_token': [[ts, i, k, v] for ts in expr_tokens[:10] for i in range(len(ts) + 1) for k, v in [['punct', '('], ['op', '-'], ['num', 1]]][:60],
    'expect': [[ts, i, k, v] for ts in expr_tokens[:10] for i in range(len(ts) + 1) for k, v in [['punct', ')'], ['name', 'x'], ['num', 1]]][:60],
    'parse_literal': [[ts, i] for ts in expr_tokens[:25] for i in range(min(len(ts), 3) + 1)][:70],
    'parse_expr': [[ts, i, p] for ts in expr_tokens for i in range(min(len(ts), 2) + 1) for p in (1, 3, 5, 6)][:120],
    'parse_expression': [[ts] for ts in expr_tokens],
    'parse_statement': [[ts, 0] for ts in stmt_tokens],
    'parse_params': [[ts, 2] for ts in fn_tokens] + [[[['punct', '('], ['name', 'a'], ['punct', ')']], 0], [[['punct', '(']], 0], [[], 0]],
    'parse_function': [[ts, 0] for ts in fn_tokens] + [[ts, 0] for ts in prog_tokens if ts[:1] == [['kw', 'fn']]][:20],
    'parse_program': [[ts] for ts in prog_tokens],
    'function_table': [[p] for p in prog_trees[:60]],
    'lookup': [[[{'x': 1}, {'x': 2}], 'x'], [[{'x': 1}, {'y': 2}], 'x'], [[{'x': 1}], 'y'], [[], 'x'], [[{'b': True}], 'b'], [[{'x': 1}, {}], 'x']],
    'expr_type': [[e, s, TABLE] for e in expr_trees for s in TYPE_SCOPES][:120],
    'check_statements': [[p[2], [{}], ref.function_table(p) if tree_of(ref.function_table, p) is not None else {}, False] for p in prog_trees[:70]],
    'check_program': [[p] for p in prog_trees],
    'apply_unary': [[o, v] for o in ['-', '!', '+'] for v in values],
    'apply_binary': [[o, a, b] for o in list(PREC) + ['^', ''] for a, b in [(7, 2), (-7, 2), (7, -2), (5, 0), (0, 0), (True, False), (True, 1), (1, True), (False, False), (3, 3)]],
    'assign': [[[{'x': 1}, {'x': 2}], 'x', 5], [[{'x': 1}, {}], 'x', 5], [[{}], 'x', 1], [[{'b': True}], 'b', False]],
    'eval_expr': [[e, [{'x': 3, 'y': -2, 'b': True}], None] for e in expr_trees if 'call' not in json.dumps(e)] + [[e, [{}], None] for e in expr_trees[:10] if 'call' not in json.dumps(e)],
    'exec_statements': [[p[2], [{}], None, {'out': [], 'steps': 0}] for p in call_free],
    'run_program': [[t] for t in texts],
    'fold_expr': [[e] for e in expr_trees],
    'optimize_statements': [[p[2]] for p in prog_trees[:80]],
    'optimize_program': [[p] for p in prog_trees],
}
out = {}
for name, inputs in cases.items():
    f, rows = getattr(ref, name), []
    for args in inputs:
        try: rows.append([args, {'ok': plain(f(*json.loads(json.dumps(args))))}])
        except RecursionError: rows.append([args, {'error': 'RecursionError'}])
        except Exception as e: rows.append([args, {'error': type(e).__name__}])
    out[name] = rows
    errs = sum(1 for _, r in rows if 'error' in r)
    kinds = sorted({r['error'] for _, r in rows if 'error' in r})
    print(f'{name}: {len(rows)} cases, {errs} raise {kinds}')
(here / 'tests.json').write_text(json.dumps(out, separators=(',', ':')) + '\n')
