import json
import re

quiz_data_file = r"c:\Users\nakachu12\Dropbox\english_webpage_maker\english-learning-site\js\components\quiz-data.js"

with open(quiz_data_file, "r", encoding="utf-8") as f:
    content = f.read()

lesson2_data = """  "lesson-2-part1": [
    { "id": "l2_p1_l1_1", "level": 1, "type": "choice", "xp": 10, "question": "私が少年のとき、アメリカに住んでいました。", "en_prefix": "", "en_suffix": "a boy, I lived in America.", "choices": ["When I was", "When I am", "If I was", "Because I am"], "answer": 0 },
    { "id": "l2_p1_l2_1", "level": 2, "type": "choice", "xp": 20, "question": "私たちがオーストラリアにいたとき、ジョンがこの写真をとりました。", "en_prefix": "My friend John took this photo", "en_suffix": "in Australia.", "choices": ["when we were", "when we are", "where we are", "that we were"], "answer": 0 },
    { "id": "l2_p1_l3_1", "level": 3, "type": "scramble", "xp": 30, "question": "太郎がお城に行ったとき、彼は10歳でした。", "words": ["Taro", "was", "ten", "years", "old", "when", "he", "went", "to", "the", "castle."], "answer": "Taro was ten years old when he went to the castle." },
    { "id": "l2_p1_l4_1", "level": 4, "type": "fill", "xp": 40, "question": "私が起きたとき、母は朝食を食べていました。", "en_prefix": "", "en_suffix": ", my mother was eating breakfast.", "answer": "When I got up" },
    { "id": "l2_p1_l5_1", "level": 5, "type": "translate", "xp": 50, "question": "私がそのチームに加わったとき、両親は幸せでした。", "answer": "My parents were happy when I joined the team." }
  ],
  "lesson-2-part2": [
    { "id": "l2_p2_l1_1", "level": 1, "type": "choice", "xp": 10, "question": "もしあなたが今おなかがすいているなら、このりんごを食べていいですよ。", "en_prefix": "You can eat this apple", "en_suffix": "you are hungry now.", "choices": ["if", "when", "because", "that"], "answer": 0 },
    { "id": "l2_p2_l2_1", "level": 2, "type": "choice", "xp": 20, "question": "雨が降っていたので、私は買いものに行きませんでした。", "en_prefix": "I didn't go shopping", "en_suffix": "it was rainy.", "choices": ["because", "if", "when", "although"], "answer": 0 },
    { "id": "l2_p2_l3_1", "level": 3, "type": "scramble", "xp": 30, "question": "私は教えることが好きなので、先生になりたいです。", "words": ["I", "want", "to", "be", "a", "teacher", "because", "I", "like", "teaching."], "answer": "I want to be a teacher because I like teaching." },
    { "id": "l2_p2_l4_1", "level": 4, "type": "fill", "xp": 40, "question": "もしあなたがその本を気に入れば、それを買ってあげましょう。", "en_prefix": "I will buy the book", "en_suffix": "it.", "answer": "if you like" },
    { "id": "l2_p2_l5_1", "level": 5, "type": "translate", "xp": 50, "question": "私はおなかがすいていたので、早めにお昼ごはんを食べました。", "answer": "Because I was hungry, I had lunch early." }
  ],
  "lesson-2-part3": [
    { "id": "l2_p3_l1_1", "level": 1, "type": "choice", "xp": 10, "question": "私は朝食を食べていました。", "en_prefix": "I", "en_suffix": "breakfast.", "choices": ["was eating", "am eating", "were eating", "eat"], "answer": 0 },
    { "id": "l2_p3_l2_1", "level": 2, "type": "choice", "xp": 20, "question": "彼らは昨晩テレビを見ていました。", "en_prefix": "They", "en_suffix": "TV last night.", "choices": ["were watching", "was watching", "are watching", "watched"], "answer": 0 },
    { "id": "l2_p3_l3_1", "level": 3, "type": "scramble", "xp": 30, "question": "そのときあなたは何をしていましたか。", "words": ["What", "were", "you", "doing", "at", "that", "time?"], "answer": "What were you doing at that time?" },
    { "id": "l2_p3_l4_1", "level": 4, "type": "fill", "xp": 40, "question": "私のイヌと私は公園を走っていました。", "en_prefix": "My dog and I", "en_suffix": "in the park.", "answer": "were running" },
    { "id": "l2_p3_l5_1", "level": 5, "type": "translate", "xp": 50, "question": "姉のジェーンは自分の部屋で音楽を聞いていました。", "answer": "My sister Jane was listening to music in her room." }
  ]
"""

match = re.search(r'("lesson-1-part2": \[.*?\n  \])', content, re.DOTALL)
if match:
    new_content = content[:match.end()] + ",\n" + lesson2_data + content[match.end():]
    with open(quiz_data_file, "w", encoding="utf-8") as f:
        f.write(new_content)
    print("Successfully updated quiz-data.js with Lesson 2")
else:
    print("Could not find lesson-1-part2 to inject data.")
