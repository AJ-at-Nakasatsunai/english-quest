import sys
import os
from pypdf import PdfReader

base = r"c:\Users\nakachu12\Dropbox\english_webpage_maker\english-learning-site\materials\2nen_level_grammar"
files = [
    os.path.join(base, "rei7_2_p02-07_RL_Q.pdf"),
    os.path.join(base, "rei7_2_p08-15_L1_Q.pdf"),
    os.path.join(base, "rei7_2_p16-23_L2_Q.pdf"),
    os.path.join(base, "rei7_2_p24-31_L3_Q.pdf")
]

out = ""
for f in files:
    try:
        reader = PdfReader(f)
        out += f"\n{'='*50}\nFILE: {f}\n{'='*50}\n"
        for page in reader.pages:
            out += page.extract_text() + "\n"
    except Exception as e:
        out += f"Error reading {f}: {e}\n"

with open("pdf_text_grammar.txt", "w", encoding="utf-8") as file:
    file.write(out)

print("Done")
