# Write English versions of Dutch vocabulary cards

A Dutch vocabulary app for Chinese speakers is getting an English version. Everything you write must be translated FROM THE DUTCH. The Chinese in the input is only a hint for which meaning (sense) of the Dutch word a card is about; never translate the Chinese text itself. Each input file is a JSON array of word senses:

```json
{"id": "s-de-article-1", "word": "de", "pos": "article",
 "zh": "定冠词，相当于 the；用于 de 词（阳性、阴性名词）以及所有复数名词",
 "examples": [{"nl": "De vrouw woont in de stad.", "zh": "那位女士住在城里。"}],
 "collocations": ["de man 那个男人", "de kinderen 孩子们（复数一律用 de）"]}
```

For every item, write an English entry, keyed by `id`, into the output file:

```json
{
  "s-de-article-1": {
    "gloss": "the (definite article for de-words and all plurals)",
    "examples": ["The woman lives in the city."],
    "collocations": ["de man the man", "de kinderen the children (plurals always take de)"]
  }
}
```

Rules:
- `gloss`: a concise English learner's-dictionary meaning of the Dutch word in THIS sense, as the word is used in the Dutch examples. Work from the Dutch word and its examples; use the Chinese `zh` only to pick the right sense when the word has several meanings. Separate alternative English equivalents with "; ". You may add a short note in parentheses when it helps an English speaker use the Dutch word (e.g. "(informal)", "(separable verb)", "(used with de-words)"), but do not carry over notes that only make sense for Chinese speakers. If the natural English equivalent is spelled the same as the Dutch word (loanwords such as de tweet → "tweet", het prestige → "prestige", de blazer → "blazer"), use it; never replace a correct English word with a roundabout description just because it matches the Dutch.
- `examples`: one English sentence per Dutch example, same order and same count. Translate the Dutch `nl` sentence into natural, idiomatic English. Do not translate the Chinese `zh` sentence.
- `collocations`: only if the input has them; same count and order. Each input item is a Dutch phrase followed by a Chinese gloss (sometimes with a note). Keep the Dutch phrase exactly as written, then write your own English translation of that Dutch phrase. Do not translate the Chinese part.
- No Chinese characters anywhere in the output (also no Chinese punctuation such as ，；（）「」).
- Output must be valid JSON: one object containing every id from the input, no extra ids, double quotes, escape `"` inside strings.

All paths are relative to the repository root; run commands from there.

Process for each assigned file NAME (e.g. `batch-001.json`):
1. Read `content/work/translate-en/in/NAME`.
2. Write the result with the Write tool to `content/translations/en/NAME`. For big files you may write it in one go; do not skip items.
3. Run `python3 content/work/translate-en/tr.py check NAME`. If it reports problems, fix the output file (Edit or rewrite) and run the check again until it prints OK.

Do not read or modify any other files. When done, reply with one line per file: its name and OK or the remaining problems.
