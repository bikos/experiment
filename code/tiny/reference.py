# The tiny set's reference solution: a small expression language in three layers (tokenizer, parser, evaluator).
# One top-level function per task. The problem set is read from this file: a function's statement is its `def` line
# and docstring, its reference work is its body, and the functions it calls are what it uses (code/README.md).
# Labs never see the bodies.


def skip_spaces(s: str, i: int) -> int:
    """Return the first index j >= i where s[j] is not a space or tab; len(s) if there is none.

    skip_spaces("a  b", 1) == 3
    skip_spaces("ab", 1) == 1
    skip_spaces("a  ", 1) == 3
    """
    while i < len(s) and s[i] in " \t":
        i += 1
    return i


def read_number(s: str, i: int) -> list:
    """Read the run of decimal digits that starts at s[i]. Return [value, j]: its value as an int, and the index
    just after it. Raise ValueError if s[i] is not a digit (or i is past the end).

    read_number("12+3", 0) == [12, 2]
    read_number("12+3", 3) == [3, 4]
    """
    j = i
    while j < len(s) and s[j] in "0123456789":
        j += 1
    if j == i:
        raise ValueError("no digit")
    return [int(s[i:j]), j]


def read_name(s: str, i: int) -> list:
    """Read the name that starts at s[i]: an ASCII letter or underscore, then any ASCII letters, digits or
    underscores. Return [name, j] with j the index just after it. Raise ValueError if no name starts at s[i].

    read_name("x1+y", 0) == ["x1", 2]
    read_name("_a b", 0) == ["_a", 2]
    """
    letters = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ_"
    if i >= len(s) or s[i] not in letters:
        raise ValueError("no name")
    j = i + 1
    while j < len(s) and s[j] in letters + "0123456789":
        j += 1
    return [s[i:j], j]


def tokenize(s: str) -> list:
    """Split an expression into tokens (see the definitions for the token format). Spaces and tabs between tokens
    are dropped. Raise ValueError on any other character.

    tokenize("x1 + 20") == [["name", "x1"], ["op", "+"], ["num", 20]]
    tokenize("(2)") == [["lparen", "("], ["num", 2], ["rparen", ")"]]
    tokenize("") == []
    """
    out = []
    i = skip_spaces(s, 0)
    while i < len(s):
        c = s[i]
        if c in "0123456789":
            value, i = read_number(s, i)
            out.append(["num", value])
        elif c in "+-*/%^":
            out.append(["op", c])
            i += 1
        elif c == "(":
            out.append(["lparen", c])
            i += 1
        elif c == ")":
            out.append(["rparen", c])
            i += 1
        else:
            name, i = read_name(s, i)
            out.append(["name", name])
        i = skip_spaces(s, i)
    return out


def precedence(op: str) -> int:
    """How tightly a binary operator binds: 1 for + and -, 2 for *, / and %, 3 for ^. Raise ValueError for
    anything else.

    precedence("+") == 1
    precedence("%") == 2
    precedence("^") == 3
    """
    table = {"+": 1, "-": 1, "*": 2, "/": 2, "%": 2, "^": 3}
    if op not in table:
        raise ValueError("not an operator")
    return table[op]


def expect(tokens: list, i: int, kind: str) -> int:
    """Check that tokens[i] exists and has the given kind. Return i + 1; raise ValueError otherwise.

    expect([["num", 1], ["rparen", ")"]], 1, "rparen") == 2
    expect([["num", 1]], 0, "num") == 1
    """
    if i >= len(tokens) or tokens[i][0] != kind:
        raise ValueError("expected " + kind)
    return i + 1


def parse_expr(tokens: list, i: int, min_prec: int) -> list:
    """Parse the longest expression that starts at tokens[i] and whose binary operators all have precedence
    >= min_prec. Return [tree, j]: its tree (see the definitions) and the index just after it.

    An operand is a number, a name, a parenthesised expression, or "-" followed by an operand (negation, which
    binds tighter than every binary operator). + - * / % group to the left; ^ groups to the right. Raise
    ValueError if no expression starts at tokens[i] or a bracket is not closed.

    parse_expr([["num", 1], ["op", "+"], ["num", 2]], 0, 1) == [["bin", "+", ["num", 1], ["num", 2]], 3]
    parse_expr([["num", 1], ["op", "+"], ["num", 2]], 0, 2) == [["num", 1], 1]
    parse_expr([["op", "-"], ["name", "x"]], 0, 1) == [["neg", ["var", "x"]], 2]
    """
    if i >= len(tokens):
        raise ValueError("expression expected")
    kind, value = tokens[i]
    if kind == "num":
        left, i = ["num", value], i + 1
    elif kind == "name":
        left, i = ["var", value], i + 1
    elif kind == "lparen":
        left, i = parse_expr(tokens, i + 1, 1)
        i = expect(tokens, i, "rparen")
    elif kind == "op" and value == "-":
        inner, i = parse_expr(tokens, i + 1, 4)
        left = ["neg", inner]
    else:
        raise ValueError("expression expected")
    while i < len(tokens) and tokens[i][0] == "op" and precedence(tokens[i][1]) >= min_prec:
        op = tokens[i][1]
        p = precedence(op)
        right, i = parse_expr(tokens, i + 1, p if op == "^" else p + 1)
        left = ["bin", op, left, right]
    return [left, i]


def parse(tokens: list) -> list:
    """Parse all the tokens as one expression and return its tree. Raise ValueError if they are not exactly one
    expression (nothing may be left over, and an empty list is not an expression).

    parse([["num", 1], ["op", "*"], ["name", "y"]]) == ["bin", "*", ["num", 1], ["var", "y"]]
    parse([["num", 7]]) == ["num", 7]
    """
    tree, i = parse_expr(tokens, 0, 1)
    if i != len(tokens):
        raise ValueError("unexpected token")
    return tree


def apply_op(op: str, a: int, b: int) -> int:
    """Apply a binary operator to two ints: + - * as usual; / is floor division and % its remainder (as Python's
    // and %); ^ is power. Raise ValueError for division or remainder by zero, for a negative exponent, and for
    an unknown operator.

    apply_op("/", 7, 2) == 3
    apply_op("%", -7, 2) == 1
    apply_op("^", 2, 10) == 1024
    """
    if op == "+":
        return a + b
    if op == "-":
        return a - b
    if op == "*":
        return a * b
    if op == "/" or op == "%":
        if b == 0:
            raise ValueError("division by zero")
        return a // b if op == "/" else a % b
    if op == "^":
        if b < 0:
            raise ValueError("negative exponent")
        return a ** b
    raise ValueError("unknown operator")


def eval_tree(tree: list, env: dict) -> int:
    """The value of a tree, with each variable's value looked up in env. Raise ValueError for a variable that is
    not in env, and for the errors of the operators (division by zero, negative exponent).

    eval_tree(["bin", "+", ["num", 1], ["var", "x"]], {"x": 4}) == 5
    eval_tree(["neg", ["num", 3]], {}) == -3
    """
    kind = tree[0]
    if kind == "num":
        return tree[1]
    if kind == "var":
        if tree[1] not in env:
            raise ValueError("unknown variable " + tree[1])
        return env[tree[1]]
    if kind == "neg":
        return -eval_tree(tree[1], env)
    return apply_op(tree[1], eval_tree(tree[2], env), eval_tree(tree[3], env))


def fold_constants(tree: list) -> list:
    """Simplify a tree by working out every part that has no variable in it. A part with no variable becomes
    ["num", value]; a part with a variable keeps its shape, with its own parts simplified. A part whose value
    cannot be worked out (division by zero, negative exponent) is left as it is, with its own parts simplified.

    fold_constants(["bin", "+", ["bin", "*", ["num", 2], ["num", 3]], ["var", "x"]]) == ["bin", "+", ["num", 6], ["var", "x"]]
    fold_constants(["neg", ["num", 3]]) == ["num", -3]
    fold_constants(["bin", "/", ["num", 1], ["num", 0]]) == ["bin", "/", ["num", 1], ["num", 0]]
    """
    kind = tree[0]
    if kind == "num" or kind == "var":
        return tree
    if kind == "neg":
        inner = fold_constants(tree[1])
        return ["num", -inner[1]] if inner[0] == "num" else ["neg", inner]
    left, right = fold_constants(tree[2]), fold_constants(tree[3])
    if left[0] == "num" and right[0] == "num":
        try:
            return ["num", apply_op(tree[1], left[1], right[1])]
        except ValueError:
            pass
    return ["bin", tree[1], left, right]


def evaluate(s: str, env: dict) -> int:
    """The value of an expression given as text, with each variable's value looked up in env. Raise ValueError
    if the text is not one well-formed expression, uses a variable that is not in env, or divides by zero.

    evaluate("2 + 3 * x", {"x": 4}) == 14
    evaluate("-(1 - 5) ^ 2", {}) == 16
    evaluate("2 ^ 3 ^ 2", {}) == 512
    """
    return eval_tree(parse(tokenize(s)), env)
