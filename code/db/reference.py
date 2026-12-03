# The db set's reference solution: a small SQL database in seven layers (tokens, expression parser, statement
# parser, expression evaluation, tables, queries, scripts) and three side branches (printing expressions, folding
# constants, formatting a result). One top-level function per task. The problem set is read from this file: a
# function's statement is its `def` line and docstring, its reference work is its body, and the functions it calls
# are what it uses (code/README.md). A function may call itself but no two may call each other, because labs add
# one function at a time. Labs never see the bodies.


# --- Tokens ---------------------------------------------------------------------------------------------------


def skip_space(s: str, i: int) -> int:
    """Return the first index j >= i where s[j] is neither blank (space, tab, newline, carriage return) nor inside a
    comment; len(s) if there is none. A comment starts with -- and runs to the end of its line.

    skip_space("a  b", 1) == 3
    skip_space("x -- note\\ny", 1) == 10
    skip_space("a - b", 1) == 2
    """
    while i < len(s):
        if s[i] in " \t\n\r":
            i += 1
        elif s[i:i + 2] == "--":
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


def read_string(s: str, i: int) -> list:
    """Read the text literal that starts at s[i]: a single quote, any characters, a closing single quote. Inside,
    two single quotes in a row stand for one quote character. Return [text, j] with j the index just after the
    closing quote. Raise ValueError if s[i] is not a single quote or the literal is not closed.

    read_string("'ab' x", 0) == ["ab", 4]
    read_string("'it''s'", 0) == ["it's", 7]
    read_string("''", 0) == ["", 2]
    """
    if s[i:i + 1] != "'":
        raise ValueError("no text")
    text = ""
    j = i + 1
    while j < len(s):
        if s[j] != "'":
            text += s[j]
            j += 1
        elif s[j + 1:j + 2] == "'":
            text += "'"
            j += 2
        else:
            return [text, j + 1]
    raise ValueError("text not closed")


def read_symbol(s: str, i: int) -> list:
    """Read the symbol that starts at s[i], the longest one that fits: first the two-character symbols <> <= >=,
    then the one-character symbols = < > + - * / % ( ) , . ; Return [symbol, j] with j the index just after it.
    Raise ValueError if no symbol starts at s[i].

    read_symbol("<=1", 0) == ["<=", 2]
    read_symbol("a<b", 1) == ["<", 2]
    read_symbol("(x)", 0) == ["(", 1]
    """
    if s[i:i + 2] in ["<>", "<=", ">="]:
        return [s[i:i + 2], i + 2]
    if i < len(s) and s[i] in "=<>+-*/%(),.;":
        return [s[i], i + 1]
    raise ValueError("no symbol")


def word_token(word: str) -> list:
    """The token for a word: ["kw", WORD] with the word in upper case if it is a keyword in any mix of cases,
    otherwise ["name", word] unchanged. The keywords are listed in the definitions.

    word_token("select") == ["kw", "SELECT"]
    word_token("Total") == ["name", "Total"]
    word_token("Count") == ["kw", "COUNT"]
    """
    keywords = ("SELECT DISTINCT FROM WHERE GROUP BY HAVING ORDER ASC DESC LIMIT OFFSET JOIN LEFT ON AS AND OR NOT "
                "IS NULL TRUE FALSE CREATE TABLE INT TEXT INSERT INTO VALUES UPDATE SET DELETE BEGIN COMMIT ROLLBACK "
                "COUNT SUM MIN MAX").split()
    if word.upper() in keywords:
        return ["kw", word.upper()]
    return ["name", word]


def next_token(s: str, i: int) -> list:
    """Read the token that starts at s[i] (s[i] is not blank and not the start of a comment). Return [token, j]
    with j the index just after it. A digit starts a number, a letter or underscore a word (a keyword or a name), a
    single quote a text literal, anything else must be a symbol. Raise ValueError if no token starts at s[i].

    next_token("12 + x", 0) == [["num", 12], 2]
    next_token("from t", 0) == [["kw", "FROM"], 4]
    next_token("'a' = b", 0) == [["str", "a"], 3]
    next_token("<> 1", 0) == [["sym", "<>"], 2]
    """
    c = s[i:i + 1]
    if c != "" and c in "0123456789":
        value, j = read_number(s, i)
        return [["num", value], j]
    if c == "'":
        text, j = read_string(s, i)
        return [["str", text], j]
    if c == "_" or c.isascii() and c.isalpha():
        word, j = read_word(s, i)
        return [word_token(word), j]
    symbol, j = read_symbol(s, i)
    return [["sym", symbol], j]


def tokenize(sql: str) -> list:
    """Split SQL text into its tokens (see the definitions): a list of [kind, value] lists, in order. Blanks and
    comments separate tokens and are dropped. Raise ValueError on a character that starts no token, or a text
    literal that is not closed.

    tokenize("select a1, 'x' from t") == [["kw", "SELECT"], ["name", "a1"], ["sym", ","], ["str", "x"], ["kw", "FROM"], ["name", "t"]]
    tokenize("n<=10 -- small") == [["name", "n"], ["sym", "<="], ["num", 10]]
    tokenize("") == []
    """
    tokens = []
    i = skip_space(sql, 0)
    while i < len(sql):
        token, i = next_token(sql, i)
        tokens.append(token)
        i = skip_space(sql, i)
    return tokens


# --- Expressions ----------------------------------------------------------------------------------------------


def is_token(tokens: list, i: int, kind: str, value) -> bool:
    """Whether tokens[i] exists and is exactly [kind, value].

    is_token([["sym", "("], ["num", 1]], 0, "sym", "(") == True
    is_token([["sym", "("], ["num", 1]], 1, "sym", "(") == False
    is_token([["sym", "("]], 5, "sym", "(") == False
    """
    return 0 <= i < len(tokens) and tokens[i] == [kind, value]


def expect(tokens: list, i: int, kind: str, value) -> int:
    """Return i + 1 if tokens[i] exists and is exactly [kind, value]; otherwise raise ValueError.

    expect([["sym", "("], ["num", 1]], 0, "sym", "(") == 1
    expect([["kw", "FROM"]], 0, "kw", "FROM") == 1
    """
    if not is_token(tokens, i, kind, value):
        raise ValueError("expected " + str(value))
    return i + 1


def expect_name(tokens: list, i: int) -> list:
    """Return [name, i + 1] if tokens[i] exists and is a name token ["name", name]; otherwise raise ValueError.

    expect_name([["name", "t"], ["sym", "("]], 0) == ["t", 1]
    expect_name([["kw", "AS"], ["name", "total"]], 1) == ["total", 2]
    """
    if i >= len(tokens) or tokens[i][0] != "name":
        raise ValueError("expected a name")
    return [tokens[i][1], i + 1]


def binary_precedence(tokens: list, i: int) -> int:
    """The precedence of the binary operator at tokens[i], or 0 if tokens[i] is missing or is not a binary operator:
    1 for the keyword OR, 2 for the keyword AND, 4 for the symbols = <> < <= > >=, 5 for + -, 6 for * / %.
    (Level 3 is NOT, which is not binary.)

    binary_precedence([["kw", "OR"]], 0) == 1
    binary_precedence([["num", 1], ["sym", "<="]], 1) == 4
    binary_precedence([["sym", "*"]], 0) == 6
    binary_precedence([["sym", "("]], 0) == 0
    """
    if i >= len(tokens):
        return 0
    kind, value = tokens[i]
    if kind == "kw":
        return {"OR": 1, "AND": 2}.get(value, 0)
    if kind != "sym":
        return 0
    if value in ["=", "<>", "<", "<=", ">", ">="]:
        return 4
    return {"+": 5, "-": 5, "*": 6, "/": 6, "%": 6}.get(value, 0)


def parse_literal(tokens: list, i: int) -> list:
    """If tokens[i] is a number, a text literal, or one of the keywords NULL, TRUE, FALSE, return [tree, i + 1] with
    its tree (["num", n], ["str", text], ["null"], ["bool", True] or ["bool", False]). Otherwise return [None, i].

    parse_literal([["num", 4]], 0) == [["num", 4], 1]
    parse_literal([["kw", "NULL"]], 0) == [["null"], 1]
    parse_literal([["kw", "FALSE"]], 0) == [["bool", False], 1]
    parse_literal([["name", "x"]], 0) == [None, 0]
    """
    if i >= len(tokens):
        return [None, i]
    kind, value = tokens[i]
    if kind in ["num", "str"]:
        return [[kind, value], i + 1]
    if kind == "kw" and value == "NULL":
        return [["null"], i + 1]
    if kind == "kw" and value in ["TRUE", "FALSE"]:
        return [["bool", value == "TRUE"], i + 1]
    return [None, i]


def parse_column_ref(tokens: list, i: int) -> list:
    """Parse a column reference that starts at tokens[i]: a name, or a name, a dot and a name (table.column).
    Return [["col", table, column], j] with j the index just after it; table is "" when no table is given. Raise
    ValueError if tokens[i] is not a name, or a dot is not followed by a name.

    parse_column_ref([["name", "age"], ["sym", "+"]], 0) == [["col", "", "age"], 1]
    parse_column_ref([["name", "p"], ["sym", "."], ["name", "age"]], 0) == [["col", "p", "age"], 3]
    """
    name, j = expect_name(tokens, i)
    if not is_token(tokens, j, "sym", "."):
        return [["col", "", name], j]
    column, j = expect_name(tokens, j + 1)
    return [["col", name, column], j]


def parse_call(tokens: list, i: int, parse_sub) -> list:
    """Parse an aggregate call that starts at tokens[i]: one of the keywords COUNT, SUM, MIN, MAX, then "(", then
    either * (only after COUNT) or one expression, then ")". The expression is parsed by calling
    parse_sub(tokens, j, 1), which returns [tree, the index just after it] (parse_expr is such a function). Return
    [["call", NAME, argument], j] with j the index just after ")"; the argument of COUNT(*) is ["star"]. Raise
    ValueError if the call is not of this form.

    parse_call([["kw", "COUNT"], ["sym", "("], ["sym", "*"], ["sym", ")"]], 0, None) == [["call", "COUNT", ["star"]], 4]
    parse_call([["kw", "SUM"], ["sym", "("], ["num", 2], ["sym", ")"]], 0, lambda t, j, p: [["num", t[j][1]], j + 1]) == [["call", "SUM", ["num", 2]], 4]
    """
    if i >= len(tokens) or tokens[i][0] != "kw" or tokens[i][1] not in ["COUNT", "SUM", "MIN", "MAX"]:
        raise ValueError("expected an aggregate")
    name = tokens[i][1]
    j = expect(tokens, i + 1, "sym", "(")
    if name == "COUNT" and is_token(tokens, j, "sym", "*"):
        return [["call", name, ["star"]], expect(tokens, j + 1, "sym", ")")]
    arg, j = parse_sub(tokens, j, 1)
    return [["call", name, arg], expect(tokens, j, "sym", ")")]


def parse_primary(tokens: list, i: int, parse_sub) -> list:
    """Parse the primary that starts at tokens[i]: a literal (number, text, NULL, TRUE, FALSE), a column reference,
    an aggregate call, or an expression in brackets. Return [tree, j] with j the index just after it; brackets
    leave no mark in the tree. Whole expressions inside it are parsed by calling parse_sub(tokens, j, 1), which
    returns [tree, the index just after it] (parse_expr is such a function). Raise ValueError if no primary starts
    at tokens[i] or a bracket is not closed.

    parse_primary([["num", 4], ["sym", "+"]], 0, None) == [["num", 4], 1]
    parse_primary([["name", "t"], ["sym", "."], ["name", "x"]], 0, None) == [["col", "t", "x"], 3]
    parse_primary([["sym", "("], ["num", 7], ["sym", ")"]], 0, lambda t, j, p: [["num", t[j][1]], j + 1]) == [["num", 7], 3]
    """
    tree, j = parse_literal(tokens, i)
    if tree is not None:
        return [tree, j]
    if is_token(tokens, i, "sym", "("):
        tree, j = parse_sub(tokens, i + 1, 1)
        return [tree, expect(tokens, j, "sym", ")")]
    if i < len(tokens) and tokens[i][0] == "kw":
        return parse_call(tokens, i, parse_sub)
    return parse_column_ref(tokens, i)


def parse_unary(tokens: list, i: int, parse_sub) -> list:
    """Parse the unary that starts at tokens[i]: a primary, or the symbol - followed by a unary, which gives
    ["un", "-", tree]. Return [tree, j] with j the index just after it. parse_sub is passed on to parse_primary.
    Raise ValueError if no unary starts at tokens[i].

    parse_unary([["num", 4], ["sym", "+"]], 0, None) == [["num", 4], 1]
    parse_unary([["sym", "-"], ["sym", "-"], ["name", "x"]], 0, None) == [["un", "-", ["un", "-", ["col", "", "x"]]], 3]
    """
    if is_token(tokens, i, "sym", "-"):
        tree, j = parse_unary(tokens, i + 1, parse_sub)
        return [["un", "-", tree], j]
    return parse_primary(tokens, i, parse_sub)


def parse_is_null(tokens: list, i: int, left: list) -> list:
    """If IS NULL or IS NOT NULL starts at tokens[i], return [["isnull", left, negated], j] with j the index just
    after it; negated is True for IS NOT NULL. If tokens[i] is not the keyword IS, return [left, i]. Raise
    ValueError if IS is followed by anything else.

    parse_is_null([["kw", "IS"], ["kw", "NULL"]], 0, ["col", "", "x"]) == [["isnull", ["col", "", "x"], False], 2]
    parse_is_null([["kw", "IS"], ["kw", "NOT"], ["kw", "NULL"]], 0, ["num", 1]) == [["isnull", ["num", 1], True], 3]
    parse_is_null([["sym", "+"]], 0, ["num", 1]) == [["num", 1], 0]
    """
    if not is_token(tokens, i, "kw", "IS"):
        return [left, i]
    negated = is_token(tokens, i + 1, "kw", "NOT")
    j = expect(tokens, i + 1 + negated, "kw", "NULL")
    return [["isnull", left, negated], j]


def parse_expr(tokens: list, i: int, level: int) -> list:
    """Parse the longest expression that starts at tokens[i] at the given grammar level (see the grammar in the
    definitions): 1 an `or`, 2 an `and`, 3 a `not`, 4 a `cmp`, 5 a `sum`, 6 a `term`. Return [tree, j]: its tree and
    the index just after it. Binary operators group to the left. Raise ValueError if no such expression starts at
    tokens[i], or a bracket or call is not closed.

    parse_expr([["num", 1], ["sym", "+"], ["num", 2]], 0, 1) == [["bin", "+", ["num", 1], ["num", 2]], 3]
    parse_expr([["num", 1], ["sym", "+"], ["num", 2]], 0, 6) == [["num", 1], 1]
    parse_expr([["kw", "NOT"], ["name", "x"], ["kw", "IS"], ["kw", "NULL"]], 0, 1) == [["un", "NOT", ["isnull", ["col", "", "x"], False]], 4]
    """
    if level <= 3 and is_token(tokens, i, "kw", "NOT"):
        left, j = parse_expr(tokens, i + 1, 3)
        left = ["un", "NOT", left]
    else:
        left, j = parse_unary(tokens, i, parse_expr)
    while True:
        if level <= 4 and is_token(tokens, j, "kw", "IS"):
            left, j = parse_is_null(tokens, j, left)
        elif binary_precedence(tokens, j) >= max(level, 1):
            op = tokens[j][1]
            right, j = parse_expr(tokens, j + 1, binary_precedence(tokens, j) + 1)
            left = ["bin", op, left, right]
        else:
            return [left, j]


def parse_expression(sql: str) -> list:
    """Parse SQL text that is exactly one expression (see the grammar in the definitions) and return its tree.
    Raise ValueError if the text is not one whole expression.

    parse_expression("a + 2 * b") == ["bin", "+", ["col", "", "a"], ["bin", "*", ["num", 2], ["col", "", "b"]]]
    parse_expression("not t.x = 'a' or y is null") == ["bin", "OR", ["un", "NOT", ["bin", "=", ["col", "t", "x"], ["str", "a"]]], ["isnull", ["col", "", "y"], False]]
    parse_expression("count(*) > 1") == ["bin", ">", ["call", "COUNT", ["star"]], ["num", 1]]
    """
    tokens = tokenize(sql)
    tree, j = parse_expr(tokens, 0, 1)
    if j != len(tokens):
        raise ValueError("unexpected token")
    return tree


# --- Statements -----------------------------------------------------------------------------------------------


def parse_name_list(tokens: list, i: int) -> list:
    """Parse a bracketed list of names that starts at tokens[i]: "(", one or more names separated by commas, ")".
    Return [names, j] with j the index just after ")". Raise ValueError if the list is not of this form.

    parse_name_list([["sym", "("], ["name", "a"], ["sym", ","], ["name", "b"], ["sym", ")"]], 0) == [["a", "b"], 5]
    parse_name_list([["sym", "("], ["name", "id"], ["sym", ")"], ["kw", "VALUES"]], 0) == [["id"], 3]
    """
    j = expect(tokens, i, "sym", "(")
    names = []
    while True:
        name, j = expect_name(tokens, j)
        names.append(name)
        if not is_token(tokens, j, "sym", ","):
            return [names, expect(tokens, j, "sym", ")")]
        j += 1


def parse_expr_list(tokens: list, i: int) -> list:
    """Parse one or more expressions separated by commas, starting at tokens[i]. Return [trees, j] with j the index
    just after the last expression. Raise ValueError if no expression starts at tokens[i] or after a comma.

    parse_expr_list([["num", 1], ["sym", ","], ["name", "x"], ["sym", ")"]], 0) == [[["num", 1], ["col", "", "x"]], 3]
    parse_expr_list([["str", "a"]], 0) == [[["str", "a"]], 1]
    """
    trees = []
    j = i
    while True:
        tree, j = parse_expr(tokens, j, 1)
        trees.append(tree)
        if not is_token(tokens, j, "sym", ","):
            return [trees, j]
        j += 1


def parse_column_defs(tokens: list, i: int) -> list:
    """Parse the column definitions of CREATE TABLE, starting at tokens[i]: "(", one or more definitions separated
    by commas, ")". A definition is a name and then the keyword INT or TEXT. Return [columns, j]: columns is a list
    of [name, type] and j the index just after ")". Raise ValueError if the list is not of this form.

    parse_column_defs([["sym", "("], ["name", "id"], ["kw", "INT"], ["sym", ")"]], 0) == [[["id", "INT"]], 4]
    parse_column_defs([["sym", "("], ["name", "a"], ["kw", "TEXT"], ["sym", ","], ["name", "b"], ["kw", "INT"], ["sym", ")"]], 0) == [[["a", "TEXT"], ["b", "INT"]], 7]
    """
    j = expect(tokens, i, "sym", "(")
    columns = []
    while True:
        name, j = expect_name(tokens, j)
        if not (is_token(tokens, j, "kw", "INT") or is_token(tokens, j, "kw", "TEXT")):
            raise ValueError("expected INT or TEXT")
        columns.append([name, tokens[j][1]])
        if not is_token(tokens, j + 1, "sym", ","):
            return [columns, expect(tokens, j + 1, "sym", ")")]
        j += 2


def parse_create(tokens: list, i: int) -> list:
    """Parse a CREATE TABLE statement whose keyword CREATE is at tokens[i]: CREATE TABLE name (definitions).
    Return [["create", name, columns], j] with columns as in parse_column_defs and j the index just after the
    statement. Raise ValueError if the statement is not of this form.

    parse_create([["kw", "CREATE"], ["kw", "TABLE"], ["name", "t"], ["sym", "("], ["name", "id"], ["kw", "INT"], ["sym", ")"]], 0) == [["create", "t", [["id", "INT"]]], 7]
    parse_create([["kw", "CREATE"], ["kw", "TABLE"], ["name", "u"], ["sym", "("], ["name", "n"], ["kw", "TEXT"], ["sym", ")"], ["sym", ";"]], 0) == [["create", "u", [["n", "TEXT"]]], 7]
    """
    j = expect(tokens, expect(tokens, i, "kw", "CREATE"), "kw", "TABLE")
    name, j = expect_name(tokens, j)
    columns, j = parse_column_defs(tokens, j)
    return [["create", name, columns], j]


def parse_value_rows(tokens: list, i: int) -> list:
    """Parse the rows of INSERT, starting at tokens[i]: one or more rows separated by commas; a row is "(", one or
    more expressions separated by commas, ")". Return [rows, j]: rows is a list of lists of expression trees and j
    the index just after the last ")". Raise ValueError if the rows are not of this form.

    parse_value_rows([["sym", "("], ["num", 1], ["sym", ","], ["str", "a"], ["sym", ")"]], 0) == [[[["num", 1], ["str", "a"]]], 5]
    parse_value_rows([["sym", "("], ["num", 1], ["sym", ")"], ["sym", ","], ["sym", "("], ["num", 2], ["sym", ")"]], 0) == [[[["num", 1]], [["num", 2]]], 7]
    """
    rows = []
    j = i
    while True:
        row, j = parse_expr_list(tokens, expect(tokens, j, "sym", "("))
        rows.append(row)
        j = expect(tokens, j, "sym", ")")
        if not is_token(tokens, j, "sym", ","):
            return [rows, j]
        j += 1


def parse_insert(tokens: list, i: int) -> list:
    """Parse an INSERT statement whose keyword INSERT is at tokens[i]: INSERT INTO name, an optional bracketed list
    of column names, VALUES, then the rows. Return [["insert", name, columns, rows], j]: columns is the list of
    names ([] when none is given), rows as in parse_value_rows, j the index just after the statement. Raise
    ValueError if the statement is not of this form.

    parse_insert([["kw", "INSERT"], ["kw", "INTO"], ["name", "t"], ["kw", "VALUES"], ["sym", "("], ["num", 1], ["sym", ")"]], 0) == [["insert", "t", [], [[["num", 1]]]], 7]
    parse_insert([["kw", "INSERT"], ["kw", "INTO"], ["name", "t"], ["sym", "("], ["name", "a"], ["sym", ")"], ["kw", "VALUES"], ["sym", "("], ["num", 1], ["sym", ")"]], 0) == [["insert", "t", ["a"], [[["num", 1]]]], 10]
    """
    j = expect(tokens, expect(tokens, i, "kw", "INSERT"), "kw", "INTO")
    name, j = expect_name(tokens, j)
    columns = []
    if is_token(tokens, j, "sym", "("):
        columns, j = parse_name_list(tokens, j)
    rows, j = parse_value_rows(tokens, expect(tokens, j, "kw", "VALUES"))
    return [["insert", name, columns, rows], j]


def parse_select_item(tokens: list, i: int) -> list:
    """Parse one item of a SELECT list, starting at tokens[i]: * gives ["star", ""]; name.* gives ["star", name];
    otherwise an expression, optionally followed by AS and a name, gives ["item", tree, alias] with alias "" when
    there is no AS. Return [item, j] with j the index just after it. Raise ValueError if no item starts at
    tokens[i] or AS is not followed by a name.

    parse_select_item([["sym", "*"], ["kw", "FROM"]], 0) == [["star", ""], 1]
    parse_select_item([["name", "t"], ["sym", "."], ["sym", "*"]], 0) == [["star", "t"], 3]
    parse_select_item([["name", "a"], ["kw", "AS"], ["name", "b"]], 0) == [["item", ["col", "", "a"], "b"], 3]
    """
    if is_token(tokens, i, "sym", "*"):
        return [["star", ""], i + 1]
    if i < len(tokens) and tokens[i][0] == "name" and is_token(tokens, i + 1, "sym", ".") and is_token(tokens, i + 2, "sym", "*"):
        return [["star", tokens[i][1]], i + 3]
    tree, j = parse_expr(tokens, i, 1)
    alias = ""
    if is_token(tokens, j, "kw", "AS"):
        alias, j = expect_name(tokens, j + 1)
    return [["item", tree, alias], j]


def parse_select_items(tokens: list, i: int) -> list:
    """Parse the SELECT list that starts at tokens[i]: one or more items (see parse_select_item) separated by
    commas. Return [items, j] with j the index just after the last item. Raise ValueError if an item is missing.

    parse_select_items([["sym", "*"], ["kw", "FROM"]], 0) == [[["star", ""]], 1]
    parse_select_items([["name", "a"], ["sym", ","], ["num", 1], ["kw", "FROM"]], 0) == [[["item", ["col", "", "a"], ""], ["item", ["num", 1], ""]], 3]
    """
    items = []
    j = i
    while True:
        item, j = parse_select_item(tokens, j)
        items.append(item)
        if not is_token(tokens, j, "sym", ","):
            return [items, j]
        j += 1


def parse_table_ref(tokens: list, i: int) -> list:
    """Parse a table reference that starts at tokens[i]: a table name, then optionally an alias, which is a name
    with or without the keyword AS before it. Return [name, alias, j] with j the index just after it; the alias is
    the table name itself when none is given. Raise ValueError if tokens[i] is not a name, or AS is not followed by
    a name.

    parse_table_ref([["name", "people"], ["kw", "WHERE"]], 0) == ["people", "people", 1]
    parse_table_ref([["name", "people"], ["name", "p"]], 0) == ["people", "p", 2]
    parse_table_ref([["name", "people"], ["kw", "AS"], ["name", "p"]], 0) == ["people", "p", 3]
    """
    name, j = expect_name(tokens, i)
    alias = name
    if is_token(tokens, j, "kw", "AS"):
        alias, j = expect_name(tokens, j + 1)
    elif j < len(tokens) and tokens[j][0] == "name":
        alias, j = expect_name(tokens, j)
    return [name, alias, j]


def parse_join(tokens: list, i: int) -> list:
    """Parse one join that starts at tokens[i]: JOIN or LEFT JOIN, a table reference (see parse_table_ref), ON, and
    an expression. Return [[kind, name, alias, condition], j]: kind is "join" or "left", condition the expression's
    tree, j the index just after it. Raise ValueError if the join is not of this form.

    parse_join([["kw", "JOIN"], ["name", "b"], ["kw", "ON"], ["kw", "TRUE"]], 0) == [["join", "b", "b", ["bool", True]], 4]
    parse_join([["kw", "LEFT"], ["kw", "JOIN"], ["name", "b"], ["name", "x"], ["kw", "ON"], ["num", 1]], 0) == [["left", "b", "x", ["num", 1]], 6]
    """
    kind = "join"
    j = i
    if is_token(tokens, i, "kw", "LEFT"):
        kind = "left"
        j = i + 1
    name, alias, j = parse_table_ref(tokens, expect(tokens, j, "kw", "JOIN"))
    condition, j = parse_expr(tokens, expect(tokens, j, "kw", "ON"), 1)
    return [[kind, name, alias, condition], j]


def parse_from(tokens: list, i: int) -> list:
    """Parse a FROM clause whose keyword FROM is at tokens[i]: FROM, a table reference, then any number of joins
    (see parse_join). Return [sources, j]: sources starts with ["table", name, alias] and goes on with one
    [kind, name, alias, condition] per join; j is the index just after the clause. Raise ValueError if the clause
    is not of this form.

    parse_from([["kw", "FROM"], ["name", "t"]], 0) == [[["table", "t", "t"]], 2]
    parse_from([["kw", "FROM"], ["name", "a"], ["kw", "JOIN"], ["name", "b"], ["kw", "ON"], ["kw", "TRUE"], ["kw", "WHERE"]], 0) == [[["table", "a", "a"], ["join", "b", "b", ["bool", True]]], 6]
    """
    name, alias, j = parse_table_ref(tokens, expect(tokens, i, "kw", "FROM"))
    sources = [["table", name, alias]]
    while is_token(tokens, j, "kw", "JOIN") or is_token(tokens, j, "kw", "LEFT"):
        source, j = parse_join(tokens, j)
        sources.append(source)
    return [sources, j]


def parse_optional_expr(tokens: list, i: int, keyword: str) -> list:
    """If tokens[i] is the given keyword (for example WHERE or HAVING), parse the expression after it and return
    [tree, j] with j the index just after the expression. Otherwise return [None, i]. Raise ValueError if the
    keyword is not followed by an expression.

    parse_optional_expr([["kw", "WHERE"], ["name", "x"]], 0, "WHERE") == [["col", "", "x"], 2]
    parse_optional_expr([["kw", "ORDER"]], 0, "WHERE") == [None, 0]
    """
    if not is_token(tokens, i, "kw", keyword):
        return [None, i]
    return parse_expr(tokens, i + 1, 1)


def parse_group_by(tokens: list, i: int) -> list:
    """If GROUP BY starts at tokens[i], parse the expressions after it (one or more, separated by commas) and
    return [trees, j] with j the index just after them. If tokens[i] is not the keyword GROUP, return [[], i].
    Raise ValueError if GROUP is not followed by BY and an expression.

    parse_group_by([["kw", "GROUP"], ["kw", "BY"], ["name", "a"], ["sym", ","], ["name", "b"]], 0) == [[["col", "", "a"], ["col", "", "b"]], 5]
    parse_group_by([["kw", "ORDER"]], 0) == [[], 0]
    """
    if not is_token(tokens, i, "kw", "GROUP"):
        return [[], i]
    return parse_expr_list(tokens, expect(tokens, i + 1, "kw", "BY"))


def parse_order_by(tokens: list, i: int) -> list:
    """If ORDER BY starts at tokens[i], parse the sort keys after it: one or more, separated by commas, each an
    expression optionally followed by ASC or DESC. Return [keys, j]: keys is a list of [tree, descending] with
    descending True only after DESC, and j the index just after the keys. If tokens[i] is not the keyword ORDER,
    return [[], i]. Raise ValueError if ORDER is not followed by BY and a key.

    parse_order_by([["kw", "ORDER"], ["kw", "BY"], ["name", "a"], ["kw", "DESC"], ["sym", ","], ["name", "b"]], 0) == [[[["col", "", "a"], True], [["col", "", "b"], False]], 6]
    parse_order_by([["kw", "LIMIT"]], 0) == [[], 0]
    """
    if not is_token(tokens, i, "kw", "ORDER"):
        return [[], i]
    j = expect(tokens, i + 1, "kw", "BY")
    keys = []
    while True:
        tree, j = parse_expr(tokens, j, 1)
        descending = is_token(tokens, j, "kw", "DESC")
        if descending or is_token(tokens, j, "kw", "ASC"):
            j += 1
        keys.append([tree, descending])
        if not is_token(tokens, j, "sym", ","):
            return [keys, j]
        j += 1


def parse_limit(tokens: list, i: int) -> list:
    """If LIMIT starts at tokens[i], parse it: LIMIT and a number, optionally followed by OFFSET and a number.
    Return [limit, offset, j] with j the index just after the clause; offset is 0 when not given. If tokens[i] is
    not the keyword LIMIT, return [None, 0, i]. Raise ValueError if LIMIT or OFFSET is not followed by a number
    token.

    parse_limit([["kw", "LIMIT"], ["num", 5]], 0) == [5, 0, 2]
    parse_limit([["kw", "LIMIT"], ["num", 5], ["kw", "OFFSET"], ["num", 2]], 0) == [5, 2, 4]
    parse_limit([], 0) == [None, 0, 0]
    """
    if not is_token(tokens, i, "kw", "LIMIT"):
        return [None, 0, i]
    if i + 1 >= len(tokens) or tokens[i + 1][0] != "num":
        raise ValueError("expected a number")
    limit = tokens[i + 1][1]
    if not is_token(tokens, i + 2, "kw", "OFFSET"):
        return [limit, 0, i + 2]
    if i + 3 >= len(tokens) or tokens[i + 3][0] != "num":
        raise ValueError("expected a number")
    return [limit, tokens[i + 3][1], i + 4]


def parse_select_at(tokens: list, i: int) -> list:
    """Parse a SELECT statement whose keyword SELECT is at tokens[i]. Its parts, in this order: SELECT, an optional
    DISTINCT, the items, the FROM clause, then each optional: WHERE and an expression, GROUP BY, HAVING and an
    expression, ORDER BY, LIMIT. Return [tree, j] with the select tree of the definitions,
    ["select", distinct, items, sources, where, group, having, order, limit, offset], and j the index just after
    the statement. Raise ValueError if the statement is not of this form.

    parse_select_at([["kw", "SELECT"], ["sym", "*"], ["kw", "FROM"], ["name", "t"]], 0) == [["select", False, [["star", ""]], [["table", "t", "t"]], None, [], None, [], None, 0], 4]
    parse_select_at([["kw", "SELECT"], ["kw", "DISTINCT"], ["name", "a"], ["kw", "FROM"], ["name", "t"], ["kw", "LIMIT"], ["num", 3], ["sym", ";"]], 0) == [["select", True, [["item", ["col", "", "a"], ""]], [["table", "t", "t"]], None, [], None, [], 3, 0], 7]
    """
    j = expect(tokens, i, "kw", "SELECT")
    distinct = is_token(tokens, j, "kw", "DISTINCT")
    items, j = parse_select_items(tokens, j + distinct)
    sources, j = parse_from(tokens, j)
    where, j = parse_optional_expr(tokens, j, "WHERE")
    group, j = parse_group_by(tokens, j)
    having, j = parse_optional_expr(tokens, j, "HAVING")
    order, j = parse_order_by(tokens, j)
    limit, offset, j = parse_limit(tokens, j)
    return [["select", distinct, items, sources, where, group, having, order, limit, offset], j]


def parse_select(sql: str) -> list:
    """Parse SQL text that is exactly one SELECT statement (no semicolon) and return its select tree (see the
    definitions). Raise ValueError if the text is not one whole SELECT statement.

    parse_select("select * from t") == ["select", False, [["star", ""]], [["table", "t", "t"]], None, [], None, [], None, 0]
    parse_select("SELECT a, count(*) AS n FROM t WHERE a > 1 GROUP BY a ORDER BY a DESC LIMIT 2 OFFSET 1") == ["select", False, [["item", ["col", "", "a"], ""], ["item", ["call", "COUNT", ["star"]], "n"]], [["table", "t", "t"]], ["bin", ">", ["col", "", "a"], ["num", 1]], [["col", "", "a"]], None, [[["col", "", "a"], True]], 2, 1]
    """
    tokens = tokenize(sql)
    tree, j = parse_select_at(tokens, 0)
    if j != len(tokens):
        raise ValueError("unexpected token")
    return tree


def parse_assignments(tokens: list, i: int) -> list:
    """Parse the assignments of UPDATE, starting at tokens[i]: one or more, separated by commas, each a column
    name, the symbol = and an expression. Return [assignments, j]: a list of [column, tree] and the index just
    after the last one. Raise ValueError if the assignments are not of this form.

    parse_assignments([["name", "a"], ["sym", "="], ["num", 1]], 0) == [[["a", ["num", 1]]], 3]
    parse_assignments([["name", "a"], ["sym", "="], ["num", 1], ["sym", ","], ["name", "b"], ["sym", "="], ["name", "a"], ["kw", "WHERE"]], 0) == [[["a", ["num", 1]], ["b", ["col", "", "a"]]], 7]
    """
    assignments = []
    j = i
    while True:
        column, j = expect_name(tokens, j)
        tree, j = parse_expr(tokens, expect(tokens, j, "sym", "="), 1)
        assignments.append([column, tree])
        if not is_token(tokens, j, "sym", ","):
            return [assignments, j]
        j += 1


def parse_update(tokens: list, i: int) -> list:
    """Parse an UPDATE statement whose keyword UPDATE is at tokens[i]: UPDATE name SET assignments, then an
    optional WHERE and expression. Return [["update", name, assignments, where], j] with assignments as in
    parse_assignments, where the condition's tree or None, and j the index just after the statement. Raise
    ValueError if the statement is not of this form.

    parse_update([["kw", "UPDATE"], ["name", "t"], ["kw", "SET"], ["name", "a"], ["sym", "="], ["num", 1]], 0) == [["update", "t", [["a", ["num", 1]]], None], 6]
    parse_update([["kw", "UPDATE"], ["name", "t"], ["kw", "SET"], ["name", "a"], ["sym", "="], ["num", 1], ["kw", "WHERE"], ["kw", "TRUE"]], 0) == [["update", "t", [["a", ["num", 1]]], ["bool", True]], 8]
    """
    name, j = expect_name(tokens, expect(tokens, i, "kw", "UPDATE"))
    assignments, j = parse_assignments(tokens, expect(tokens, j, "kw", "SET"))
    where, j = parse_optional_expr(tokens, j, "WHERE")
    return [["update", name, assignments, where], j]


def parse_delete(tokens: list, i: int) -> list:
    """Parse a DELETE statement whose keyword DELETE is at tokens[i]: DELETE FROM name, then an optional WHERE and
    expression. Return [["delete", name, where], j] with where the condition's tree or None and j the index just
    after the statement. Raise ValueError if the statement is not of this form.

    parse_delete([["kw", "DELETE"], ["kw", "FROM"], ["name", "t"]], 0) == [["delete", "t", None], 3]
    parse_delete([["kw", "DELETE"], ["kw", "FROM"], ["name", "t"], ["kw", "WHERE"], ["name", "a"], ["kw", "IS"], ["kw", "NULL"]], 0) == [["delete", "t", ["isnull", ["col", "", "a"], False]], 7]
    """
    j = expect(tokens, expect(tokens, i, "kw", "DELETE"), "kw", "FROM")
    name, j = expect_name(tokens, j)
    where, j = parse_optional_expr(tokens, j, "WHERE")
    return [["delete", name, where], j]


def parse_statement_at(tokens: list, i: int) -> list:
    """Parse the statement that starts at tokens[i], whichever kind its first keyword says: SELECT, CREATE, INSERT,
    UPDATE, DELETE, or one of the single keywords BEGIN, COMMIT, ROLLBACK, whose trees are ["begin"], ["commit"],
    ["rollback"]. Return [tree, j] with j the index just after the statement. Raise ValueError if no statement
    starts at tokens[i].

    parse_statement_at([["kw", "BEGIN"], ["sym", ";"]], 0) == [["begin"], 1]
    parse_statement_at([["kw", "DELETE"], ["kw", "FROM"], ["name", "t"]], 0) == [["delete", "t", None], 3]
    """
    first = tokens[i][1] if i < len(tokens) and tokens[i][0] == "kw" else ""
    if first in ["BEGIN", "COMMIT", "ROLLBACK"]:
        return [[first.lower()], i + 1]
    parsers = {"SELECT": parse_select_at, "CREATE": parse_create, "INSERT": parse_insert, "UPDATE": parse_update,
               "DELETE": parse_delete}
    if first not in parsers:
        raise ValueError("expected a statement")
    return parsers[first](tokens, i)


def parse_statement(sql: str) -> list:
    """Parse SQL text that is exactly one statement of any kind (no semicolon) and return its tree (see the
    definitions). Raise ValueError if the text is not one whole statement.

    parse_statement("create table t (id int, name text)") == ["create", "t", [["id", "INT"], ["name", "TEXT"]]]
    parse_statement("insert into t values (1, 'a'), (2, null)") == ["insert", "t", [], [[["num", 1], ["str", "a"]], [["num", 2], ["null"]]]]
    parse_statement("update t set id = id + 1 where name = 'a'") == ["update", "t", [["id", ["bin", "+", ["col", "", "id"], ["num", 1]]]], ["bin", "=", ["col", "", "name"], ["str", "a"]]]
    parse_statement("rollback") == ["rollback"]
    """
    tokens = tokenize(sql)
    tree, j = parse_statement_at(tokens, 0)
    if j != len(tokens):
        raise ValueError("unexpected token")
    return tree


def parse_script(sql: str) -> list:
    """Parse SQL text that is a script: any number of statements, each followed by a semicolon, except that the
    semicolon after the last statement may be left out. Return the list of statement trees, in order ([] for a
    script with no statement). Raise ValueError if the text is not a script: a statement does not parse, two
    statements are not separated by a semicolon, or a semicolon stands with no statement before it.

    parse_script("begin; delete from t; commit;") == [["begin"], ["delete", "t", None], ["commit"]]
    parse_script("delete from t") == [["delete", "t", None]]
    parse_script("  -- nothing\\n") == []
    """
    tokens = tokenize(sql)
    trees = []
    j = 0
    while j < len(tokens):
        tree, j = parse_statement_at(tokens, j)
        trees.append(tree)
        if j < len(tokens):
            j = expect(tokens, j, "sym", ";")
    return trees


# --- Values and expressions -----------------------------------------------------------------------------------


def value_kind(value) -> str:
    """The kind of a value: "null" for None, "bool" for True or False, "int" for an int, "text" for a str.

    value_kind(None) == "null"
    value_kind(True) == "bool"
    value_kind(3) == "int"
    value_kind("3") == "text"
    """
    if value is None:
        return "null"
    if isinstance(value, bool):
        return "bool"
    return "int" if isinstance(value, int) else "text"


def arithmetic(op: str, a, b) -> int:
    """Apply + - * / or % to two values that are not NULL. Both must be ints (see value_kind), otherwise raise
    ValueError. / is floor division and % its remainder, as Python's // and %; a zero divisor raises ValueError.

    arithmetic("+", 2, 3) == 5
    arithmetic("/", -7, 2) == -4
    arithmetic("%", -7, 2) == 1
    """
    if value_kind(a) != "int" or value_kind(b) != "int":
        raise ValueError("arithmetic needs ints")
    if op in "/%" and b == 0:
        raise ValueError("division by zero")
    if op == "+":
        return a + b
    if op == "-":
        return a - b
    if op == "*":
        return a * b
    return a // b if op == "/" else a % b


def compare(op: str, a, b) -> bool:
    """Apply = <> < <= > or >= to two values that are not NULL. They must be of the same kind (two ints, two texts
    or two bools; see value_kind), otherwise raise ValueError. Texts compare as Python strings; False is less than
    True.

    compare("=", 2, 2) == True
    compare("<", "abc", "abd") == True
    compare("<>", True, True) == False
    """
    if value_kind(a) != value_kind(b):
        raise ValueError("cannot compare values of different kinds")
    if op == "=":
        return a == b
    if op == "<>":
        return a != b
    if op == "<":
        return a < b
    if op == "<=":
        return a <= b
    return a > b if op == ">" else a >= b


def logic(op: str, a, b):
    """Apply AND or OR to two values, each True, False or None (NULL); any other value raises ValueError.
    AND is False if either side is False, otherwise None if either side is None, otherwise True. OR is True if
    either side is True, otherwise None if either side is None, otherwise False.

    logic("AND", True, None) == None
    logic("AND", None, False) == False
    logic("OR", None, True) == True
    logic("OR", False, None) == None
    """
    if value_kind(a) not in ["bool", "null"] or value_kind(b) not in ["bool", "null"]:
        raise ValueError("AND and OR need booleans")
    decides = op == "OR"
    if a is decides or b is decides:
        return decides
    if a is None or b is None:
        return None
    return not decides


def apply_binary(op: str, a, b):
    """The value of a binary operator on two values. AND and OR follow logic. For every other operator the result
    is None (NULL) if either value is None; otherwise + - * / % follow arithmetic and = <> < <= > >= follow compare.
    Raise ValueError where they do.

    apply_binary("+", 2, 3) == 5
    apply_binary("<", 1, None) == None
    apply_binary("OR", None, True) == True
    apply_binary("=", "a", "a") == True
    """
    if op in ["AND", "OR"]:
        return logic(op, a, b)
    if a is None or b is None:
        return None
    if op in ["+", "-", "*", "/", "%"]:
        return arithmetic(op, a, b)
    return compare(op, a, b)


def apply_unary(op: str, a):
    """The value of a unary operator on a value: "-" negates an int, "NOT" negates a bool, and both give None (NULL)
    for None. Any other operand raises ValueError.

    apply_unary("-", 5) == -5
    apply_unary("NOT", False) == True
    apply_unary("NOT", None) == None
    """
    if a is None:
        return None
    if value_kind(a) != ("int" if op == "-" else "bool"):
        raise ValueError("wrong operand for " + op)
    return -a if op == "-" else not a


def find_column(cols: list, table: str, name: str) -> int:
    """Find the column a reference means. cols is a scope: a list of [table alias, column name], one per position
    of a row. Return the index of the one entry whose column name is name and, unless table is "", whose alias is
    table. Raise ValueError if no entry matches, or more than one does.

    find_column([["p", "id"], ["p", "name"]], "", "name") == 1
    find_column([["a", "id"], ["b", "id"]], "b", "id") == 1
    find_column([["a", "id"]], "", "id") == 0
    """
    found = [n for n in range(len(cols)) if cols[n][1] == name and table in ["", cols[n][0]]]
    if len(found) != 1:
        raise ValueError("unknown or ambiguous column " + name)
    return found[0]


def eval_expr(tree: list, cols: list, row: list):
    """The value of an expression tree on one row, by the evaluation rules of the definitions. cols is the row's
    scope: a list of [table alias, column name], one per position of the row; row holds the values. A column
    reference ["col", table, column] means the one entry of cols with that column name and, unless table is "",
    that alias. Raise ValueError for an aggregate call (a single row is not a group), for a column reference
    that means no entry or more than one, and wherever the evaluation rules say error.

    eval_expr(["bin", "+", ["col", "", "a"], ["num", 1]], [["t", "a"]], [41]) == 42
    eval_expr(["isnull", ["col", "t", "b"], True], [["t", "a"], ["t", "b"]], [1, None]) == False
    eval_expr(["bin", "AND", ["bool", False], ["null"]], [], []) == False
    """
    kind = tree[0]
    if kind in ["num", "str", "bool"]:
        return tree[1]
    if kind == "null":
        return None
    if kind == "col":
        return row[find_column(cols, tree[1], tree[2])]
    if kind == "un":
        return apply_unary(tree[1], eval_expr(tree[2], cols, row))
    if kind == "bin":
        return apply_binary(tree[1], eval_expr(tree[2], cols, row), eval_expr(tree[3], cols, row))
    if kind == "isnull":
        return (eval_expr(tree[1], cols, row) is None) != tree[2]
    raise ValueError("aggregate outside a grouped query")


def has_aggregate(tree: list) -> bool:
    """Whether an expression tree contains an aggregate call (a ["call", ...] node) anywhere.

    has_aggregate(["bin", ">", ["call", "COUNT", ["star"]], ["num", 1]]) == True
    has_aggregate(["un", "-", ["col", "", "a"]]) == False
    has_aggregate(["isnull", ["call", "MAX", ["col", "", "a"]], False]) == True
    """
    if tree[0] == "call":
        return True
    return any(has_aggregate(part) for part in tree[1:] if isinstance(part, list))


def check_expr(tree: list, cols: list, aggregates: bool) -> bool:
    """Check an expression tree before any row is read, and return True. Raise ValueError if a column reference
    does not mean exactly one column of the scope cols (see find_column), if there is an aggregate call while
    aggregates is False, or if an aggregate call has another aggregate call inside its argument.

    check_expr(["bin", "+", ["col", "", "a"], ["num", 1]], [["t", "a"]], False) == True
    check_expr(["call", "SUM", ["col", "t", "a"]], [["t", "a"]], True) == True
    check_expr(["call", "COUNT", ["star"]], [], True) == True
    """
    kind = tree[0]
    if kind == "col":
        find_column(cols, tree[1], tree[2])
    elif kind == "call":
        if not aggregates:
            raise ValueError("aggregate not allowed here")
        if tree[2] != ["star"]:
            check_expr(tree[2], cols, False)
    elif kind in ["un", "bin", "isnull"]:
        for part in tree[1:]:
            if isinstance(part, list):
                check_expr(part, cols, aggregates)
    return True


def aggregate(name: str, values: list):
    """The value of an aggregate over a group's values (one per row). Values that are None are left out first.
    COUNT gives how many are left. SUM gives their sum; they must all be ints. MIN and MAX give the least and the
    greatest; they must be all ints or all texts. SUM, MIN and MAX give None when no value is left. Raise
    ValueError on values of a kind that is not allowed (see value_kind).

    aggregate("COUNT", [1, None, "a"]) == 2
    aggregate("SUM", [1, None, 4]) == 5
    aggregate("MAX", ["b", "a"]) == "b"
    aggregate("MIN", [None]) == None
    """
    values = [v for v in values if v is not None]
    if name == "COUNT":
        return len(values)
    kinds = sorted(set(value_kind(v) for v in values))
    if kinds not in [[], ["int"]] and (name == "SUM" or kinds != ["text"]):
        raise ValueError("wrong kind of value for " + name)
    if not values:
        return None
    if name == "SUM":
        return sum(values)
    return min(values) if name == "MIN" else max(values)


def eval_group(tree: list, cols: list, rows: list):
    """The value of an expression tree on a group of rows that share the scope cols (a list of
    [table alias, column name], one per position of a row). An aggregate call is worked out over the rows of the
    group as the definitions say (its argument evaluated on each row; COUNT(*) is the number of rows). Everything
    outside aggregate calls is evaluated by the evaluation rules on the group's first row; if the group has no
    rows, a column reference outside an aggregate gives None. Raise ValueError wherever the rules say error.

    eval_group(["call", "SUM", ["col", "", "a"]], [["t", "a"]], [[1], [2], [None]]) == 3
    eval_group(["bin", "+", ["col", "", "a"], ["call", "COUNT", ["star"]]], [["t", "a"]], [[10], [20]]) == 12
    eval_group(["call", "COUNT", ["star"]], [["t", "a"]], []) == 0
    eval_group(["col", "", "a"], [["t", "a"]], []) == None
    """
    kind = tree[0]
    if kind == "call":
        if tree[2] == ["star"]:
            return len(rows)
        return aggregate(tree[1], [eval_expr(tree[2], cols, row) for row in rows])
    if kind == "un":
        return apply_unary(tree[1], eval_group(tree[2], cols, rows))
    if kind == "bin":
        return apply_binary(tree[1], eval_group(tree[2], cols, rows), eval_group(tree[3], cols, rows))
    if kind == "isnull":
        return (eval_group(tree[1], cols, rows) is None) != tree[2]
    return eval_expr(tree, cols, rows[0] if rows else [None] * len(cols))


def holds(tree, cols: list, rows: list) -> bool:
    """Whether a condition holds for a group of rows (a single row is a group of one). No condition (tree is None)
    always holds. Otherwise the condition's value on the group (see eval_group) must be True, False or None, and
    it holds only when that value is True; any other value raises ValueError.

    holds(None, [], [[]]) == True
    holds(["bin", ">", ["col", "", "a"], ["num", 1]], [["t", "a"]], [[2]]) == True
    holds(["bin", ">", ["col", "", "a"], ["num", 1]], [["t", "a"]], [[None]]) == False
    """
    if tree is None:
        return True
    value = eval_group(tree, cols, rows)
    if value_kind(value) not in ["bool", "null"]:
        raise ValueError("a condition must be a boolean")
    return value is True


# --- Tables ---------------------------------------------------------------------------------------------------


def get_table(db: dict, name: str) -> list:
    """The table of that name in a database (see the definitions): db[name], which is [columns, rows]. Raise
    ValueError if the database has no such table.

    get_table({"t": [[["id", "INT"]], [[1], [2]]]}, "t") == [[["id", "INT"]], [[1], [2]]]
    get_table({"t": [[["id", "INT"]], []], "u": [[["n", "TEXT"]], [["a"]]]}, "u") == [[["n", "TEXT"]], [["a"]]]
    """
    if name not in db:
        raise ValueError("no table " + name)
    return db[name]


def check_value(value, column_type: str):
    """Return the value if it may be stored in a column of that type: None in any column, an int in an INT column,
    a text in a TEXT column (see value_kind; a bool fits neither). Otherwise raise ValueError.

    check_value(5, "INT") == 5
    check_value("a", "TEXT") == "a"
    check_value(None, "INT") == None
    """
    if value is not None and value_kind(value) != column_type.lower():
        raise ValueError("wrong type for a column")
    return value


def create_table(db: dict, tree: list) -> dict:
    """Carry out a ["create", name, columns] tree: return a new database with an empty table of that name and
    those columns added. db itself is not changed. Raise ValueError if the table already exists, or two of the
    columns have the same name.

    create_table({}, ["create", "t", [["id", "INT"]]]) == {"t": [[["id", "INT"]], []]}
    create_table({"t": [[["id", "INT"]], [[1]]]}, ["create", "u", [["n", "TEXT"]]]) == {"t": [[["id", "INT"]], [[1]]], "u": [[["n", "TEXT"]], []]}
    """
    name, columns = tree[1], tree[2]
    names = [c[0] for c in columns]
    if name in db or len(set(names)) != len(names):
        raise ValueError("table exists or a column is repeated")
    new = dict(db)
    new[name] = [columns, []]
    return new


def arrange_row(columns: list, names: list, values: list) -> list:
    """Build a table row from the values of one INSERT row. columns is the table's [name, type] list; names says
    which column each value is for, and [] means all the columns, in table order. Return the row in table order,
    with None for columns not named. Raise ValueError if there are not as many values as names, a name is not a
    column or is given twice, or a value does not fit its column (see check_value).

    arrange_row([["id", "INT"], ["n", "TEXT"]], [], [1, "a"]) == [1, "a"]
    arrange_row([["id", "INT"], ["n", "TEXT"]], ["n"], ["a"]) == [None, "a"]
    arrange_row([["id", "INT"], ["n", "TEXT"]], ["n", "id"], ["a", 7]) == [7, "a"]
    """
    if not names:
        names = [c[0] for c in columns]
    known = [c[0] for c in columns]
    if len(names) != len(values) or len(set(names)) != len(names) or any(n not in known for n in names):
        raise ValueError("values do not match the columns")
    row = []
    for name, column_type in columns:
        row.append(check_value(values[names.index(name)], column_type) if name in names else None)
    return row


def exec_insert(db: dict, tree: list) -> list:
    """Carry out an ["insert", name, columns, rows] tree on a database (see the definitions). Return
    [new database, ["count", n]] with the n new rows added at the end of the table, in order. db itself is not
    changed, and if any row fails nothing is inserted. Raise ValueError if there is no such table, an expression
    uses a column or an aggregate or evaluates to an error, a row has the wrong number of values, a listed
    column does not exist or is listed twice, or a value does not fit its column.

    exec_insert({"t": [[["id", "INT"]], [[1]]]}, ["insert", "t", [], [[["num", 2]], [["bin", "+", ["num", 1], ["num", 2]]]]]) == [{"t": [[["id", "INT"]], [[1], [2], [3]]]}, ["count", 2]]
    exec_insert({"t": [[["id", "INT"], ["n", "TEXT"]], []]}, ["insert", "t", ["n"], [[["str", "a"]]]]) == [{"t": [[["id", "INT"], ["n", "TEXT"]], [[None, "a"]]]}, ["count", 1]]
    """
    columns, rows = get_table(db, tree[1])
    added = []
    for exprs in tree[3]:
        added.append(arrange_row(columns, tree[2], [eval_expr(e, [], []) for e in exprs]))
    new = dict(db)
    new[tree[1]] = [columns, rows + added]
    return [new, ["count", len(added)]]


def table_scope(alias: str, columns: list) -> list:
    """The scope of a table's rows: [alias, column name] for each of its columns ([name, type] entries), in order.

    table_scope("p", [["id", "INT"], ["name", "TEXT"]]) == [["p", "id"], ["p", "name"]]
    table_scope("t", []) == []
    """
    return [[alias, c[0]] for c in columns]


def updated_row(columns: list, cols: list, row: list, assignments: list) -> list:
    """The row an UPDATE makes of one row. columns is the table's [name, type] list, cols the row's scope, and
    assignments a list of [column, tree]. Every tree is evaluated with eval_expr on the row as it was; the new row
    has those values in the named columns and the old values elsewhere. Raise ValueError if a named column is not
    in the table, or a value does not fit its column (see check_value).

    updated_row([["a", "INT"], ["b", "INT"]], [["t", "a"], ["t", "b"]], [1, 2], [["a", ["col", "", "b"]], ["b", ["col", "", "a"]]]) == [2, 1]
    updated_row([["a", "INT"], ["n", "TEXT"]], [["t", "a"], ["t", "n"]], [1, "x"], [["n", ["null"]]]) == [1, None]
    """
    names = [c[0] for c in columns]
    new = list(row)
    for name, tree in assignments:
        if name not in names:
            raise ValueError("no column " + name)
        n = names.index(name)
        new[n] = check_value(eval_expr(tree, cols, row), columns[n][1])
    return new


def check_update(columns: list, cols: list, tree: list) -> bool:
    """Check an ["update", name, assignments, where] tree before any row is read, and return True. columns is the
    table's [name, type] list and cols its scope. Raise ValueError if an assigned column is not in the table or
    is assigned twice, or if the condition or an assigned expression fails check_expr (no aggregates).

    check_update([["a", "INT"]], [["t", "a"]], ["update", "t", [["a", ["num", 1]]], None]) == True
    check_update([["a", "INT"], ["b", "INT"]], [["t", "a"], ["t", "b"]], ["update", "t", [["a", ["col", "", "b"]]], ["isnull", ["col", "t", "a"], False]]) == True
    """
    targets = [a[0] for a in tree[2]]
    if len(set(targets)) != len(targets) or any(t not in [c[0] for c in columns] for t in targets):
        raise ValueError("a column is assigned twice or does not exist")
    for part in [a[1] for a in tree[2]] + ([tree[3]] if tree[3] else []):
        check_expr(part, cols, False)
    return True


def exec_update(db: dict, tree: list) -> list:
    """Carry out an ["update", name, assignments, where] tree. The scope is the table's own (alias: the table
    name). The statement is first checked with check_update. Then every row for which the condition holds (see
    holds) is replaced by its updated_row. Return [new database, ["count", n]] with n the number of rows replaced.
    db itself is not changed, and if anything raises ValueError nothing is updated.

    exec_update({"t": [[["a", "INT"]], [[1], [2], [3]]]}, ["update", "t", [["a", ["bin", "*", ["col", "", "a"], ["num", 10]]]], ["bin", ">", ["col", "", "a"], ["num", 1]]]) == [{"t": [[["a", "INT"]], [[1], [20], [30]]]}, ["count", 2]]
    exec_update({"t": [[["a", "INT"]], [[1]]]}, ["update", "t", [["a", ["null"]]], None]) == [{"t": [[["a", "INT"]], [[None]]]}, ["count", 1]]
    """
    columns, rows = get_table(db, tree[1])
    cols = table_scope(tree[1], columns)
    check_update(columns, cols, tree)
    hit = [holds(tree[3], cols, [row]) for row in rows]
    new = dict(db)
    new[tree[1]] = [columns, [updated_row(columns, cols, row, tree[2]) if h else row for row, h in zip(rows, hit)]]
    return [new, ["count", sum(hit)]]


def exec_delete(db: dict, tree: list) -> list:
    """Carry out a ["delete", name, where] tree. The scope is the table's own (alias: the table name). Before any
    row is read, the condition is checked with check_expr (no aggregates). Every row for which the condition holds
    (see holds) is removed. Return [new database, ["count", n]] with n the number of rows removed. db itself is
    not changed, and if anything raises ValueError nothing is deleted.

    exec_delete({"t": [[["a", "INT"]], [[1], [2], [3]]]}, ["delete", "t", ["bin", "<", ["col", "", "a"], ["num", 3]]]) == [{"t": [[["a", "INT"]], [[3]]]}, ["count", 2]]
    exec_delete({"t": [[["a", "INT"]], [[1], [2]]]}, ["delete", "t", None]) == [{"t": [[["a", "INT"]], []]}, ["count", 2]]
    """
    columns, rows = get_table(db, tree[1])
    cols = table_scope(tree[1], columns)
    if tree[2]:
        check_expr(tree[2], cols, False)
    kept = [row for row in rows if not holds(tree[2], cols, [row])]
    new = dict(db)
    new[tree[1]] = [columns, kept]
    return [new, ["count", len(rows) - len(kept)]]


# --- Queries --------------------------------------------------------------------------------------------------


def join_rows(left: list, right: list, cols: list, condition: list, kind: str) -> list:
    """Join two lists of rows. cols is the scope of a joined row: a left row followed by a right row. For each left
    row in order, and each right row in order, the joined row is kept if the condition holds for it (see holds).
    When kind is "left" (a LEFT JOIN) and no right row is kept for a left row, that left row is kept once,
    followed by None for every right column. kind is "join" or "left". Raise ValueError where holds does.

    join_rows([[1], [2]], [[2, "x"], [2, "y"]], [["a", "id"], ["b", "id"], ["b", "s"]], ["bin", "=", ["col", "a", "id"], ["col", "b", "id"]], "join") == [[2, 2, "x"], [2, 2, "y"]]
    join_rows([[1], [2]], [[2, "x"]], [["a", "id"], ["b", "id"], ["b", "s"]], ["bin", "=", ["col", "a", "id"], ["col", "b", "id"]], "left") == [[1, None, None], [2, 2, "x"]]
    """
    joined = []
    for l in left:
        matched = [l + r for r in right if holds(condition, cols, [l + r])]
        if kind == "left" and not matched:
            matched = [l + [None] * (len(cols) - len(l))]
        joined += matched
    return joined


def from_rows(db: dict, sources: list) -> list:
    """The rows a FROM clause gives (step 1 of how a SELECT runs, in the definitions). sources is as in a select
    tree: ["table", name, alias], then one [kind, name, alias, condition] per join. Return [cols, rows]: cols is
    the scope, a list of [alias, column name] for the columns of each source in order, and rows the joined rows,
    each a list of values in the order of cols. Before any row is read, each join condition is checked: its
    column references must each mean exactly one column of the scope up to and including its own table, and it
    may not contain an aggregate. Raise ValueError for that, if a table does not exist, if two sources have the
    same alias, or where evaluating a condition is an error.

    from_rows({"t": [[["a", "INT"]], [[1], [2]]]}, [["table", "t", "x"]]) == [[["x", "a"]], [[1], [2]]]
    from_rows({"t": [[["a", "INT"]], [[1], [2]]]}, [["table", "t", "x"], ["join", "t", "y", ["bin", "<", ["col", "x", "a"], ["col", "y", "a"]]]]) == [[["x", "a"], ["y", "a"]], [[1, 2]]]
    """
    cols = []
    rows = [[]]
    for kind, name, alias, *condition in sources:
        columns, table_rows = get_table(db, name)
        if alias in [c[0] for c in cols]:
            raise ValueError("alias used twice: " + alias)
        cols = cols + table_scope(alias, columns)
        if kind == "table":
            rows = table_rows
        else:
            check_expr(condition[0], cols, False)
            rows = join_rows(rows, table_rows, cols, condition[0], kind)
    return [cols, rows]


def expand_items(items: list, cols: list) -> list:
    """The output columns of a SELECT list over the scope cols: a list of [tree, name]. ["star", ""] gives every
    column of the scope in order, and ["star", alias] those of that alias, each as ["col", alias, column] named by
    its column name. ["item", tree, alias] gives the tree, named by its alias if it has one, else by the column
    name if the tree is a column reference, else "col" followed by its position in the output (counting from 1).
    Raise ValueError if ["star", alias] names an alias that is not in the scope.

    expand_items([["star", ""]], [["t", "a"], ["t", "b"]]) == [[["col", "t", "a"], "a"], [["col", "t", "b"], "b"]]
    expand_items([["item", ["col", "", "a"], ""], ["item", ["num", 1], ""], ["item", ["num", 2], "two"]], [["t", "a"]]) == [[["col", "", "a"], "a"], [["num", 1], "col2"], [["num", 2], "two"]]
    """
    out = []
    for item in items:
        if item[0] == "star":
            found = [[["col", c[0], c[1]], c[1]] for c in cols if item[1] in ["", c[0]]]
            if item[1] != "" and not found:
                raise ValueError("no table " + item[1])
            out += found
        elif item[2] != "":
            out.append([item[1], item[2]])
        elif item[1][0] == "col":
            out.append([item[1], item[1][2]])
        else:
            out.append([item[1], "col" + str(len(out) + 1)])
    return out


def check_select(tree: list, cols: list, outputs: list) -> bool:
    """Check a select tree before any row is read, and say whether the query is grouped. cols is the scope of its
    FROM clause and outputs its output columns (see expand_items). With check_expr: the WHERE condition and the
    GROUP BY expressions may not contain aggregates; the output trees, the HAVING condition and the ORDER BY keys
    may. Return True (grouped) if the query has a GROUP BY or a HAVING, or an aggregate in an output tree or an
    ORDER BY key; otherwise False. Raise ValueError where check_expr does.

    check_select(["select", False, [["star", ""]], [["table", "t", "t"]], None, [], None, [], None, 0], [["t", "a"]], [[["col", "t", "a"], "a"]]) == False
    check_select(["select", False, [["item", ["call", "COUNT", ["star"]], ""]], [["table", "t", "t"]], None, [], None, [], None, 0], [["t", "a"]], [[["call", "COUNT", ["star"]], "col1"]]) == True
    """
    where, group, having, order = tree[4], tree[5], tree[6], tree[7]
    for part in ([where] if where else []) + group:
        check_expr(part, cols, False)
    free = [o[0] for o in outputs] + [k[0] for k in order]
    for part in free + ([having] if having else []):
        check_expr(part, cols, True)
    return bool(group) or having is not None or any(has_aggregate(part) for part in free)


def group_rows(cols: list, rows: list, exprs: list) -> list:
    """Split rows into groups by the values of the GROUP BY expressions (trees, evaluated with eval_expr on each
    row). Rows belong to the same group when every expression gives them the same value of the same kind (see
    value_kind; None equals None, but True is not 1). Return the list of groups, each a list of rows in their
    original order, the groups in the order of their first rows.

    group_rows([["t", "a"]], [[1], [2], [1]], [["col", "", "a"]]) == [[[1], [1]], [[2]]]
    group_rows([["t", "a"]], [[1], [None], [None]], [["col", "", "a"]]) == [[[1]], [[None], [None]]]
    group_rows([["t", "a"]], [], [["col", "", "a"]]) == []
    """
    keys = []
    groups = []
    for row in rows:
        values = [eval_expr(e, cols, row) for e in exprs]
        key = [[value_kind(v), v] for v in values]
        if key in keys:
            groups[keys.index(key)].append(row)
        else:
            keys.append(key)
            groups.append([row])
    return groups


def make_groups(tree: list, cols: list, rows: list, grouped: bool) -> list:
    """The groups a select tree makes of the rows of its FROM clause (scope cols). First only the rows for which
    the WHERE condition holds are kept (see holds). If the query is not grouped, each kept row is a group of its
    own. If it is grouped, the groups are those of group_rows when there is a GROUP BY, and otherwise one group
    with all the kept rows (even when there are none); then only the groups for which the HAVING condition holds
    are kept. Return the list of groups.

    make_groups(["select", False, [["star", ""]], [["table", "t", "t"]], ["bin", ">", ["col", "", "a"], ["num", 1]], [], None, [], None, 0], [["t", "a"]], [[1], [2], [3]], False) == [[[2]], [[3]]]
    make_groups(["select", False, [["item", ["call", "COUNT", ["star"]], ""]], [["table", "t", "t"]], None, [], None, [], None, 0], [["t", "a"]], [], True) == [[]]
    """
    where, group, having = tree[4], tree[5], tree[6]
    kept = [row for row in rows if holds(where, cols, [row])]
    if not grouped:
        return [[row] for row in kept]
    groups = group_rows(cols, kept, group) if group else [kept]
    return [g for g in groups if holds(having, cols, g)]


def check_sortable(values: list) -> bool:
    """Whether a list of sort-key values can be ordered: return True if, leaving out None, they are all ints or all
    texts (see value_kind; an empty list is fine). Otherwise raise ValueError.

    check_sortable([3, None, 1]) == True
    check_sortable(["b", "a"]) == True
    check_sortable([]) == True
    """
    kinds = sorted(set(value_kind(v) for v in values if v is not None))
    if kinds not in [[], ["int"], ["text"]]:
        raise ValueError("cannot order values of these kinds")
    return True


def order_rows(rows: list, keys: list, descending: list) -> list:
    """Sort rows by sort keys. keys[n] is the list of key values of rows[n] (as many values as descending has
    flags), most important key first. For an ascending key (flag False), None comes first, then the other values
    from least to greatest; a descending key (flag True) is the exact reverse. Rows equal on every key keep their
    original order. Each key's values must pass check_sortable, otherwise raise ValueError. With no keys the rows
    come back unchanged.

    order_rows(["x", "y", "z"], [[2], [None], [1]], [False]) == ["y", "z", "x"]
    order_rows(["x", "y", "z"], [[2], [None], [1]], [True]) == ["x", "z", "y"]
    order_rows(["p", "q", "r"], [[1, "b"], [1, "a"], [0, "c"]], [False, False]) == ["r", "q", "p"]
    """
    order = list(range(len(rows)))
    for k in reversed(range(len(descending))):
        check_sortable([key[k] for key in keys])
        order.sort(key=lambda n: [keys[n][k] is not None, 0 if keys[n][k] is None else keys[n][k]], reverse=descending[k])
    return [rows[n] for n in order]


def distinct_rows(rows: list) -> list:
    """Remove repeated rows, keeping the first of each. Two rows are the same when they have the same values of the
    same kinds in every position (see value_kind; None equals None, but True is not 1).

    distinct_rows([[1, "a"], [1, "a"], [2, "a"]]) == [[1, "a"], [2, "a"]]
    distinct_rows([[None], [None], [1], [True]]) == [[None], [1], [True]]
    """
    seen = []
    kept = []
    for row in rows:
        key = [[value_kind(v), v] for v in row]
        if key not in seen:
            seen.append(key)
            kept.append(row)
    return kept


def slice_rows(rows: list, limit, offset: int) -> list:
    """Apply OFFSET and LIMIT: leave out the first offset rows, then keep at most limit rows; limit None keeps
    them all.

    slice_rows([1, 2, 3, 4], 2, 1) == [2, 3]
    slice_rows([1, 2, 3, 4], None, 3) == [4]
    slice_rows([1, 2], 0, 0) == []
    """
    rows = rows[offset:]
    return rows if limit is None else rows[:limit]


def run_select(db: dict, tree: list) -> list:
    """Carry out a select tree on a database and return ["rows", names, rows]: the names of the output columns
    and the result rows, exactly as the nine steps of "how a SELECT runs" in the definitions say. Raise
    ValueError wherever those steps say error.

    run_select({"t": [[["a", "INT"], ["b", "TEXT"]], [[2, "x"], [1, "y"], [2, "z"]]]}, ["select", False, [["star", ""]], [["table", "t", "t"]], None, [], None, [[["col", "", "a"], False]], None, 0]) == ["rows", ["a", "b"], [[1, "y"], [2, "x"], [2, "z"]]]
    run_select({"t": [[["a", "INT"], ["b", "TEXT"]], [[2, "x"], [1, "y"], [2, "z"]]]}, ["select", False, [["item", ["col", "", "a"], ""], ["item", ["call", "COUNT", ["star"]], "n"]], [["table", "t", "t"]], None, [["col", "", "a"]], None, [], None, 0]) == ["rows", ["a", "n"], [[2, 2], [1, 1]]]
    """
    cols, rows = from_rows(db, tree[3])
    outputs = expand_items(tree[2], cols)
    groups = make_groups(tree, cols, rows, check_select(tree, cols, outputs))
    keys = [[eval_group(k[0], cols, g) for k in tree[7]] for g in groups]
    groups = order_rows(groups, keys, [k[1] for k in tree[7]])
    result = [[eval_group(o[0], cols, g) for o in outputs] for g in groups]
    if tree[1]:
        result = distinct_rows(result)
    return ["rows", [o[1] for o in outputs], slice_rows(result, tree[8], tree[9])]


def query(db: dict, sql: str) -> list:
    """Run SQL text that is exactly one SELECT statement on a database and return its result,
    ["rows", names, rows] (see run_select). Raise ValueError if the text is not one whole SELECT statement, or
    where run_select does.

    query({"t": [[["a", "INT"]], [[3], [1], [2]]]}, "select a, a * a as sq from t where a > 1 order by a") == ["rows", ["a", "sq"], [[2, 4], [3, 9]]]
    query({"t": [[["a", "INT"]], [[3], [1], [2]]]}, "select max(a), count(*) from t") == ["rows", ["col1", "col2"], [[3, 3]]]
    """
    return run_select(db, parse_select(sql))


# --- Statements and scripts -----------------------------------------------------------------------------------


def execute(db: dict, tree: list) -> list:
    """Carry out one statement tree on a database and return [database after it, result]. create gives ["ok"],
    insert, update and delete give ["count", n], select gives ["rows", names, rows] and leaves the database as it
    was (see the definitions). db itself is never changed. Raise ValueError where the statement fails, and for
    ["begin"], ["commit"] and ["rollback"], which only a script can carry out.

    execute({}, ["create", "t", [["a", "INT"]]]) == [{"t": [[["a", "INT"]], []]}, ["ok"]]
    execute({"t": [[["a", "INT"]], [[1]]]}, ["delete", "t", None]) == [{"t": [[["a", "INT"]], []]}, ["count", 1]]
    execute({"t": [[["a", "INT"]], [[1]]]}, ["select", False, [["star", ""]], [["table", "t", "t"]], None, [], None, [], None, 0]) == [{"t": [[["a", "INT"]], [[1]]]}, ["rows", ["a"], [[1]]]]
    """
    kind = tree[0]
    if kind == "create":
        return [create_table(db, tree), ["ok"]]
    if kind == "select":
        return [db, run_select(db, tree)]
    steps = {"insert": exec_insert, "update": exec_update, "delete": exec_delete}
    if kind not in steps:
        raise ValueError("not a statement to execute: " + kind)
    return steps[kind](db, tree)


def transaction_step(kind: str, db: dict, saved) -> list:
    """Carry out "begin", "commit" or "rollback". db is the database now; saved is the database as it was when the
    open transaction began, or None when no transaction is open. Return [db, saved] after the step: begin opens a
    transaction (saved becomes db); commit closes it and keeps db; rollback closes it and goes back to saved.
    Raise ValueError for begin when a transaction is open, and for commit or rollback when none is.

    transaction_step("begin", {"t": [[], []]}, None) == [{"t": [[], []]}, {"t": [[], []]}]
    transaction_step("rollback", {"t": [[], []]}, {}) == [{}, None]
    transaction_step("commit", {"t": [[], []]}, {}) == [{"t": [[], []]}, None]
    """
    if (kind == "begin") != (saved is None):
        raise ValueError("no transaction to end, or one already open")
    if kind == "begin":
        return [db, db]
    return [saved if kind == "rollback" else db, None]


def run_script(sql: str) -> list:
    """Run a script on a database that starts empty, and return the list of results, one per statement in order
    (see the definitions). If the text is not a script, raise ValueError. Otherwise no statement raises: a
    statement that fails gives the result ["error"] and changes nothing, and the script goes on. BEGIN, COMMIT
    and ROLLBACK give ["ok"] when allowed and ["error"] when not; every other statement gives its own result.

    run_script("create table t (a int); insert into t values (1), (2); select a from t where a > 1") == [["ok"], ["count", 2], ["rows", ["a"], [[2]]]]
    run_script("create table t (a int); begin; insert into t values (1); rollback; select count(*) from t; commit") == [["ok"], ["ok"], ["count", 1], ["ok"], ["rows", ["col1"], [[0]]], ["error"]]
    """
    db = {}
    saved = None
    results = []
    for tree in parse_script(sql):
        try:
            if tree[0] in ["begin", "commit", "rollback"]:
                db, saved = transaction_step(tree[0], db, saved)
                result = ["ok"]
            else:
                db, result = execute(db, tree)
        except ValueError:
            result = ["error"]
        results.append(result)
    return results


# --- Printing expressions -------------------------------------------------------------------------------------


def quote_text(text: str) -> str:
    """A text as a SQL text literal: in single quotes, with every single quote inside written twice.

    quote_text("ab") == "'ab'"
    quote_text("it's") == "'it''s'"
    quote_text("") == "''"
    """
    return "'" + text.replace("'", "''") + "'"


def expr_level(tree: list) -> int:
    """How tightly the top of an expression tree binds: 1 for OR, 2 for AND, 3 for NOT, 4 for a comparison
    (= <> < <= > >=) or an ["isnull", ...] node, 5 for + -, 6 for * / %, 7 for unary minus, 8 for everything else
    (literals, column references, aggregate calls).

    expr_level(["bin", "OR", ["bool", True], ["bool", False]]) == 1
    expr_level(["isnull", ["col", "", "a"], False]) == 4
    expr_level(["un", "-", ["num", 1]]) == 7
    expr_level(["num", 1]) == 8
    """
    kind = tree[0]
    if kind == "isnull":
        return 4
    if kind == "un":
        return 3 if tree[1] == "NOT" else 7
    if kind != "bin":
        return 8
    return {"OR": 1, "AND": 2, "+": 5, "-": 5, "*": 6, "/": 6, "%": 6}.get(tree[1], 4)


def show_literal(tree: list) -> str:
    """The SQL text of a literal, column reference or COUNT(*): a number in digits, a text quoted (see quote_text),
    NULL, TRUE or FALSE, a column as column or table.column, and ["call", "COUNT", ["star"]] as COUNT(*).

    show_literal(["num", 12]) == "12"
    show_literal(["str", "it's"]) == "'it''s'"
    show_literal(["col", "t", "a"]) == "t.a"
    show_literal(["bool", False]) == "FALSE"
    """
    kind = tree[0]
    if kind == "num":
        return str(tree[1])
    if kind == "str":
        return quote_text(tree[1])
    if kind == "null":
        return "NULL"
    if kind == "bool":
        return "TRUE" if tree[1] else "FALSE"
    if kind == "call":
        return "COUNT(*)"
    return tree[2] if tree[1] == "" else tree[1] + "." + tree[2]


def bracket_if(text: str, needed: bool) -> str:
    """The text in round brackets if needed is True, otherwise the text as it is.

    bracket_if("a + b", True) == "(a + b)"
    bracket_if("a + b", False) == "a + b"
    """
    return "(" + text + ")" if needed else text


def needs_brackets(tree: list, n: int) -> bool:
    """Whether the operand tree[n] of the node tree must be written in round brackets. With L the expr_level of
    the node and C that of the operand: under a binary operator, the left operand (n is 2) if C < L and the right
    operand (n is 3) if C < L + 1; under NOT if C < 3; under unary minus if C < 8; under ["isnull", e, negated]
    (n is 1) if C < 4.

    needs_brackets(["bin", "*", ["bin", "+", ["num", 1], ["num", 2]], ["num", 3]], 2) == True
    needs_brackets(["bin", "-", ["num", 1], ["bin", "-", ["num", 2], ["num", 3]]], 3) == True
    needs_brackets(["bin", "-", ["bin", "-", ["num", 1], ["num", 2]], ["num", 3]], 2) == False
    needs_brackets(["un", "-", ["un", "-", ["num", 1]]], 2) == True
    """
    child = expr_level(tree[n])
    if tree[0] == "bin":
        return child < expr_level(tree) + (n == 3)
    if tree[0] == "isnull":
        return child < 4
    return child < (3 if tree[1] == "NOT" else 8)


def show_expr(tree: list) -> str:
    """The SQL text of an expression tree, with only the brackets it needs (see needs_brackets), so that
    parse_expression gives the tree back. A binary operator is written left, space, operator, space, right; NOT is
    written NOT, space, operand; unary minus is written - directly followed by its operand;
    ["isnull", e, negated] is e followed by " IS NULL" or " IS NOT NULL"; an aggregate call is NAME(argument),
    the argument never in brackets of its own; everything else as in show_literal.

    show_expr(["bin", "*", ["bin", "+", ["col", "", "a"], ["num", 1]], ["num", 2]]) == "(a + 1) * 2"
    show_expr(["bin", "-", ["num", 1], ["bin", "-", ["num", 2], ["num", 3]]]) == "1 - (2 - 3)"
    show_expr(["un", "NOT", ["isnull", ["un", "-", ["col", "t", "x"]], True]]) == "NOT -t.x IS NOT NULL"
    show_expr(["call", "SUM", ["bin", "+", ["col", "", "a"], ["num", 1]]]) == "SUM(a + 1)"
    """
    kind = tree[0]
    if kind == "call" and tree[2] != ["star"]:
        return tree[1] + "(" + show_expr(tree[2]) + ")"
    if kind not in ["bin", "un", "isnull"]:
        return show_literal(tree)
    n = 1 if kind == "isnull" else 2
    first = bracket_if(show_expr(tree[n]), needs_brackets(tree, n))
    if kind == "isnull":
        return first + (" IS NOT NULL" if tree[2] else " IS NULL")
    if kind == "un":
        return ("NOT " if tree[1] == "NOT" else "-") + first
    return first + " " + tree[1] + " " + bracket_if(show_expr(tree[3]), needs_brackets(tree, 3))


def format_expression(sql: str) -> str:
    """Rewrite SQL text that is exactly one expression in its standard form: the text of its tree with keywords
    in upper case and only the brackets it needs, so that parsing the result gives the same tree. A binary
    operator is written left, space, operator, space, right; NOT is written NOT, space, operand; unary minus is
    written - directly followed by its operand; IS NULL and IS NOT NULL follow their operand after a space; an
    aggregate call is NAME(argument) or COUNT(*); a text is in single quotes with each quote inside doubled; a
    column is column or table.column. Brackets: give each node a level, 1 for OR, 2 for AND, 3 for NOT, 4 for a
    comparison or IS [NOT] NULL, 5 for + -, 6 for * / %, 7 for unary minus, 8 for anything else. An operand is put
    in round brackets when its level is below: the node's level for a left operand, the node's level + 1 for a
    right operand, 3 under NOT, 8 under unary minus, 4 under IS [NOT] NULL. The argument of an aggregate call is
    never bracketed. Raise ValueError if the text is not one whole expression.

    format_expression("( a+1 )*2") == "(a + 1) * 2"
    format_expression("not (x is null) and (y = 'a' or z)") == "NOT x IS NULL AND (y = 'a' OR z)"
    format_expression("sum(t.a) - -1") == "SUM(t.a) - -1"
    """
    return show_expr(parse_expression(sql))


# --- Folding constants ----------------------------------------------------------------------------------------


def is_constant(tree: list) -> bool:
    """Whether an expression tree has no column reference and no aggregate call anywhere in it.

    is_constant(["bin", "+", ["num", 1], ["un", "-", ["num", 2]]]) == True
    is_constant(["bin", "+", ["num", 1], ["col", "", "a"]]) == False
    is_constant(["isnull", ["call", "COUNT", ["star"]], False]) == False
    """
    if tree[0] in ["col", "call"]:
        return False
    return all(is_constant(part) for part in tree[1:] if isinstance(part, list))


def literal_tree(value) -> list:
    """The expression tree of a value: ["null"] for None, ["bool", value] for a bool, ["str", value] for a text,
    ["num", value] for an int that is not negative, and ["un", "-", ["num", n]] for a negative int -n.

    literal_tree(7) == ["num", 7]
    literal_tree(-7) == ["un", "-", ["num", 7]]
    literal_tree(None) == ["null"]
    literal_tree(True) == ["bool", True]
    """
    kind = value_kind(value)
    if kind == "null":
        return ["null"]
    if kind == "bool":
        return ["bool", value]
    if kind == "text":
        return ["str", value]
    return ["num", value] if value >= 0 else ["un", "-", ["num", -value]]


def fold_constants(tree: list) -> list:
    """Work out the constant parts of an expression tree. A tree is constant if it has no column reference and
    no aggregate call anywhere in it. If the tree is constant and evaluating it (by the evaluation rules of the
    definitions) gives no error, the result is the tree of its value: ["null"], ["bool", value], ["str", text],
    ["num", n] for an int that is not negative, and ["un", "-", ["num", n]] for a negative int -n. Otherwise the
    result is the same node with each operand folded in the same way (the argument of an aggregate call too);
    literals, column references and COUNT(*) stay as they are. A constant part whose evaluation is an error is
    therefore kept, with its own operands folded.

    fold_constants(["bin", "+", ["col", "", "a"], ["bin", "*", ["num", 2], ["num", 3]]]) == ["bin", "+", ["col", "", "a"], ["num", 6]]
    fold_constants(["bin", "/", ["bin", "-", ["num", 1], ["num", 3]], ["num", 0]]) == ["bin", "/", ["un", "-", ["num", 2]], ["num", 0]]
    fold_constants(["bin", "AND", ["bool", False], ["null"]]) == ["bool", False]
    """
    if is_constant(tree):
        try:
            return literal_tree(eval_expr(tree, [], []))
        except ValueError:
            pass
    return [fold_constants(part) if isinstance(part, list) and part != ["star"] else part for part in tree]


def fold_select(tree: list) -> list:
    """A select tree with the constants of every expression worked out (see fold_constants): the trees of the
    items (stars stay as they are), the join conditions, the WHERE and HAVING conditions, the GROUP BY expressions
    and the ORDER BY keys. Everything else stays as it is, except that a WHERE condition that folds to
    ["bool", True] is dropped (it becomes None).

    fold_select(["select", False, [["item", ["bin", "+", ["num", 1], ["num", 1]], "two"]], [["table", "t", "t"]], ["bin", "=", ["num", 1], ["num", 1]], [], None, [], None, 0]) == ["select", False, [["item", ["num", 2], "two"]], [["table", "t", "t"]], None, [], None, [], None, 0]
    fold_select(["select", False, [["star", ""]], [["table", "t", "t"], ["join", "u", "u", ["bin", "<", ["num", 1], ["num", 2]]]], None, [], None, [[["un", "-", ["bin", "+", ["num", 1], ["num", 2]]], True]], None, 0]) == ["select", False, [["star", ""]], [["table", "t", "t"], ["join", "u", "u", ["bool", True]]], None, [], None, [[["un", "-", ["num", 3]], True]], None, 0]
    """
    new = list(tree)
    new[2] = [["item", fold_constants(i[1]), i[2]] if i[0] == "item" else i for i in tree[2]]
    new[3] = [s[:3] + [fold_constants(s[3])] if s[0] != "table" else s for s in tree[3]]
    for n in [4, 6]:
        new[n] = fold_constants(tree[n]) if tree[n] else None
    if new[4] == ["bool", True]:
        new[4] = None
    new[5] = [fold_constants(e) for e in tree[5]]
    new[7] = [[fold_constants(k[0]), k[1]] for k in tree[7]]
    return new


# --- Showing a result -----------------------------------------------------------------------------------------


def show_value(value) -> str:
    """A value as it is shown in a table: NULL for None, TRUE or FALSE for a bool, an int in digits (with a leading
    - if negative), a text as it is.

    show_value(None) == "NULL"
    show_value(-12) == "-12"
    show_value(True) == "TRUE"
    show_value("a b") == "a b"
    """
    kind = value_kind(value)
    if kind == "null":
        return "NULL"
    if kind == "bool":
        return "TRUE" if value else "FALSE"
    return str(value)


def pad_cell(text: str, width: int, right: bool) -> str:
    """The text padded with spaces to the given width: on the left if right is True (the text ends up at the
    right), otherwise on the right. A text already that wide or wider is returned as it is.

    pad_cell("ab", 5, False) == "ab   "
    pad_cell("ab", 5, True) == "   ab"
    pad_cell("abcdef", 3, True) == "abcdef"
    """
    gap = " " * (width - len(text))
    return gap + text if right else text + gap


def numeric_columns(count: int, rows: list) -> list:
    """For each of count columns, whether it is shown right-aligned: True if the column has at least one int and
    all its values in rows are ints or None (see value_kind), otherwise False.

    numeric_columns(2, [[1, "a"], [None, "b"]]) == [True, False]
    numeric_columns(2, [[None, True]]) == [False, False]
    numeric_columns(1, []) == [False]
    """
    flags = []
    for n in range(count):
        kinds = set(value_kind(row[n]) for row in rows) - {"null"}
        flags.append(kinds == {"int"})
    return flags


def format_rows(names: list, rows: list) -> str:
    """A table of result rows as text. The first line has the column names, the second a run of - under each
    column, then one line per row. A value is shown as NULL for None, TRUE or FALSE for a bool, digits for an int
    (with a leading - if negative), and a text as it is. Every cell of a column, the name included, is padded with
    spaces to the width of the column's longest cell. A column that has at least one int and otherwise only ints
    or None is padded on the left (so it is right-aligned, name included); every other column is padded on the
    right. Cells are joined by " | ", the runs of - by "-+-", and lines by a newline; there is no newline at the
    end.

    format_rows(["id", "name"], [[1, "ann"], [20, None]]) == "id | name\\n---+-----\\n 1 | ann \\n20 | NULL"
    format_rows(["n"], []) == "n\\n-"
    """
    cells = [names] + [[show_value(v) for v in row] for row in rows]
    right = numeric_columns(len(names), rows)
    widths = [max(len(line[n]) for line in cells) for n in range(len(names))]
    lines = [" | ".join(pad_cell(line[n], widths[n], right[n]) for n in range(len(names))) for line in cells]
    lines.insert(1, "-+-".join("-" * w for w in widths))
    return "\n".join(lines)


def format_result(result: list) -> str:
    """A statement's result as text: "ok" for ["ok"], "error" for ["error"], for ["count", n] the number and
    " rows" ("1 row" when n is 1), and for ["rows", names, rows] the table of format_rows.

    format_result(["count", 3]) == "3 rows"
    format_result(["count", 1]) == "1 row"
    format_result(["rows", ["a"], [[5]]]) == "a\\n-\\n5"
    format_result(["ok"]) == "ok"
    """
    if result[0] == "rows":
        return format_rows(result[1], result[2])
    if result[0] == "count":
        return str(result[1]) + (" row" if result[1] == 1 else " rows")
    return result[0]


def run_and_show(sql: str) -> str:
    """Run a script (as run_script does) and return what a console would show: each statement's result as text,
    the results separated by one empty line. The text of a result is "ok" for ["ok"], "error" for ["error"], for
    ["count", n] the number and " rows" ("1 row" when n is 1), and for ["rows", names, rows] the table that
    format_rows gives. Raise ValueError if the text is not a script.

    run_and_show("create table t (a int); insert into t values (1), (2); select a, a * 2 as b from t") == "ok\\n\\n2 rows\\n\\na | b\\n--+--\\n1 | 2\\n2 | 4"
    run_and_show("select 1 from nowhere") == "error"
    """
    return "\n\n".join(format_result(r) for r in run_script(sql))
