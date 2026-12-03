# The lang set's reference solution: a small programming language in five layers (tokenizer, expression parser,
# program parser, type checker, interpreter) and an optimiser. One top-level function per task. The problem set is
# read from this file: a function's statement is its `def` line and docstring, its reference work is its body, and
# the functions it calls are what it uses (code/README.md). A function may call itself but no two may call each
# other, because labs add one function at a time. Labs never see the bodies.


# --- Tokens ---------------------------------------------------------------------------------------------------


def skip_blank(s: str, i: int) -> int:
    """Return the first index j >= i where s[j] is neither blank (space, tab, newline, carriage return) nor inside a
    comment; len(s) if there is none. A comment starts with # and runs to the end of its line.

    skip_blank("a  b", 1) == 3
    skip_blank("x # note\\ny", 1) == 9
    skip_blank("ab", 1) == 1
    """
    while i < len(s):
        if s[i] in " \t\n\r":
            i += 1
        elif s[i] == "#":
            while i < len(s) and s[i] != "\n":
                i += 1
        else:
            break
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


def read_word(s: str, i: int) -> list:
    """Read the word that starts at s[i]: an ASCII letter or underscore, then any ASCII letters, digits or
    underscores. Return [word, j] with j the index just after it. Raise ValueError if no word starts at s[i].

    read_word("x1+y", 0) == ["x1", 2]
    read_word("_a b", 0) == ["_a", 2]
    """
    letters = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ_"
    if i >= len(s) or s[i] not in letters:
        raise ValueError("no word")
    j = i + 1
    while j < len(s) and s[j] in letters + "0123456789":
        j += 1
    return [s[i:j], j]


def read_operator(s: str, i: int) -> list:
    """Read the operator that starts at s[i], the longest one that fits: first the two-character operators
    == != <= >= && ||, then the one-character operators + - * / % < > ! =. Return [operator, j] with j the index
    just after it. Raise ValueError if no operator starts at s[i].

    read_operator("<=1", 0) == ["<=", 2]
    read_operator("a<b", 1) == ["<", 2]
    read_operator("=x", 0) == ["=", 1]
    """
    if s[i:i + 2] in ["==", "!=", "<=", ">=", "&&", "||"]:
        return [s[i:i + 2], i + 2]
    if i < len(s) and s[i] in "+-*/%<>!=":
        return [s[i], i + 1]
    raise ValueError("no operator")


def word_token(word: str) -> list:
    """The token for a word: ["kw", word] if it is a keyword (let if else while fn return print true false),
    otherwise ["name", word].

    word_token("while") == ["kw", "while"]
    word_token("whilst") == ["name", "whilst"]
    """
    if word in ["let", "if", "else", "while", "fn", "return", "print", "true", "false"]:
        return ["kw", word]
    return ["name", word]


def tokenize(s: str) -> list:
    """Split a program's text into tokens (see the definitions for the token format). Blanks and comments between
    tokens are dropped. Raise ValueError on any character that starts no token.

    tokenize("let x = 2;") == [["kw", "let"], ["name", "x"], ["op", "="], ["num", 2], ["punct", ";"]]
    tokenize("a<=b # c") == [["name", "a"], ["op", "<="], ["name", "b"]]
    tokenize("") == []
    """
    out = []
    i = skip_blank(s, 0)
    while i < len(s):
        c = s[i]
        if c in "0123456789":
            value, i = read_number(s, i)
            out.append(["num", value])
        elif c in "(){},;":
            out.append(["punct", c])
            i += 1
        elif c in "+-*/%<>!=&|":
            op, i = read_operator(s, i)
            out.append(["op", op])
        else:
            word, i = read_word(s, i)
            out.append(word_token(word))
        i = skip_blank(s, i)
    return out


# --- Expressions ----------------------------------------------------------------------------------------------


def binary_precedence(op: str) -> int:
    """How tightly a binary operator binds: 1 for ||, 2 for &&, 3 for == and !=, 4 for < <= > >=, 5 for + and -,
    6 for * / %. Anything else (including "!" and "=") gives 0.

    binary_precedence("||") == 1
    binary_precedence("<=") == 4
    binary_precedence("=") == 0
    """
    table = {"||": 1, "&&": 2, "==": 3, "!=": 3, "<": 4, "<=": 4, ">": 4, ">=": 4, "+": 5, "-": 5, "*": 6, "/": 6, "%": 6}
    return table.get(op, 0)


def is_token(tokens: list, i: int, kind: str, value) -> bool:
    """True if tokens[i] exists and equals [kind, value].

    is_token([["punct", "("]], 0, "punct", "(") == True
    is_token([["punct", "("]], 1, "punct", "(") == False
    is_token([["op", "-"]], 0, "op", "+") == False
    """
    return i < len(tokens) and tokens[i][0] == kind and tokens[i][1] == value


def expect(tokens: list, i: int, kind: str, value) -> int:
    """Check that tokens[i] exists and equals [kind, value]. Return i + 1; raise ValueError otherwise.

    expect([["num", 1], ["punct", ";"]], 1, "punct", ";") == 2
    expect([["kw", "if"]], 0, "kw", "if") == 1
    """
    if not is_token(tokens, i, kind, value):
        raise ValueError("expected " + str(value))
    return i + 1


def parse_literal(tokens: list, i: int) -> list:
    """If tokens[i] is a number, true or false, or a name that is not followed by "(", return [tree, i + 1] with
    its tree (["num", n], ["bool", True/False] or ["var", name]). Otherwise return [None, i].

    parse_literal([["num", 4]], 0) == [["num", 4], 1]
    parse_literal([["kw", "false"]], 0) == [["bool", False], 1]
    parse_literal([["name", "f"], ["punct", "("]], 0) == [None, 0]
    """
    if i >= len(tokens):
        return [None, i]
    kind, value = tokens[i]
    if kind == "num":
        return [["num", value], i + 1]
    if kind == "kw" and value in ["true", "false"]:
        return [["bool", value == "true"], i + 1]
    if kind == "name" and not is_token(tokens, i + 1, "punct", "("):
        return [["var", value], i + 1]
    return [None, i]


def parse_call_args(tokens: list, i: int, parse_sub) -> list:
    """Parse an argument list that starts at tokens[i]: "(", zero or more expressions separated by commas, ")".
    Each expression is parsed by calling parse_sub(tokens, j, 1), which returns [tree, the index just after it]
    (parse_expr is such a function). Return [argument trees, j] with j the index just after ")". Raise ValueError
    if tokens[i] is not "(" or the list is not closed.

    parse_call_args([["punct", "("], ["punct", ")"]], 0, None) == [[], 2]
    parse_call_args([["punct", "("], ["num", 1], ["punct", ","], ["num", 2], ["punct", ")"]], 0, lambda t, j, p: [["num", t[j][1]], j + 1]) == [[["num", 1], ["num", 2]], 5]
    """
    j = expect(tokens, i, "punct", "(")
    args = []
    if is_token(tokens, j, "punct", ")"):
        return [args, j + 1]
    while True:
        arg, j = parse_sub(tokens, j, 1)
        args.append(arg)
        if is_token(tokens, j, "punct", ","):
            j += 1
        else:
            return [args, expect(tokens, j, "punct", ")")]


def parse_operand(tokens: list, i: int, parse_sub) -> list:
    """Parse the operand that starts at tokens[i]: a number, true, false, a variable, a call name(arguments), a
    parenthesised expression, or - or ! followed by an operand. Return [tree, j] with j the index just after it.
    Whole expressions inside it (in brackets, or arguments) are parsed by calling parse_sub(tokens, j, 1), which
    returns [tree, the index just after it] (parse_expr is such a function). Raise ValueError if no operand starts
    at tokens[i].

    parse_operand([["num", 4], ["op", "+"]], 0, None) == [["num", 4], 1]
    parse_operand([["op", "-"], ["op", "!"], ["name", "b"]], 0, None) == [["un", "-", ["un", "!", ["var", "b"]]], 3]
    parse_operand([["name", "f"], ["punct", "("], ["punct", ")"]], 0, None) == [["call", "f", []], 3]
    """
    tree, j = parse_literal(tokens, i)
    if tree is not None:
        return [tree, j]
    if i >= len(tokens):
        raise ValueError("expression expected")
    kind, value = tokens[i]
    if kind == "op" and value in ["-", "!"]:
        inner, j = parse_operand(tokens, i + 1, parse_sub)
        return [["un", value, inner], j]
    if kind == "punct" and value == "(":
        tree, j = parse_sub(tokens, i + 1, 1)
        return [tree, expect(tokens, j, "punct", ")")]
    if kind == "name":
        args, j = parse_call_args(tokens, i + 1, parse_sub)
        return [["call", value, args], j]
    raise ValueError("expression expected")


def parse_expr(tokens: list, i: int, min_prec: int) -> list:
    """Parse the longest expression that starts at tokens[i] and whose binary operators all have precedence
    >= min_prec (min_prec >= 1). Return [tree, j]: its tree (see the definitions) and the index just after it.
    Operands are as in parse_operand; every binary operator groups to the left. Raise ValueError if no expression
    starts at tokens[i], or a bracket or argument list is not closed.

    parse_expr([["num", 1], ["op", "+"], ["num", 2]], 0, 1) == [["bin", "+", ["num", 1], ["num", 2]], 3]
    parse_expr([["num", 1], ["op", "+"], ["num", 2]], 0, 6) == [["num", 1], 1]
    parse_expr([["op", "!"], ["name", "x"]], 0, 1) == [["un", "!", ["var", "x"]], 2]
    """
    left, j = parse_operand(tokens, i, parse_expr)
    while j < len(tokens) and tokens[j][0] == "op" and binary_precedence(tokens[j][1]) >= min_prec:
        op = tokens[j][1]
        right, j = parse_expr(tokens, j + 1, binary_precedence(op) + 1)
        left = ["bin", op, left, right]
    return [left, j]


def parse_expression(tokens: list) -> list:
    """Parse all the tokens as one expression and return its tree. Raise ValueError if they are not exactly one
    expression (nothing may be left over, and an empty list is not an expression).

    parse_expression([["num", 1], ["op", "*"], ["name", "y"]]) == ["bin", "*", ["num", 1], ["var", "y"]]
    parse_expression([["name", "f"], ["punct", "("], ["punct", ")"]]) == ["call", "f", []]
    """
    tree, i = parse_expr(tokens, 0, 1)
    if i != len(tokens):
        raise ValueError("unexpected token")
    return tree


# --- Programs -------------------------------------------------------------------------------------------------


def parse_block(tokens: list, i: int, parse_one) -> list:
    """Parse a block that starts at tokens[i]: "{", zero or more statements, "}". Each statement is parsed by
    calling parse_one(tokens, j), which returns [statement, the index just after it] (parse_statement is such a
    function). Return [statements, j] with j the index just after "}". Raise ValueError if tokens[i] is not "{" or
    the block is not closed.

    parse_block([["punct", "{"], ["punct", "}"]], 0, None) == [[], 2]
    parse_block([["punct", "{"], ["num", 1], ["punct", "}"]], 0, lambda t, j: [["expr", ["num", 1]], j + 1]) == [[["expr", ["num", 1]]], 3]
    """
    j = expect(tokens, i, "punct", "{")
    body = []
    while not is_token(tokens, j, "punct", "}"):
        if j >= len(tokens):
            raise ValueError("} expected")
        stmt, j = parse_one(tokens, j)
        body.append(stmt)
    return [body, j + 1]


def parse_bracketed(tokens: list, i: int) -> list:
    """Parse "(", an expression, ")" starting at tokens[i]. Return [tree, j] with j the index just after ")".
    Raise ValueError if they are not there.

    parse_bracketed([["punct", "("], ["kw", "true"], ["punct", ")"]], 0) == [["bool", True], 3]
    parse_bracketed([["punct", "("], ["name", "x"], ["op", "<"], ["num", 2], ["punct", ")"], ["punct", "{"]], 0) == [["bin", "<", ["var", "x"], ["num", 2]], 5]
    """
    j = expect(tokens, i, "punct", "(")
    tree, j = parse_expr(tokens, j, 1)
    return [tree, expect(tokens, j, "punct", ")")]


def parse_let(tokens: list, i: int) -> list:
    """Parse a declaration that starts at tokens[i]: let NAME = EXPR;. Return [["let", name, tree], j] with j the
    index just after ";". Raise ValueError if it is not one.

    parse_let([["kw", "let"], ["name", "x"], ["op", "="], ["num", 2], ["punct", ";"]], 0) == [["let", "x", ["num", 2]], 5]
    parse_let([["kw", "let"], ["name", "b"], ["op", "="], ["kw", "true"], ["punct", ";"], ["kw", "let"]], 0) == [["let", "b", ["bool", True]], 5]
    """
    j = expect(tokens, i, "kw", "let")
    if j >= len(tokens) or tokens[j][0] != "name":
        raise ValueError("name expected")
    value, k = parse_expr(tokens, expect(tokens, j + 1, "op", "="), 1)
    return [["let", tokens[j][1], value], expect(tokens, k, "punct", ";")]


def parse_if(tokens: list, i: int, parse_one) -> list:
    """Parse an if statement that starts at tokens[i]: if (EXPR) BLOCK, optionally followed by else BLOCK, or by
    else and another if statement. Return [["if", condition, then statements, else statements], j] with j the
    index just after it; with no else, the else statements are []; with else if, they are a list holding that one
    if statement. Statements in the blocks are parsed by calling parse_one(tokens, j), as in parse_block. Raise
    ValueError if it is not one.

    parse_if([["kw", "if"], ["punct", "("], ["kw", "true"], ["punct", ")"], ["punct", "{"], ["punct", "}"]], 0, None) == [["if", ["bool", True], [], []], 6]
    parse_if([["kw", "if"], ["punct", "("], ["kw", "true"], ["punct", ")"], ["punct", "{"], ["punct", "}"], ["kw", "else"], ["punct", "{"], ["punct", "}"]], 0, None) == [["if", ["bool", True], [], []], 9]
    """
    cond, j = parse_bracketed(tokens, expect(tokens, i, "kw", "if"))
    then, j = parse_block(tokens, j, parse_one)
    if not is_token(tokens, j, "kw", "else"):
        return [["if", cond, then, []], j]
    if is_token(tokens, j + 1, "kw", "if"):
        inner, j = parse_if(tokens, j + 1, parse_one)
        return [["if", cond, then, [inner]], j]
    if not is_token(tokens, j + 1, "punct", "{"):
        raise ValueError("{ or if expected after else")
    other, j = parse_block(tokens, j + 1, parse_one)
    return [["if", cond, then, other], j]


def parse_while(tokens: list, i: int, parse_one) -> list:
    """Parse a loop that starts at tokens[i]: while (EXPR) BLOCK. Return [["while", condition, body statements],
    j] with j the index just after it. Statements in the block are parsed by calling parse_one(tokens, j), as in
    parse_block. Raise ValueError if it is not one.

    parse_while([["kw", "while"], ["punct", "("], ["kw", "false"], ["punct", ")"], ["punct", "{"], ["punct", "}"]], 0, None) == [["while", ["bool", False], []], 6]
    parse_while([["kw", "while"], ["punct", "("], ["name", "b"], ["punct", ")"], ["punct", "{"], ["punct", "}"], ["punct", ";"]], 0, None) == [["while", ["var", "b"], []], 6]
    """
    cond, j = parse_bracketed(tokens, expect(tokens, i, "kw", "while"))
    body, j = parse_block(tokens, j, parse_one)
    return [["while", cond, body], j]


def parse_simple(tokens: list, i: int) -> list:
    """Parse a statement that starts at tokens[i] and ends with ";": return EXPR;  print(EXPR);  NAME = EXPR;  or
    EXPR;. Return [statement, j] with j the index just after ";". Raise ValueError if none starts there.

    parse_simple([["kw", "return"], ["num", 0], ["punct", ";"]], 0) == [["return", ["num", 0]], 3]
    parse_simple([["name", "x"], ["op", "="], ["num", 1], ["punct", ";"]], 0) == [["set", "x", ["num", 1]], 4]
    parse_simple([["num", 1], ["punct", ";"]], 0) == [["expr", ["num", 1]], 2]
    """
    if is_token(tokens, i, "kw", "return"):
        value, j = parse_expr(tokens, i + 1, 1)
        stmt = ["return", value]
    elif is_token(tokens, i, "kw", "print"):
        value, j = parse_bracketed(tokens, i + 1)
        stmt = ["print", value]
    elif i < len(tokens) and tokens[i][0] == "name" and is_token(tokens, i + 1, "op", "="):
        value, j = parse_expr(tokens, i + 2, 1)
        stmt = ["set", tokens[i][1], value]
    else:
        value, j = parse_expr(tokens, i, 1)
        stmt = ["expr", value]
    return [stmt, expect(tokens, j, "punct", ";")]


def parse_statement(tokens: list, i: int) -> list:
    """Parse the statement that starts at tokens[i]. Return [statement, j]: its tree (see the definitions) and the
    index just after it. Raise ValueError if no statement starts there; fn is not a statement.

    The statements: let NAME = EXPR;   NAME = EXPR;   print(EXPR);   return EXPR;   EXPR;   { STATEMENTS }
    if (EXPR) BLOCK   if (EXPR) BLOCK else BLOCK   if (EXPR) BLOCK else IF-STATEMENT   while (EXPR) BLOCK,
    where a BLOCK is { STATEMENTS } with zero or more statements. "else if" gives an else list holding one if.

    parse_statement([["kw", "return"], ["num", 0], ["punct", ";"]], 0) == [["return", ["num", 0]], 3]
    parse_statement([["name", "x"], ["op", "="], ["num", 1], ["punct", ";"]], 0) == [["set", "x", ["num", 1]], 4]
    parse_statement([["punct", "{"], ["punct", "}"]], 0) == [["block", []], 2]
    """
    if is_token(tokens, i, "punct", "{"):
        body, j = parse_block(tokens, i, parse_statement)
        return [["block", body], j]
    if is_token(tokens, i, "kw", "let"):
        return parse_let(tokens, i)
    if is_token(tokens, i, "kw", "if"):
        return parse_if(tokens, i, parse_statement)
    if is_token(tokens, i, "kw", "while"):
        return parse_while(tokens, i, parse_statement)
    return parse_simple(tokens, i)


def parse_params(tokens: list, i: int) -> list:
    """Parse a parameter list that starts at tokens[i]: "(", zero or more names separated by commas, ")".
    Return [names, j] with j the index just after ")". Raise ValueError if it is not one.

    parse_params([["punct", "("], ["name", "a"], ["punct", ","], ["name", "b"], ["punct", ")"]], 0) == [["a", "b"], 5]
    parse_params([["punct", "("], ["punct", ")"]], 0) == [[], 2]
    """
    j = expect(tokens, i, "punct", "(")
    names = []
    if is_token(tokens, j, "punct", ")"):
        return [names, j + 1]
    while True:
        if j >= len(tokens) or tokens[j][0] != "name":
            raise ValueError("parameter name expected")
        names.append(tokens[j][1])
        j += 1
        if is_token(tokens, j, "punct", ","):
            j += 1
        else:
            return [names, expect(tokens, j, "punct", ")")]


def parse_function(tokens: list, i: int) -> list:
    """Parse a function definition that starts at tokens[i]: fn NAME(PARAMETERS) { STATEMENTS }. Return
    [["fn", name, parameter names, body statements], j] with j the index just after "}". Raise ValueError if it
    is not one.

    parse_function([["kw", "fn"], ["name", "f"], ["punct", "("], ["punct", ")"], ["punct", "{"], ["punct", "}"]], 0) == [["fn", "f", [], []], 6]
    parse_function([["kw", "fn"], ["name", "g"], ["punct", "("], ["name", "n"], ["punct", ")"], ["punct", "{"], ["kw", "return"], ["name", "n"], ["punct", ";"], ["punct", "}"]], 0) == [["fn", "g", ["n"], [["return", ["var", "n"]]]], 10]
    """
    j = expect(tokens, i, "kw", "fn")
    if j >= len(tokens) or tokens[j][0] != "name":
        raise ValueError("function name expected")
    name = tokens[j][1]
    params, j = parse_params(tokens, j + 1)
    body, j = parse_block(tokens, j, parse_statement)
    return [["fn", name, params, body], j]


def parse_program(tokens: list) -> list:
    """Parse all the tokens as a program: function definitions and statements in any order. Return
    ["program", functions, statements], each list in the order written. Raise ValueError if the tokens are not a
    program.

    parse_program([["kw", "print"], ["punct", "("], ["num", 1], ["punct", ")"], ["punct", ";"]]) == ["program", [], [["print", ["num", 1]]]]
    parse_program([]) == ["program", [], []]
    """
    fns, stmts, i = [], [], 0
    while i < len(tokens):
        if is_token(tokens, i, "kw", "fn"):
            fn, i = parse_function(tokens, i)
            fns.append(fn)
        else:
            stmt, i = parse_statement(tokens, i)
            stmts.append(stmt)
    return ["program", fns, stmts]


# --- Types ----------------------------------------------------------------------------------------------------


def function_table(program: list) -> dict:
    """A dictionary from each function's name to its number of parameters. Raise ValueError if two functions
    share a name, or one function has two parameters of the same name.

    function_table(["program", [["fn", "f", ["a", "b"], []]], []]) == {"f": 2}
    function_table(["program", [], []]) == {}
    """
    table = {}
    for fn in program[1]:
        if fn[1] in table:
            raise ValueError("function defined twice: " + fn[1])
        if len(set(fn[2])) != len(fn[2]):
            raise ValueError("parameter named twice in " + fn[1])
        table[fn[1]] = len(fn[2])
    return table


def lookup(scopes: list, name: str):
    """The value of name in the innermost scope that has it. scopes is a list of dictionaries, innermost last.
    Raise ValueError if no scope has it.

    lookup([{"x": 1}, {"x": 2}], "x") == 2
    lookup([{"x": 1}, {"y": 2}], "x") == 1
    """
    for scope in reversed(scopes):
        if name in scope:
            return scope[name]
    raise ValueError("unknown variable " + name)


def unary_type(op: str, t: str) -> str:
    """The type of op applied to a value of type t: - needs "int" and gives "int"; ! needs "bool" and gives
    "bool". Raise ValueError otherwise.

    unary_type("-", "int") == "int"
    unary_type("!", "bool") == "bool"
    """
    want = "int" if op == "-" else "bool"
    if op not in ["-", "!"] or t != want:
        raise ValueError("bad operand for " + op)
    return want


def binary_type(op: str, a: str, b: str) -> str:
    """The type of a binary operation whose operands have types a and b (see the typing rules in the
    definitions). Raise ValueError if the operands do not fit the operator.

    binary_type("+", "int", "int") == "int"
    binary_type("<", "int", "int") == "bool"
    binary_type("==", "bool", "bool") == "bool"
    """
    if op in ["+", "-", "*", "/", "%", "<", "<=", ">", ">="]:
        if a != "int" or b != "int":
            raise ValueError("operands of " + op + " must be int")
        return "int" if op in ["+", "-", "*", "/", "%"] else "bool"
    if op in ["&&", "||"]:
        if a != "bool" or b != "bool":
            raise ValueError("operands of " + op + " must be bool")
        return "bool"
    if op in ["==", "!="] and a == b:
        return "bool"
    raise ValueError("bad operands for " + op)


def expr_type(e: list, scopes: list, table: dict) -> str:
    """The type of an expression tree, "int" or "bool". scopes is a list of dictionaries from variable names to
    types, innermost last; table maps each function's name to its number of parameters. Raise ValueError if the
    expression is not well typed (the typing rules are in the definitions).

    expr_type(["bin", "<", ["num", 1], ["var", "x"]], [{"x": "int"}], {}) == "bool"
    expr_type(["call", "f", [["num", 2]]], [], {"f": 1}) == "int"
    expr_type(["bin", "==", ["bool", True], ["var", "b"]], [{"b": "bool"}], {}) == "bool"
    """
    kind = e[0]
    if kind == "num":
        return "int"
    if kind == "bool":
        return "bool"
    if kind == "var":
        return lookup(scopes, e[1])
    if kind == "un":
        return unary_type(e[1], expr_type(e[2], scopes, table))
    if kind == "bin":
        return binary_type(e[1], expr_type(e[2], scopes, table), expr_type(e[3], scopes, table))
    if e[1] not in table or len(e[2]) != table[e[1]]:
        raise ValueError("bad call of " + e[1])
    if any(expr_type(arg, scopes, table) != "int" for arg in e[2]):
        raise ValueError("arguments must be int")
    return "int"


def check_simple(s: list, scopes: list, table: dict, in_function: bool) -> bool:
    """Check one let, set, print, expr or return statement (the rules are in the definitions) and return True;
    raise ValueError otherwise. scopes, table and in_function are as in check_statements; a let puts its variable
    in scopes[-1].

    check_simple(["let", "x", ["num", 1]], [{}], {}, False) == True
    check_simple(["print", ["var", "b"]], [{"b": "bool"}], {}, False) == True
    """
    kind = s[0]
    if kind == "let":
        t = expr_type(s[2], scopes, table)
        if s[1] in scopes[-1]:
            raise ValueError("variable declared twice in one scope: " + s[1])
        scopes[-1][s[1]] = t
    elif kind == "set":
        if lookup(scopes, s[1]) != expr_type(s[2], scopes, table):
            raise ValueError("assignment changes the type of " + s[1])
    elif kind == "return":
        if not in_function or expr_type(s[1], scopes, table) != "int":
            raise ValueError("return outside a function, or not of an int")
    else:
        expr_type(s[1], scopes, table)
    return True


def check_statements(stmts: list, scopes: list, table: dict, in_function: bool) -> bool:
    """Check that a list of statements is well typed (the rules are in the definitions) and return True; raise
    ValueError otherwise. scopes is a list of dictionaries from variable names to types, innermost last, and the
    statements' own let declarations go into the innermost one (scopes[-1] is changed). in_function says whether
    the statements are inside a function body (return is allowed only there).

    check_statements([["let", "x", ["num", 1]], ["print", ["var", "x"]]], [{}], {}, False) == True
    check_statements([["return", ["num", 1]]], [{}], {}, True) == True
    """
    for s in stmts:
        if s[0] == "block":
            check_statements(s[1], scopes + [{}], table, in_function)
        elif s[0] in ["if", "while"]:
            if expr_type(s[1], scopes, table) != "bool":
                raise ValueError("condition must be bool")
            for part in s[2:]:
                check_statements(part, scopes + [{}], table, in_function)
        else:
            check_simple(s, scopes, table, in_function)
    return True


def check_program(program: list) -> bool:
    """Check that a program is well typed and return True; raise ValueError otherwise. Every function is checked
    with its parameters (all int) as its only variables; the top-level statements are checked with no variables
    at first. Any function may call any function, itself and those defined later included.

    check_program(["program", [], [["print", ["bin", "+", ["num", 1], ["num", 2]]]]]) == True
    check_program(["program", [["fn", "f", ["n"], [["return", ["var", "n"]]]]], [["print", ["call", "f", [["num", 3]]]]]]) == True
    """
    table = function_table(program)
    for fn in program[1]:
        params = {}
        for p in fn[2]:
            params[p] = "int"
        check_statements(fn[3], [params], table, True)
    check_statements(program[2], [{}], table, False)
    return True


# --- Running --------------------------------------------------------------------------------------------------


def is_int(v) -> bool:
    """True if v is an int and not a bool (in Python, True and False are also ints).

    is_int(3) == True
    is_int(True) == False
    """
    return isinstance(v, int) and not isinstance(v, bool)


def apply_unary(op: str, a):
    """Apply - to an int, or ! to a bool. Raise ValueError for any other operator or a value of the wrong type
    (a bool is not an int here).

    apply_unary("-", 4) == -4
    apply_unary("!", False) == True
    """
    if op == "-" and is_int(a):
        return -a
    if op == "!" and isinstance(a, bool):
        return not a
    raise ValueError("bad operand for " + op)


def int_op(op: str, a: int, b: int):
    """Apply one of + - * / % < <= > >= to two ints: / is floor division and % its remainder (as Python's // and
    %). Raise ValueError for division or remainder by zero, and for any other operator.

    int_op("/", -7, 2) == -4
    int_op("<=", 2, 2) == True
    """
    if op == "/" or op == "%":
        if b == 0:
            raise ValueError("division by zero")
        return a // b if op == "/" else a % b
    if op == "+":
        return a + b
    if op == "-":
        return a - b
    if op == "*":
        return a * b
    if op in ["<", "<=", ">", ">="]:
        return a < b if op == "<" else a <= b if op == "<=" else a > b if op == ">" else a >= b
    raise ValueError("unknown operator")


def apply_binary(op: str, a, b):
    """Apply a binary operator to two values. + - * / % and < <= > >= take two ints (as in int_op); == and !=
    compare two ints or two bools; && and || take two bools. Raise ValueError for division or remainder by zero,
    for values of the wrong types (a bool is not an int here), and for an unknown operator.

    apply_binary("/", -7, 2) == -4
    apply_binary("==", True, True) == True
    apply_binary("||", False, True) == True
    """
    if op in ["&&", "||"]:
        if not (isinstance(a, bool) and isinstance(b, bool)):
            raise ValueError("operands of " + op + " must be bool")
        return (a and b) if op == "&&" else (a or b)
    if op in ["==", "!="]:
        if is_int(a) != is_int(b):
            raise ValueError("operands of " + op + " must have the same type")
        return (a == b) == (op == "==")
    if not (is_int(a) and is_int(b)):
        raise ValueError("operands of " + op + " must be int")
    return int_op(op, a, b)


def assign(scopes: list, name: str, value) -> list:
    """Set name to value in the innermost scope that has it (that dictionary is changed) and return scopes. Raise
    ValueError if no scope has it.

    assign([{"x": 1}, {"x": 2}], "x", 5) == [{"x": 1}, {"x": 5}]
    assign([{"x": 1}, {}], "x", 5) == [{"x": 5}, {}]
    """
    for scope in reversed(scopes):
        if name in scope:
            scope[name] = value
            return scopes
    raise ValueError("unknown variable " + name)


def eval_expr(e: list, scopes: list, call):
    """The value of an expression tree: an int or a bool. scopes is a list of dictionaries from variable names to
    values, innermost last. A call is made by evaluating its arguments left to right and then calling
    call(name, argument values), which returns the result; call may be None when the expression has no calls.
    && and || evaluate their right side only when the left does not decide the result. Raise ValueError for an
    unknown variable and for the errors of the operators (division by zero, wrong types).

    eval_expr(["bin", "+", ["num", 1], ["var", "x"]], [{"x": 4}], None) == 5
    eval_expr(["bin", "&&", ["bool", False], ["bin", "/", ["num", 1], ["num", 0]]], [], None) == False
    """
    kind = e[0]
    if kind == "num" or kind == "bool":
        return e[1]
    if kind == "var":
        return lookup(scopes, e[1])
    if kind == "un":
        return apply_unary(e[1], eval_expr(e[2], scopes, call))
    if kind == "call":
        args = [eval_expr(a, scopes, call) for a in e[2]]
        return call(e[1], args)
    op = e[1]
    left = eval_expr(e[2], scopes, call)
    if op == "&&" and left is False:
        return False
    if op == "||" and left is True:
        return True
    return apply_binary(op, left, eval_expr(e[3], scopes, call))


def count_step(state: dict) -> int:
    """Add 1 to state["steps"] and return the new count; raise ValueError if it is now more than 10000.

    count_step({"steps": 0}) == 1
    count_step({"steps": 41}) == 42
    """
    state["steps"] += 1
    if state["steps"] > 10000:
        raise ValueError("too many steps")
    return state["steps"]


def exec_simple(s: list, scopes: list, call, state: dict):
    """Run one let, set, print, expr or return statement, as in exec_statements (it does not count a step).
    Return ["return", value] for a return statement, else None.

    exec_simple(["print", ["num", 3]], [{}], None, {"out": [], "steps": 0}) == None
    exec_simple(["return", ["var", "x"]], [{"x": 2}], None, {"out": [], "steps": 0}) == ["return", 2]
    """
    kind = s[0]
    if kind == "let":
        scopes[-1][s[1]] = eval_expr(s[2], scopes, call)
    elif kind == "set":
        assign(scopes, s[1], eval_expr(s[2], scopes, call))
    elif kind == "print":
        state["out"].append(eval_expr(s[1], scopes, call))
    elif kind == "return":
        return ["return", eval_expr(s[1], scopes, call)]
    else:
        eval_expr(s[1], scopes, call)
    return None


def exec_statements(stmts: list, scopes: list, call, state: dict):
    """Run a list of statements in order. scopes is a list of dictionaries from variable names to values, innermost
    last; let puts its variable in the innermost one, and each block, branch or loop body runs with a new empty
    scope added. call is as for eval_expr. print appends its value to the list state["out"]. Each statement adds 1
    to state["steps"] when it starts (statements in a loop body count again on every pass), and a while also adds
    1 after each pass through its body; raise ValueError as soon as state["steps"] exceeds 10000. Return
    ["return", value] as soon as a return statement runs (also from inside a branch or loop), else None.
    Raise ValueError for the errors of expressions.

    exec_statements([["print", ["num", 7]]], [{}], None, {"out": [], "steps": 0}) == None
    exec_statements([["let", "x", ["num", 2]], ["return", ["var", "x"]]], [{}], None, {"out": [], "steps": 0}) == ["return", 2]
    """
    for s in stmts:
        count_step(state)
        r = None
        if s[0] == "block":
            r = exec_statements(s[1], scopes + [{}], call, state)
        elif s[0] == "if":
            r = exec_statements(s[2] if eval_expr(s[1], scopes, call) is True else s[3], scopes + [{}], call, state)
        elif s[0] == "while":
            while r is None and eval_expr(s[1], scopes, call) is True:
                r = exec_statements(s[2], scopes + [{}], call, state)
                if r is None:
                    count_step(state)
        else:
            r = exec_simple(s, scopes, call, state)
        if r is not None:
            return r
    return None


def call_function(fn: list, args: list, call, state: dict) -> int:
    """Run a function, fn = ["fn", name, parameter names, body], on argument values args. The body runs with one
    scope holding the parameters set to the arguments; call and state are passed on to exec_statements.
    state["depth"] counts calls in progress: add 1 before the body runs (raise ValueError if it is then more than
    100) and take 1 away after. Return the value of the first return that runs, or 0 if none does.

    call_function(["fn", "f", ["n"], [["return", ["bin", "*", ["var", "n"], ["num", 2]]]]], [5], None, {"out": [], "steps": 0, "depth": 0}) == 10
    call_function(["fn", "g", [], []], [], None, {"out": [], "steps": 0, "depth": 0}) == 0
    """
    state["depth"] += 1
    if state["depth"] > 100:
        raise ValueError("calls nested too deep")
    scope = {}
    for p, v in zip(fn[2], args):
        scope[p] = v
    r = exec_statements(fn[3], [scope], call, state)
    state["depth"] -= 1
    return 0 if r is None else r[1]


def run_program(source: str) -> list:
    """Run a program given as text and return the list of values it printed, in order. The program is tokenized,
    parsed and type-checked first; then its top-level statements run in order, with no variables at first. A call
    runs the function's body with its parameters set to the argument values (and no other variables); the call's
    value is the value of the first return that runs, or 0 if none does. Calls may nest at most 100 deep (a call
    101 deep raises ValueError). A run may take at most 10000 steps: each statement counts 1 step when it starts
    (statements in a loop body count again on every pass, and so do those of a function body on every call), and
    a while counts 1 more step after each pass through its body; raise ValueError as soon as the count exceeds
    10000. Raise ValueError if the program does not tokenize, parse or type-check, or fails while running; a
    program that fails while running prints nothing (the error is raised instead).

    run_program("print(1 + 2 * 3);") == [7]
    run_program("fn sq(n) { return n * n; } let i = 1; while (i < 4) { print(sq(i)); i = i + 1; }") == [1, 4, 9]
    """
    program = parse_program(tokenize(source))
    check_program(program)
    fns = {}
    for fn in program[1]:
        fns[fn[1]] = fn
    state = {"out": [], "steps": 0, "depth": 0}

    def call(name, args):
        return call_function(fns[name], args, call, state)

    exec_statements(program[2], [{}], call, state)
    return state["out"]


# --- Optimising -----------------------------------------------------------------------------------------------


def constant(v) -> list:
    """The constant tree for a value: ["bool", v] for a bool, ["num", v] for an int.

    constant(True) == ["bool", True]
    constant(-2) == ["num", -2]
    """
    return ["bool", v] if isinstance(v, bool) else ["num", v]


def fold_expr(e: list) -> list:
    """Simplify an expression tree by working out every unary or binary operation whose operands, once
    simplified, are all constants (["num", n] or ["bool", b]); the result is the constant ["num", value] or
    ["bool", value]. An operation whose value cannot be worked out (division by zero, wrong types) keeps its
    shape, with its operands simplified. Call arguments are simplified; calls themselves are kept.

    fold_expr(["bin", "+", ["bin", "*", ["num", 2], ["num", 3]], ["var", "x"]]) == ["bin", "+", ["num", 6], ["var", "x"]]
    fold_expr(["un", "!", ["bin", "<", ["num", 1], ["num", 2]]]) == ["bool", False]
    fold_expr(["bin", "/", ["num", 1], ["num", 0]]) == ["bin", "/", ["num", 1], ["num", 0]]
    """
    kind = e[0]
    if kind in ["num", "bool", "var"]:
        return e
    if kind == "call":
        return ["call", e[1], [fold_expr(a) for a in e[2]]]
    parts = [fold_expr(x) for x in e[2:]]
    if all(p[0] in ["num", "bool"] for p in parts):
        try:
            if kind == "un":
                return constant(apply_unary(e[1], parts[0][1]))
            return constant(apply_binary(e[1], parts[0][1], parts[1][1]))
        except ValueError:
            pass
    return [kind, e[1]] + parts


def optimize_simple(s: list) -> list:
    """A let, set, print, expr or return statement with its expression simplified as by fold_expr.

    optimize_simple(["print", ["bin", "+", ["num", 1], ["num", 1]]]) == ["print", ["num", 2]]
    optimize_simple(["let", "x", ["un", "-", ["num", 3]]]) == ["let", "x", ["num", -3]]
    """
    if s[0] in ["let", "set"]:
        return [s[0], s[1], fold_expr(s[2])]
    return [s[0], fold_expr(s[1])]


def optimize_statements(stmts: list) -> list:
    """Simplify a list of statements, in order:
    every expression in them is simplified as by fold_expr; the statements of every block, branch and loop body
    are simplified in the same way; a while whose condition simplifies to ["bool", False] is dropped; an if whose
    condition simplifies to a constant bool becomes ["block", the simplified branch that would run]; and every
    statement after a return in the same list is dropped.

    optimize_statements([["print", ["bin", "+", ["num", 1], ["num", 1]]]]) == [["print", ["num", 2]]]
    optimize_statements([["return", ["num", 0]], ["print", ["num", 1]]]) == [["return", ["num", 0]]]
    optimize_statements([["while", ["bool", False], [["print", ["num", 1]]]]]) == []
    """
    out = []
    for s in stmts:
        kind = s[0]
        if kind == "block":
            out.append(["block", optimize_statements(s[1])])
        elif kind == "while":
            cond = fold_expr(s[1])
            if cond != ["bool", False]:
                out.append(["while", cond, optimize_statements(s[2])])
        elif kind == "if":
            cond = fold_expr(s[1])
            if cond[0] == "bool":
                out.append(["block", optimize_statements(s[2] if cond[1] else s[3])])
            else:
                out.append(["if", cond, optimize_statements(s[2]), optimize_statements(s[3])])
        else:
            out.append(optimize_simple(s))
            if kind == "return":
                break
    return out


def optimize_program(program: list) -> list:
    """Simplify a program tree: the body of every function and the top-level statements. Functions keep their
    names, parameters and order. In each list of statements, in order:
    every expression is simplified: a unary or binary operation whose operands, once simplified, are all
    constants (["num", n] or ["bool", b]) becomes the constant of its value, ["num", value] (also when the value
    is negative) or ["bool", value]; an operation whose value cannot be worked out (division by zero, wrong
    types) keeps its shape, with its operands simplified, and so does one with an operand that is not a constant
    (nothing else is simplified: false && x stays as it is); the arguments of a call are simplified and the call
    itself is kept;
    the statements of every block, branch and loop body are simplified in the same way;
    a while whose condition simplifies to ["bool", False] is dropped;
    an if whose condition simplifies to a constant bool becomes ["block", statements], with the simplified
    statements of the branch that would run (which may be none);
    and every statement after a return in the same list is dropped.

    optimize_program(["program", [], [["print", ["un", "-", ["num", 3]]]]]) == ["program", [], [["print", ["num", -3]]]]
    optimize_program(["program", [["fn", "f", [], [["return", ["num", 1]], ["return", ["num", 2]]]]], []]) == ["program", [["fn", "f", [], [["return", ["num", 1]]]]], []]
    """
    return ["program", [["fn", f[1], f[2], optimize_statements(f[3])] for f in program[1]], optimize_statements(program[2])]
