import json
import re

quiz_data_file = r"c:\Users\nakachu12\Dropbox\english_webpage_maker\english-learning-site\js\components\quiz-data.js"

with open(quiz_data_file, "r", encoding="utf-8") as f:
    content = f.read()

lesson3_data = """  "lesson-3-part1": [
    { "id": "l3_p1_l1_1", "level": 1, "type": "choice", "xp": 10, "question": "私は公園に行きたいです。", "en_prefix": "I", "en_suffix": "to the park.", "choices": ["want to go", "want go", "need to go", "going"], "answer": 0 },
    { "id": "l3_p1_l2_1", "level": 2, "type": "choice", "xp": 20, "question": "あなたはもっと英語を勉強する必要があります。", "en_prefix": "You", "en_suffix": "English more.", "choices": ["need to study", "study to need", "want to study", "trying to study"], "answer": 0 },
    { "id": "l3_p1_l3_1", "level": 3, "type": "scramble", "xp": 30, "question": "彼女はそのおばあさんを助けようとしました。", "words": ["She", "tried", "to", "help", "the", "old", "woman."], "answer": "She tried to help the old woman." },
    { "id": "l3_p1_l4_1", "level": 4, "type": "fill", "xp": 40, "question": "私は家まで歩きたくありません。", "en_prefix": "I", "en_suffix": "to my house.", "answer": "don't want to walk" },
    { "id": "l3_p1_l5_1", "level": 5, "type": "translate", "xp": 50, "question": "私たちは５時までに宿題を終える必要があります。", "answer": "We need to finish our homework by five." }
  ],
  "lesson-3-part2": [
    { "id": "l3_p2_l1_1", "level": 1, "type": "choice", "xp": 10, "question": "私はイヌを散歩させるために早く起きます。", "en_prefix": "I get up early", "en_suffix": "my dog.", "choices": ["to walk", "for walk", "walking", "walks"], "answer": 0 },
    { "id": "l3_p2_l2_1", "level": 2, "type": "choice", "xp": 20, "question": "カナは先生になるために一生懸命理科を勉強しています。", "en_prefix": "Kana studies science hard", "en_suffix": "a teacher.", "choices": ["to be", "wants to be", "to being", "be"], "answer": 0 },
    { "id": "l3_p2_l3_1", "level": 3, "type": "scramble", "xp": 30, "question": "ジョンは明日私に会いに来るでしょう。", "words": ["John", "will", "come", "to", "see", "me", "tomorrow."], "answer": "John will come to see me tomorrow." },
    { "id": "l3_p2_l4_1", "level": 4, "type": "fill", "xp": 40, "question": "兄は英語を勉強するためにアメリカに行くつもりです。", "en_prefix": "My brother will go to America", "en_suffix": "English.", "answer": "to study" },
    { "id": "l3_p2_l5_1", "level": 5, "type": "translate", "xp": 50, "question": "私はレポートを書くためにたくさんの本を読まなくてはなりません。", "answer": "I have to read many books to write a report." }
  ]
"""

match = re.search(r'("lesson-2-part3": \[.*?\n  \])', content, re.DOTALL)
if match:
    new_content = content[:match.end()] + ",\n" + lesson3_data + content[match.end():]
    with open(quiz_data_file, "w", encoding="utf-8") as f:
        f.write(new_content)
    print("Successfully updated quiz-data.js with Lesson 3")
else:
    print("Could not find lesson-2-part3 to inject data.")
