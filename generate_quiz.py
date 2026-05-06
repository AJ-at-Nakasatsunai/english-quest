import json
import random

def generate_quizzes():
    data = {}

    # L1 Part 1: SVOO (give/show/teach/buy + 人 + モノ)
    svoo_vocab = [
        {"v_past": "gave", "v_pres": "gives", "v_base": "give", "j_past": "くれました/あげました", "j_pres": "くれます/あげます", "item": "a book", "j_item": "本"},
        {"v_past": "showed", "v_pres": "shows", "v_base": "show", "j_past": "見せました", "j_pres": "見せます", "item": "a picture", "j_item": "写真"},
        {"v_past": "taught", "v_pres": "teaches", "v_base": "teach", "j_past": "教えました", "j_pres": "教えます", "item": "English", "j_item": "英語"},
        {"v_past": "bought", "v_pres": "buys", "v_base": "buy", "j_past": "買いました", "j_pres": "買います", "item": "a bag", "j_item": "バッグ"}
    ]
    subjects = [("My father", "父は"), ("My mother", "母は"), ("He", "彼は"), ("She", "彼女は"), ("Mr. Smith", "スミス先生は")]
    persons = [("me", "私に"), ("him", "彼に"), ("her", "彼女に"), ("us", "私たちに")]

    l1_p1 = []
    
    # Level 1 (Choice - 5 questions)
    for i in range(5):
        s, js = random.choice(subjects)
        p, jp = random.choice(persons)
        v = random.choice(svoo_vocab)
        q = {
            "id": f"l1_p1_l1_{i}", "level": 1, "type": "choice", "xp": 10,
            "question": f"{js}{jp}{v['j_item']}を{v['j_past']}。",
            "en_prefix": s, "en_suffix": v['item'] + ".",
            "choices": [f"{v['v_past']} {p}", f"{v['v_base']} {p}", f"{p} {v['v_past']}", f"{v['v_past']} to {p}"],
            "answer": 0
        }
        l1_p1.append(q)
        
    # Level 2 (Choice 10 questions)
    for i in range(10):
        s, js = random.choice(subjects)
        p, jp = random.choice(persons)
        v = random.choice(svoo_vocab)
        q = {
            "id": f"l1_p1_l2_{i}", "level": 2, "type": "choice", "xp": 15,
            "question": f"{js}{jp}{v['j_item']}を{v['j_pres']}。",
            "en_prefix": s, "en_suffix": v['item'] + ".",
            "choices": [f"{v['v_pres']} {p}", f"{v['v_base']} {p}", f"{p} {v['v_pres']}", f"give {p}"],
            "answer": 0
        }
        l1_p1.append(q)

    # Level 3 (Scramble 5 questions)
    for i in range(5):
        s, js = random.choice(subjects)
        p, jp = random.choice(persons)
        v = random.choice(svoo_vocab)
        q = {
            "id": f"l1_p1_l3_{i}", "level": 3, "type": "scramble", "xp": 20,
            "question": f"{js}{jp}{v['j_item']}を{v['j_past']}。",
            "words": [s, v['v_past'], p, v['item'] + "."],
            "answer": f"{s} {v['v_past']} {p} {v['item']}."
        }
        l1_p1.append(q)

    # Level 4 (Fill 5 questions)
    for i in range(5):
        s, js = random.choice(subjects)
        p, jp = random.choice(persons)
        v = random.choice(svoo_vocab)
        q = {
            "id": f"l1_p1_l4_{i}", "level": 4, "type": "fill", "xp": 30,
            "question": f"{js}{jp}{v['j_item']}を{v['j_past']}。",
            "en_prefix": f"{s} {v['v_past']}", "en_suffix": f"{v['item']}.",
            "answer": p
        }
        l1_p1.append(q)

    # Level 5 (Translate 5 questions)
    for i in range(5):
        s, js = random.choice(subjects)
        p, jp = random.choice(persons)
        v = random.choice(svoo_vocab)
        q = {
            "id": f"l1_p1_l5_{i}", "level": 5, "type": "translate", "xp": 50,
            "question": f"{js}{jp}{v['j_item']}を{v['j_past']}。",
            "answer": f"{s} {v['v_past']} {p} {v['item']}."
        }
        l1_p1.append(q)

    data['lesson-1-part1'] = l1_p1


    # L1 Part 2: I think (that) ~
    think_vocab = [
        {"en": "he is kind", "ja": "彼は親切だ"},
        {"en": "it is interesting", "ja": "それは面白い"},
        {"en": "English is fun", "ja": "英語は楽しい"},
        {"en": "they are good dogs", "ja": "それらは良い犬だ"},
        {"en": "we can do it", "ja": "私たちはそれができる"}
    ]
    l1_p2 = []
    
    # L1
    for i in range(5):
        v = random.choice(think_vocab)
        l1_p2.append({
            "id": f"l1_p2_l1_{i}", "level": 1, "type": "choice", "xp": 10,
            "question": f"私は{v['ja']}と思います。",
            "en_prefix": "I", "en_suffix": f"{v['en']}.",
            "choices": ["think that", "know that", "think", "thought that"],
            "answer": 0
        })
    # L2
    for i in range(10):
        v = random.choice(think_vocab)
        l1_p2.append({
            "id": f"l1_p2_l2_{i}", "level": 2, "type": "choice", "xp": 15,
            "question": f"彼女は{v['ja']}と思っています。",
            "en_prefix": "She", "en_suffix": f"{v['en']}.",
            "choices": ["thinks that", "think that", "thought that", "is thinking"],
            "answer": 0
        })
    # L3
    for i in range(5):
        v = random.choice(think_vocab)
        l1_p2.append({
            "id": f"l1_p2_l3_{i}", "level": 3, "type": "scramble", "xp": 20,
            "question": f"私は{v['ja']}と思いました。",
            "words": ["I", "thought", "that", v['en'] + "."],
            "answer": f"I thought that {v['en']}."
        })
    # L4
    for i in range(5):
        v = random.choice(think_vocab)
        l1_p2.append({
            "id": f"l1_p2_l4_{i}", "level": 4, "type": "fill", "xp": 30,
            "question": f"私は{v['ja']}と思います。",
            "en_prefix": "I think", "en_suffix": f"{v['en']}.",
            "answer": "that"
        })
    # L5
    for i in range(5):
        v = random.choice(think_vocab)
        l1_p2.append({
            "id": f"l1_p2_l5_{i}", "level": 5, "type": "translate", "xp": 50,
            "question": f"私は{v['ja']}と思います。",
            "answer": f"I think that {v['en']}."
        })

    data['lesson-1-part2'] = l1_p2


    # Generate output
    js_content = "window.QuizData = " + json.dumps(data, ensure_ascii=False, indent=2) + ";\n"
    with open('c:/Users/nakachu12/.gemini/antigravity/scratch/english_webpage_maker/english-quest/js/quiz-data.js', 'w', encoding='utf-8') as f:
        f.write(js_content)
    print("Generated quiz data")

if __name__ == '__main__':
    generate_quizzes()
