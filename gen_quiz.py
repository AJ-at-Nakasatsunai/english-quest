import re

f = open('js/components/quiz-data.js', 'r', encoding='utf-8')
c = f.read()
f.close()
keys = set(re.findall(r'"(lesson-[^"]+)":', c))
print(sorted(keys))
