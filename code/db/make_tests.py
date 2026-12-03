"""Writes tests.json: the hidden test inputs for each target of the db set, with the reference's answers.
`python3 make_tests.py` (from this folder). Fixed seed, so the file is the same every time."""
import importlib.util, json, pathlib, random, sys
here = pathlib.Path(__file__).parent
sys.path.insert(0, str(here.parent))
from runner import plain
spec = importlib.util.spec_from_file_location('reference', here / 'reference.py')
ref = importlib.util.module_from_spec(spec); spec.loader.exec_module(ref)
rnd = random.Random(1052)

SCHEMA = {
    'people': [['id', 'INT'], ['name', 'TEXT'], ['age', 'INT'], ['city', 'TEXT']],
    'orders': [['id', 'INT'], ['person', 'INT'], ['amount', 'INT'], ['item', 'TEXT']],
    't': [['a', 'INT'], ['b', 'INT'], ['c', 'TEXT']],
}
TEXTS = ['ann', 'bob', 'cy', '', "o'neil", 'Zed', 'x y', 'bob']
LEVEL = {'OR': 1, 'AND': 2, '=': 4, '<>': 4, '<': 4, '<=': 4, '>': 4, '>=': 4, '+': 5, '-': 5, '*': 6, '/': 6, '%': 6}


def chance(p):
    return rnd.random() < p


# --- Random expression trees -------------------------------------------------------------------------------

def column(scope, kind):
    """A reference to a column of that kind in scope (entries [alias, name, type]), or None if there is none.
    Bare when the name is unique in scope, most of the time; now and then a reference that cannot be resolved."""
    fits = [c for c in scope if c[2] == kind]
    if not fits:
        return None
    alias, name, _ = rnd.choice(fits)
    if chance(0.02):
        return ['col', '', 'nosuch']
    unique = sum(1 for c in scope if c[1] == name) == 1
    return ['col', '', name] if (unique and chance(0.7)) or chance(0.03) else ['col', alias, name]


def gen(kind, scope, depth, agg=False):
    """A random expression tree of that kind ('INT', 'TEXT' or 'BOOL') over scope; agg allows aggregate calls."""
    if chance(0.03):
        kind = rnd.choice(['INT', 'TEXT', 'BOOL'])  # now and then the wrong kind: a type error to find
    if agg and chance(0.35) and kind != 'BOOL':
        if kind == 'INT':
            k = rnd.random()
            if k < 0.3:
                return ['call', 'COUNT', ['star']]
            if k < 0.5:
                return ['call', 'COUNT', gen(rnd.choice(['INT', 'TEXT']), scope, 1)]
            return ['call', rnd.choice(['SUM', 'SUM', 'MIN', 'MAX']), gen('INT', scope, depth - 1, chance(0.03))]
        return ['call', rnd.choice(['MIN', 'MAX']), gen('TEXT', scope, 1)]
    if depth <= 0 or chance(0.3):
        ref_ = column(scope, kind) if chance(0.65) else None
        if ref_:
            return ref_
        if chance(0.06):
            return ['null']
        if kind == 'INT':
            return ['num', rnd.randint(0, 12)]
        if kind == 'TEXT':
            return ['str', rnd.choice(TEXTS)]
        return ['bool', chance(0.5)]
    k = rnd.random()
    if kind == 'INT':
        if k < 0.12:
            return ['un', '-', gen('INT', scope, depth - 1, agg)]
        op = rnd.choice(['+', '-', '*', '+', '-', '/', '%'])
        right = gen('INT', scope, depth - 1, agg)
        if op in '/%' and chance(0.85):
            right = ['num', rnd.randint(1, 5)]  # mostly no division by zero
        return ['bin', op, gen('INT', scope, depth - 1, agg), right]
    if kind == 'TEXT':
        return gen('TEXT', scope, 0, agg)
    if k < 0.12:
        return ['un', 'NOT', gen('BOOL', scope, depth - 1, agg)]
    if k < 0.27:
        return ['isnull', gen(rnd.choice(['INT', 'TEXT', 'BOOL']), scope, depth - 1, agg), chance(0.5)]
    if k < 0.62:
        t = rnd.choice(['INT', 'INT', 'TEXT'])
        return ['bin', rnd.choice(['=', '<>', '<', '<=', '>', '>=']), gen(t, scope, depth - 1, agg), gen(t, scope, depth - 1, agg)]
    if k < 0.68:
        return ['bin', rnd.choice(['=', '<>']), gen('BOOL', scope, depth - 1, agg), gen('BOOL', scope, depth - 1, agg)]
    return ['bin', rnd.choice(['AND', 'OR']), gen('BOOL', scope, depth - 1, agg), gen('BOOL', scope, depth - 1, agg)]


# --- Trees as text, with the brackets they need, a few they do not, and varied case and spacing ------------

def kw(word):
    return rnd.choice([word, word, word.lower(), word.lower(), word.capitalize()])


def gap():
    return rnd.choice([' ', ' ', ' ', '  ', '\n', '\t', ' -- note\n'] if chance(0.15) else [' '])


def level(e):
    if e[0] == 'isnull':
        return 4
    if e[0] == 'un':
        return 3 if e[1] == 'NOT' else 7
    return LEVEL[e[1]] if e[0] == 'bin' else 8


def wrap(e, least, extra):
    s = show(e, extra)
    return '(' + s + ')' if level(e) < least else s


def show(e, extra=0.08):
    kind = e[0]
    if kind == 'num':
        s = str(e[1])
    elif kind == 'str':
        s = "'" + e[1].replace("'", "''") + "'"
    elif kind == 'null':
        s = kw('NULL')
    elif kind == 'bool':
        s = kw('TRUE' if e[1] else 'FALSE')
    elif kind == 'col':
        s = e[2] if e[1] == '' else e[1] + rnd.choice(['.', '.', ' . ']) + e[2]
    elif kind == 'call':
        s = kw(e[1]) + rnd.choice(['(', '(', ' ( ']) + ('*' if e[2] == ['star'] else show(e[2], extra)) + ')'
    elif kind == 'un' and e[1] == 'NOT':
        s = kw('NOT') + gap() + wrap(e[2], 3, extra)
    elif kind == 'un':
        s = '-' + rnd.choice(['', '', ' ']) + wrap(e[2], 8, extra)
    elif kind == 'isnull':
        s = wrap(e[1], 4, extra) + gap() + kw('IS') + gap() + (kw('NOT') + gap() if e[2] else '') + kw('NULL')
    else:
        p = LEVEL[e[1]]
        left, right = wrap(e[2], p, extra), wrap(e[3], p + 1, extra)
        if e[1] in ['AND', 'OR']:
            s = left + gap() + kw(e[1]) + gap() + right
        else:  # a symbol may touch its operands, but two minus signs in a row would start a comment
            tight = chance(0.25) and not right.startswith('-') and not left.endswith('-')
            s = left + e[1] + right if tight else left + gap() + e[1] + gap() + right
    return '(' + rnd.choice(['', ' ']) + s + ')' if chance(extra) else s


def show_select(t):
    _, distinct, items, sources, where, group, having, order, limit, offset = t
    def item(i):
        if i[0] == 'star':
            return '*' if i[1] == '' else i[1] + '.*'
        return show(i[1]) + (gap() + kw('AS') + ' ' + i[2] if i[2] else '')
    def table(name, alias):
        return name if alias == name and chance(0.9) else name + ' ' + (kw('AS') + ' ' if chance(0.4) else '') + alias
    s = kw('SELECT') + gap() + (kw('DISTINCT') + gap() if distinct else '') + (',' + gap()).join(item(i) for i in items)
    s += gap() + kw('FROM') + gap() + table(sources[0][1], sources[0][2])
    for kind, name, alias, cond in sources[1:]:
        s += gap() + (kw('LEFT') + ' ' if kind == 'left' else '') + kw('JOIN') + ' ' + table(name, alias) + gap() + kw('ON') + ' ' + show(cond)
    if where is not None:
        s += gap() + kw('WHERE') + gap() + show(where)
    if group:
        s += gap() + kw('GROUP') + ' ' + kw('BY') + ' ' + ', '.join(show(e) for e in group)
    if having is not None:
        s += gap() + kw('HAVING') + ' ' + show(having)
    if order:
        s += gap() + kw('ORDER') + ' ' + kw('BY') + ' ' + ', '.join(show(k[0]) + (' ' + kw('DESC') if k[1] else ' ' + kw('ASC') if chance(0.3) else '') for k in order)
    if limit is not None:
        s += gap() + kw('LIMIT') + ' ' + str(limit) + (' ' + kw('OFFSET') + ' ' + str(offset) if offset or chance(0.2) else '')
    return s


def show_statement(t):
    kind = t[0]
    if kind == 'select':
        return show_select(t)
    if kind == 'create':
        return kw('CREATE') + ' ' + kw('TABLE') + ' ' + t[1] + gap() + '(' + (',' + gap()).join(c[0] + ' ' + kw(c[1]) for c in t[2]) + ')'
    if kind == 'insert':
        cols = ' (' + ', '.join(t[2]) + ')' if t[2] else ''
        return kw('INSERT') + ' ' + kw('INTO') + ' ' + t[1] + cols + gap() + kw('VALUES') + gap() + (',' + gap()).join('(' + ', '.join(show(e) for e in row) + ')' for row in t[3])
    if kind == 'update':
        return kw('UPDATE') + ' ' + t[1] + ' ' + kw('SET') + ' ' + ', '.join(a[0] + ' = ' + show(a[1]) for a in t[2]) + (gap() + kw('WHERE') + ' ' + show(t[3]) if t[3] is not None else '')
    if kind == 'delete':
        return kw('DELETE') + ' ' + kw('FROM') + ' ' + t[1] + (gap() + kw('WHERE') + ' ' + show(t[2]) if t[2] is not None else '')
    return kw(kind.upper())


# --- Random statements and databases -----------------------------------------------------------------------

def gen_sources():
    """A FROM clause over the schema: [sources, scope]. Join conditions mostly match int columns."""
    names = list(SCHEMA)
    first = rnd.choice(names)
    alias = rnd.choice([first, first, first[0], 'x'])
    sources, scope = [['table', first, alias]], [[alias, c[0], c[1]] for c in SCHEMA[first]]
    for n in range(rnd.choice([0, 0, 0, 0, 1, 1, 1, 2])):
        name = rnd.choice(names)
        used = [s[2] for s in sources]
        alias = name if name not in used else rnd.choice(['y', 'z', 'j'])
        if chance(0.03):
            alias = used[0]  # the same alias twice: an error
        mine = [[alias, c[0], c[1]] for c in SCHEMA[name]]
        k = rnd.random()
        if k < 0.7:
            a, b = rnd.choice([c for c in scope if c[2] == 'INT']), rnd.choice([c for c in mine if c[2] == 'INT'])
            cond = ['bin', rnd.choice(['=', '=', '=', '<', '>=']), ['col', a[0], a[1]], ['col', b[0], b[1]]]
        elif k < 0.8:
            cond = ['bool', True]
        else:
            cond = gen('BOOL', scope + mine, 2)
        scope = scope + mine
        sources.append([rnd.choice(['join', 'join', 'left']), name, alias, cond])
    return sources, scope


def gen_select():
    sources, scope = gen_sources()
    where = gen('BOOL', scope, 2, chance(0.03)) if chance(0.55) else None
    group, having, order, items = [], None, [], []
    if chance(0.4):  # grouped
        group = [gen(rnd.choice(['INT', 'TEXT']), scope, rnd.choice([0, 0, 0, 1])) for _ in range(rnd.choice([0, 1, 1, 1, 2]))]
        items = [['item', g, rnd.choice(['', '', 'k'])] for g in group if chance(0.8)]
        items += [['item', gen(rnd.choice(['INT', 'INT', 'TEXT']), scope, 2, True), rnd.choice(['', '', 'n', 'total'])] for _ in range(rnd.randint(1, 3))]
        if chance(0.35):
            having = gen('BOOL', scope, 2, True)
        if chance(0.5):
            order = [[rnd.choice(group) if group and chance(0.5) else gen('INT', scope, 1, True), chance(0.4)] for _ in range(rnd.choice([1, 1, 2]))]
    else:
        k = rnd.random()
        if k < 0.15:
            items = [['star', '']]
        elif k < 0.25:
            items = [['star', rnd.choice([s[2] for s in sources]) if chance(0.95) else 'nosuch']] + [['item', gen('INT', scope, 1), '']] * chance(0.5)
        else:
            items = [['item', gen(rnd.choice(['INT', 'INT', 'TEXT', 'BOOL']), scope, rnd.choice([0, 1, 2])), rnd.choice(['', '', '', 'v', 'w'])] for _ in range(rnd.randint(1, 4))]
        if chance(0.6):
            order = [[gen(rnd.choice(['INT', 'INT', 'TEXT']) if chance(0.97) else 'BOOL', scope, rnd.choice([0, 0, 1])), chance(0.4)] for _ in range(rnd.choice([1, 1, 2, 3]))]
    limit, offset = (rnd.randint(0, 5), rnd.choice([0, 0, 1, 2])) if chance(0.25) else (None, 0)
    return ['select', chance(0.15), items, sources, where, group, having, order, limit, offset]


def gen_value(column_type):
    if chance(0.15):
        return None
    return rnd.randint(-3, 9) if column_type == 'INT' else rnd.choice(TEXTS)


def gen_db(names=None):
    db = {}
    for name in names or list(SCHEMA):
        rows = []
        for n in range(rnd.choice([0, 1, 2, 3, 4, 4, 5, 6])):
            row = [gen_value(c[1]) for c in SCHEMA[name]]
            if name != 't' and chance(0.85):
                row[0] = n + 1  # ids that joins can meet
            if name == 'orders' and chance(0.85):
                row[1] = rnd.randint(1, 4)
            rows.append(row)
        db[name] = [SCHEMA[name], rows]
    return db


def gen_insert():
    name = rnd.choice(list(SCHEMA)) if chance(0.96) else 'nosuch'
    columns = SCHEMA.get(name, SCHEMA['t'])
    listed = []
    if chance(0.4):
        listed = rnd.sample([c[0] for c in columns], rnd.randint(1, len(columns)))
        if chance(0.06):
            listed[0] = rnd.choice(['nosuch', listed[-1]])
    target = [next((c for c in columns if c[0] == n), columns[0]) for n in listed] if listed else columns
    rows = []
    for _ in range(rnd.choice([1, 1, 2, 3])):
        row = [gen(c[1], [], rnd.choice([0, 0, 1, 2])) if chance(0.9) else ['null'] for c in target]
        if chance(0.05):
            row = row[:-1] or row + row
        if chance(0.04):
            row[0] = rnd.choice([['col', '', 'a'], ['call', 'COUNT', ['star']], ['bool', True]])
        rows.append(row)
    return ['insert', name, listed, rows]


def gen_update():
    name = rnd.choice(list(SCHEMA)) if chance(0.96) else 'nosuch'
    columns = SCHEMA.get(name, SCHEMA['t'])
    scope = [[name, c[0], c[1]] for c in columns]
    picked = rnd.sample(columns, rnd.choice([1, 1, 2]))
    sets = [[c[0] if chance(0.96) else 'nosuch', gen(c[1], scope, rnd.choice([0, 1, 2]), chance(0.03))] for c in picked]
    if chance(0.04):
        sets.append(list(sets[0]))
    return ['update', name, sets, gen('BOOL', scope, 2, chance(0.03)) if chance(0.7) else None]


def gen_delete():
    name = rnd.choice(list(SCHEMA)) if chance(0.96) else 'nosuch'
    scope = [[name, c[0], c[1]] for c in SCHEMA.get(name, SCHEMA['t'])]
    return ['delete', name, gen('BOOL', scope, 2, chance(0.03)) if chance(0.75) else None]


def gen_create():
    name = rnd.choice(['u', 'log', 'people', 't2'])
    columns = [[rnd.choice(['id', 'k', 'v', 'note', 'n']), rnd.choice(['INT', 'TEXT'])] for _ in range(rnd.randint(1, 4))]
    return ['create', name, columns]


def gen_statement():
    k = rnd.random()
    if k < 0.45:
        return gen_select()
    if k < 0.62:
        return gen_insert()
    if k < 0.76:
        return gen_update()
    if k < 0.88:
        return gen_delete()
    if k < 0.95:
        return gen_create()
    return [rnd.choice(['begin', 'commit', 'rollback'])]


def gen_script():
    """A script that builds some of the schema's tables, fills them and works on them, transactions included."""
    names = rnd.sample(list(SCHEMA), rnd.randint(1, 3))
    parts = [show_statement(['create', n, SCHEMA[n]]) for n in names]
    for n in names:
        rows = gen_db([n])[n][1]
        if rows:
            parts.append(show_statement(['insert', n, [], [[ref.literal_tree(v) for v in row] for row in rows]]))
    for _ in range(rnd.randint(2, 7)):
        k = rnd.random()
        if k < 0.25:
            parts.append(kw(rnd.choice(['BEGIN', 'BEGIN', 'COMMIT', 'ROLLBACK', 'ROLLBACK'])))
        else:
            parts.append(show_statement(gen_statement()))
    if chance(0.5):
        parts.append(show_statement(['select', False, [['star', '']], [['table', names[0], names[0]]], None, [], None, [], None, 0]))
    sep = rnd.choice([';', '; ', ';\n', ' ;\n'])
    return sep.join(parts) + (';' if chance(0.5) else '')


def mutate(text):
    """The text with one token dropped, doubled, swapped with its neighbour or replaced: mostly no longer valid."""
    try:
        tokens = ref.tokenize(text)
    except ValueError:
        return text + " '"
    if not tokens:
        return ')'
    n = rnd.randrange(len(tokens))
    k = rnd.random()
    if k < 0.35:
        del tokens[n]
    elif k < 0.55:
        tokens.insert(n, tokens[n])
    elif k < 0.75 and n + 1 < len(tokens):
        tokens[n], tokens[n + 1] = tokens[n + 1], tokens[n]
    else:
        tokens[n] = rnd.choice([['sym', ')'], ['sym', ','], ['kw', 'FROM'], ['kw', 'NOT'], ['num', 3], ['name', 'q'], ['sym', '*'], ['kw', 'AND']])
    return ' '.join(str(v) if k == 'num' else "'" + v.replace("'", "''") + "'" if k == 'str' else v for k, v in tokens)


# --- The cases ---------------------------------------------------------------------------------------------

ALL = [[a, c[0], c[1]] for a in ['people', 'orders', 't'] for c in SCHEMA[a]]
ONE = [['t', c[0], c[1]] for c in SCHEMA['t']]
exprs = [gen(rnd.choice(['INT', 'TEXT', 'BOOL', 'BOOL']), rnd.choice([ONE, ALL, []]), rnd.choice([1, 2, 3, 3, 4]), chance(0.25)) for _ in range(170)]
expr_texts = [show(e, 0.12) for e in exprs]
selects = [gen_select() for _ in range(260)]
select_texts = [show_select(s) for s in selects]
statements = [gen_statement() for _ in range(150)]
statement_texts = [show_statement(s) for s in statements]
scripts = [gen_script() for _ in range(130)]


def row_cases(n, agg):
    """Expression trees with a scope and a row (or a group of rows) to evaluate them on."""
    out = []
    for _ in range(n):
        tables = rnd.choice([['t'], ['t'], ['people'], ['people', 'orders'], ['t', 'people']])
        aliases = [rnd.choice([t, t[0]]) for t in tables]
        scope = [[a, c[0], c[1]] for a, t in zip(aliases, tables) for c in SCHEMA[t]]
        cols = [[c[0], c[1]] for c in scope]
        tree = gen(rnd.choice(['INT', 'TEXT', 'BOOL', 'BOOL']), scope, rnd.choice([1, 2, 3, 4]), agg and chance(0.85) or chance(0.04))
        rows = [[gen_value(c[2]) for c in scope] for _ in range(rnd.choice([0, 1, 2, 3, 3, 5]) if agg else 1)]
        out.append([tree, cols, rows if agg else rows[0]])
    return out


def result_tables(n):
    """Result tables to format: names and rows of mixed values."""
    out = [[['n'], []], [['id', 'name'], [[1, 'ann'], [20, None]]], [['flag'], [[True], [False], [None]]]]
    for _ in range(n):
        width = rnd.randint(1, 4)
        kinds = [rnd.choice(['INT', 'TEXT', 'BOOL', 'MIXED']) for _ in range(width)]
        value = lambda k: None if chance(0.15) else rnd.choice([-120, -1, 0, 7, 33, 1000]) if k == 'INT' else rnd.choice(TEXTS + ['a longer text']) if k == 'TEXT' else chance(0.5) if k == 'BOOL' else rnd.choice([5, 'five', True])
        out.append([[rnd.choice(['id', 'name', 'n', 'total', 'col2', 'a_long_column_name']) for _ in range(width)], [[value(k) for k in kinds] for _ in range(rnd.randint(0, 5))]])
    return out


cases = {
    'tokenize': [[t] for t in expr_texts[:40] + select_texts[:50] + statement_texts[:30] + scripts[:10]] + [[t] for t in [
        '', '  ', '-- only a comment', "'it''s'", "''", "'unclosed", "'a' 'b'", 'a ? b', 'a!=b', 'x<>y<=z>=w=v<u>t', '12abc', 'a.b.c', '1--2\n3', 'SeLeCt Select select selects',
        '_x1 __ a_b', 'count Count COUNT counts', 'a;b;;', '(((', "'new\nline'", 'a\tb\rc\nd', 'π', 'a@b', '"double"', '1.5', '- -1', "x'y", 'null Null NULLS', '%/*+-', "'--not a comment'"]],
    'parse_expression': [[t] for t in expr_texts] + [[mutate(t)] for t in expr_texts[:60]] + [[t] for t in [
        '', '1', '(1)', '((a))', 'a b', '1 +', 'not', 'not not a', 'a is null is not null', '- - 1', 'a = b = c', 'a < b < c', 'a and not b or c', 'not a = b', 'a + not b',
        'count(*)', 'count(*) + sum(a)', 'sum(*)', 'count()', 'max(a, b)', 'sum(sum(a))', 't.a', 't.a.b', 't.', '.a', 'a is', 'a is not', 'a is not 1', '()', '(1', '1)', 'select', 'a ;', "'a' < 'b'", 'true and null', '1 - 2 - 3', '1 - (2 - 3)', '2 * 3 % 4 / 5', '-a * -b', 'a or b and c = d + e * -f']],
    'eval_expr': row_cases(220, False),
    'format_expression': [[t] for t in expr_texts] + [[mutate(t)] for t in expr_texts[:25]] + [[t] for t in [
        '1', '((1))', '-(-1)', '- - 1', '-(1 + 2)', '(-1) + 2', '1 - (2 - 3)', '(1 - 2) - 3', '1 - 2 * 3', '(1 - 2) * 3', 'a is null', '(a is null) is null', '(a = b) is null', 'a = (b is null)', 'not (a and b)', '(not a) and b', 'not (not a)',
        "'it''s' = name", 'count( * ) > 0', 'sum((a + 1))', 'max(-a)', 't . a + 1', '(a or b) and c', 'a or (b and c)', '(a and b) or c', 'a = (b = c)', '(a = b) = c', '- (a * b)', '-a * b', 'a * (b * c)', 'a / (b % c)', 'not a is null', '(a + b) is not null', 'TRUE and FALSE or NULL']],
    'fold_constants': [[e] for e in exprs] + [[gen(rnd.choice(['INT', 'BOOL']), [], rnd.choice([2, 3, 4]))] for _ in range(60)] + [[ref.parse_expression(t)] for t in [
        '1 + 2', '1 - 3', '1 / 0', '(1 - 3) / 0', 'a + (2 * 3)', '(a + 2) * 3', 'true and null', 'null or true', 'null and null', '1 = 1', "'a' < 'b'", '1 < null', '1 is null', 'null is null', 'not true', '- (2 + 3)', '-(-(2))',
        'sum(1 + 2)', 'count(*) + (1 + 1)', "1 + 'a'", "(1 + 'a') is null", 'a = 1 or 2 > 1', '0 * a', 'max(a) - (3 - 5)', '7 / 2', '-7 / 2', '-7 % 2', 'true = false', 'not 1', '(1 + 1) + (a + (2 + 2))']],
    'parse_select': [[t] for t in select_texts[:150]] + [[mutate(t)] for t in select_texts[:60]] + [[t] for t in [
        'select', 'select *', 'select * from', 'select * from t;', 'select from t', 'select * from t where', 'select * from t t2', 'select * from t as t2', 'select * from t as', 'select t.* from t', 'select t.*, a from t',
        'select a as from t', 'select a b from t', 'select distinct a from t', 'select a from t limit 3', 'select a from t limit', 'select a from t limit a', 'select a from t limit 3 offset 1', 'select a from t offset 1', 'select a from t limit 3 offset',
        'select a from t order by a', 'select a from t order by a asc, b desc', 'select a from t order a', 'select a from t group by a having count(*) > 1', 'select a from t having a > 1', 'select a from t order by a where a > 1',
        'select a from t group by', 'select a from t join u on t.a = u.a', 'select a from t join u', 'select a from t left join u x on true', 'select a from t left u on true', 'select a from t join u on true join v as w on false',
        'select a from t, u', 'select 1', 'select * from t where a > 1 where b > 1', 'select * from t limit 1 limit 2', 'delete from t', 'select count(*), max(a) from t', 'select * from select', 'select a, from t']],
    'parse_statement': [[t] for t in statement_texts] + [[mutate(t)] for t in statement_texts[:50]] + [[t] for t in [
        '', 'begin', 'Commit', 'ROLLBACK', 'begin;', 'begin commit', 'create table t (a int)', 'create table t ()', 'create table t (a)', 'create table t (a int,)', 'create table t (a int, b text, a int)', 'create t (a int)', 'create table (a int)', 'create table t (a float)',
        'insert into t values (1)', 'insert into t values ()', 'insert into t values (1), (2, 3)', 'insert into t values 1', 'insert into t (a) values (1)', 'insert into t () values (1)', 'insert t values (1)', 'insert into t values (1),', 'insert into t (a, b) values (1, a + 1)',
        'update t set a = 1', 'update t set a = 1, b = a where c is null', 'update t set', 'update t a = 1', 'update t set a 1', 'update t set a = 1 where', 'delete from t', 'delete t', 'delete from t where a = 1', 'delete from', 'delete from t where',
        'select * from t', 'drop table t', 'table t', '1', 'select * from t; select * from t']],
    'parse_script': [[t] for t in scripts[:70]] + [[mutate(t)] for t in scripts[:25]] + [[t] for t in [
        '', ';', ';;', 'begin', 'begin;', 'begin;;', 'begin; commit', 'begin commit', '-- nothing\n', 'begin; -- then\ncommit;', 'select * from t; delete from t;', 'select * from t delete from t', '; begin', 'begin ; ; commit', 'create table t (a int); insert into t values (1); select a from t']],
    'exec_insert': [[gen_db(), gen_insert()] for _ in range(130)],
    'eval_group': row_cases(200, True),
    'from_rows': [[gen_db(), gen_sources()[0]] for _ in range(130)] + [[{}, [['table', 't', 't']]], [gen_db(), [['table', 't', 't'], ['join', 'nosuch', 'n', ['bool', True]]]]],
    'run_select': [[gen_db(), s] for s in selects],
    'execute': [[gen_db(), s] for s in statements] + [[{}, s] for s in statements[:15]],
    'format_rows': [t for t in result_tables(90)],
    'run_script': [[t] for t in scripts] + [[mutate(t)] for t in scripts[:15]] + [[t] for t in [
        '', 'begin', 'commit', 'rollback', 'begin; begin; commit; commit', 'select 1', 'select * from t', 'create table t (a int); create table t (a int)',
        'create table t (a int); begin; insert into t values (1); select * from t; rollback; select * from t',
        'create table t (a int); begin; insert into t values (1); commit; rollback; select * from t',
        "create table t (a int); begin; insert into t values ('x'); insert into t values (2); commit; select * from t",
        'create table t (a int, b text); insert into t values (1, null), (null, \'a\'); select * from t order by a desc; select count(a), count(b), count(*) from t',
        'begin; create table t (a int); rollback; select * from t', 'create table t (a int); insert into t values (1), (2), (3); update t set a = a * 2 where a > 1; delete from t where a = 4; select a from t']],
    'run_and_show': [[t] for t in scripts[:60]] + [[t] for t in [
        '', 'begin', 'commit', 'select * from t', 'create table t (a int); select * from t', 'create table t (a int); insert into t values (1); delete from t; delete from t',
        "create table t (id int, name text); insert into t values (1, 'ann'), (20, null), (-3, 'a longer name'); select * from t; select name, id from t order by id",
        'create table t (a int); insert into t values (1), (2); select a > 1 as big, a from t; select sum(a), count(*) from t where a > 5; update t set a = null; select * from t']],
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
