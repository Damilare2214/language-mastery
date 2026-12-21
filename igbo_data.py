"""Prints the Igbo course as JSON, read from the lists in igbo-mastery/backend.py. Used by sync.mjs.
Only those lists are evaluated; the server itself is not started or imported."""
import ast, json, sys

WANT = ["TIERS", "DOTTED_LETTERS", "TONE_QUARTET", "TONE_EXAMPLES", "LESSONS", "QUIZZES", "FLASHCARDS", "DIALOGUES", "PROVERBS", "WRITING_PRACTICE"]
tree = ast.parse(open(sys.argv[1], encoding="utf-8").read())
nodes = [n for n in tree.body if isinstance(n, ast.Assign) and getattr(n.targets[0], "id", None) in WANT]
g = {}
exec(compile(ast.Module(nodes, []), "backend-lists", "exec"), {"__builtins__": {}}, g)
assert set(WANT) <= set(g), set(WANT) - set(g)
Q = g["QUIZZES"]
assert all(isinstance(q["answer"], int) and 0 <= q["answer"] < len(q["options"]) and q["explain"] for z in Q for q in z["questions"])
sys.stdout.reconfigure(encoding="utf-8")
print(json.dumps({
    "content": {
        "tiers": {k: {"name": v["name"], "amount": v["amount"]} for k, v in g["TIERS"].items()},
        "lessons": g["LESSONS"], "quizzes": [{k: q[k] for k in ("id", "tier", "title", "lesson")} for q in Q],
        "flashcard_count": len(g["FLASHCARDS"]), "dialogue_count": len(g["DIALOGUES"]), "proverb_count": len(g["PROVERBS"]),
    },
    "quizzes": Q, "flashcards": g["FLASHCARDS"], "dialogues": g["DIALOGUES"], "proverbs": g["PROVERBS"], "writing": g["WRITING_PRACTICE"],
}, ensure_ascii=False))
