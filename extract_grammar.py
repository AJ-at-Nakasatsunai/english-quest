import sys
from pypdf import PdfReader

files = [
    "materials/2nen_level_grammar/rei7_2_p02-07_RL.pdf",
    "materials/2nen_level_grammar/rei7_2_p08-15_L1.pdf",
    "materials/2nen_level_grammar/rei7_2_p16-23_L2.pdf",
    "materials/2nen_level_grammar/rei7_2_p24-31_L3.pdf"
]

out = ""
for f in files:
    try:
        reader = PdfReader(f)
        out += f"\n{'='*50}\nFILE: {f}\n{'='*50}\n"
        for page in reader.pages:
            out += page.extract_text() + "\n"
    except Exception as e:
        out += f"Error: {e}\n"

with open("pdf_text_grammar.txt", "w", encoding="utf-8") as file:
    file.write(out)

print("Done")
