"""Runs a lab's Python functions against test cases. Reads one JSON job on standard input, prints one JSON result.

The harness (src/code/domain.ts) starts this inside the macOS sandbox (no network, no writes outside a temporary
folder, no reading of the user's files), with limits on time and memory. This file adds a screen on the code itself.

Job: {"source": the module's text, "function": the function under test,
      "cases": [[arg, ...], ...] hidden test inputs (may be empty),
      "examples": true to also run the `call == value` lines of the function's docstring}
Result: {"refused": [reason, ...]} when the code is not allowed or does not load, otherwise
        {"results": [{"ok": value} | {"error": exception type}, ...], "examples": [[line, passed], ...]}
"""
import ast, copy, json, resource, sys

BANNED_NAMES = {'eval', 'exec', 'open', 'compile', '__import__', 'globals', 'locals', 'vars', 'getattr', 'setattr',
                'delattr', 'input', 'breakpoint', 'exit', 'quit', 'help', 'memoryview', 'type', 'object', 'super'}


def screen(tree):
    """What the code may not contain: imports, dunder names, and the builtins that reach outside the function."""
    bad = []
    for node in ast.walk(tree):
        if isinstance(node, (ast.Import, ast.ImportFrom)):
            bad.append('imports are not allowed')
        elif isinstance(node, ast.Name) and (node.id in BANNED_NAMES or node.id.startswith('__')):
            bad.append(f'`{node.id}` is not allowed')
        elif isinstance(node, ast.Attribute) and node.attr.startswith('_'):
            bad.append(f'attribute `{node.attr}` is not allowed')
        elif isinstance(node, (ast.Global, ast.Nonlocal, ast.ClassDef, ast.AsyncFunctionDef, ast.With, ast.AsyncWith)):
            bad.append(f'{type(node).__name__} is not allowed')
    return sorted(set(bad))


def plain(v, depth=0):
    """A result as JSON can carry it: tuples become lists; anything else that is not plain data is named by its type."""
    if depth > 60:
        return '<too deep>'
    if isinstance(v, bool) or v is None or isinstance(v, (int, str)):
        return v
    if isinstance(v, float):
        return v if v == v and abs(v) != float('inf') else repr(v)
    if isinstance(v, (list, tuple)):
        return [plain(x, depth + 1) for x in v]
    if isinstance(v, dict):
        return {str(k): plain(x, depth + 1) for k, x in v.items()}
    return f'<{type(v).__name__}>'


def main():
    job = json.loads(sys.stdin.read())
    resource.setrlimit(resource.RLIMIT_CPU, (job.get('seconds', 10), job.get('seconds', 10) + 1))
    sys.setrecursionlimit(2000)
    try:
        tree = ast.parse(job['source'])
    except SyntaxError as e:
        return {'refused': [f'syntax error, line {e.lineno}: {e.msg}']}
    bad = screen(tree)
    if bad:
        return {'refused': bad}
    space = {}
    try:
        exec(compile(tree, 'lab', 'exec'), space)
    except Exception as e:
        return {'refused': [f'the code does not load: {type(e).__name__}: {str(e)[:200]}']}
    f = space.get(job['function'])
    if not callable(f):
        return {'refused': [f"no function named {job['function']}"]}
    results = []
    for args in job.get('cases', []):
        try:
            results.append({'ok': plain(f(*copy.deepcopy(args)))})
        except RecursionError:
            results.append({'error': 'RecursionError'})
        except Exception as e:
            results.append({'error': type(e).__name__})
    examples = []
    if job.get('examples'):
        for line in (ast.get_docstring(next(n for n in tree.body if isinstance(n, ast.FunctionDef) and n.name == job['function'])) or '').splitlines():
            line = line.strip()
            if '==' not in line or not line.startswith(job['function'] + '('):
                continue
            try:
                check = ast.parse(line, mode='eval')
                if screen(check):
                    examples.append([line, False]); continue
                examples.append([line, eval(compile(check, 'example', 'eval'), space) is True])
            except Exception:
                examples.append([line, False])
    return {'results': results, 'examples': examples}


if __name__ == '__main__':
    try:
        out = main()
    except MemoryError:
        out = {'refused': ['out of memory']}
    print(json.dumps(out))
