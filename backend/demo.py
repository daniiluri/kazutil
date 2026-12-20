"""Local, authored examples. Never substitute one of these for another context."""

SENTENCE = "Мен мектептен үйге келдім."
# Translation, grammar explanation, segments, relevant words, another example.
ROWS = {
    ("мектептен", "ru"): (
        "из школы",
        "Мектептен отвечает на вопрос «откуда?». Окончание исходного падежа -тен обозначает начальную точку движения. После глухого п используется т, а гласная е соответствует гласным основы.",
        [("мектеп", "школа"), ("-тен", "исходный падеж: откуда?")],
        [("мектеп", "школа")], ("Оқушы мектептен шықты.", "Ученик вышел из школы.")),
    ("мектептен", "en"): (
        "from school",
        "The ablative ending -тен marks the starting point of the movement: from where? Its т follows the voiceless п, and е matches the front vowels in мектеп.",
        [("мектеп", "school"), ("-тен", "ablative: from")],
        [("мектеп", "school")], ("Оқушы мектептен шықты.", "The student left the school.")),
    ("үйге", "ru"): (
        "домой",
        "Здесь -ге отмечает пункт назначения и отвечает на вопрос «куда?». В данном контексте естественный перевод — «домой», а не «дому».",
        [("үй", "дом"), ("-ге", "дательный падеж: куда?")], [("үй", "дом")],
        ("Ол үйге қайтты.", "Он вернулся домой.")),
    ("үйге", "en"): (
        "home (toward home)",
        "The dative ending -ге marks the destination. English uses the adverb ‘home’ here instead of ‘to home’.",
        [("үй", "home; house"), ("-ге", "dative: to, toward")], [("үй", "home; house")],
        ("Ол үйге қайтты.", "They returned home.")),
    ("келдім", "ru"): (
        "я пришёл / пришла",
        "Форма на -ді обозначает простое прошедшее время. Личное окончание -м указывает на говорящего; род в казахской форме не выражен.",
        [("кел", "приходить"), ("-ді", "прошедшее время"), ("-м", "1-е лицо единственного числа")],
        [("келу", "приходить")], ("Мен кеше келдім.", "Я пришёл / пришла вчера.")),
    ("келдім", "en"): (
        "I came",
        "The suffix -ді marks the simple past. The ending -м indicates a first-person singular subject, matching Мен (‘I’).",
        [("кел", "come"), ("-ді", "past tense"), ("-м", "first-person singular")],
        [("келу", "to come")], ("Мен кеше келдім.", "I came yesterday.")),
}


def lookup(selection: str, context: str, language: str) -> dict | None:
    clean = lambda s: " ".join(s.casefold().split()).rstrip(".!?")
    row = ROWS.get((selection.casefold(), language)) if clean(context) == clean(SENTENCE) else None
    if row is None:
        return None
    translation, grammar, morphology, vocabulary, (kazakh, example) = row
    return dict(source="demo", translation=translation, grammar=grammar,
                morphology=[dict(part=k, meaning=v) for k, v in morphology],
                vocabulary=[dict(word=k, meaning=v) for k, v in vocabulary],
                examples=[dict(kazakh=kazakh, translation=example)])
