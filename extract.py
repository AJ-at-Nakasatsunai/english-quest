import sys
from pathlib import Path
from pypdf import PdfReader

def extract_pdf(path):
    try:
        reader = PdfReader(path)
        text = ""
        for page in reader.pages:
            text += page.extract_text() + "\n"
        return text
    except Exception as e:
        return f"Error reading {path}: {e}"

files = [
    "materials/2nen_level_grammar/2nen_rl_rl-1.pdf",
    "materials/2nen_level_grammar/2nen_lesson1_l1-1.pdf",
    "materials/2nen_level_grammar/2nen_lesson2_l2-1.pdf",
    "materials/2nen_level_grammar/2nen_lesson3_l3-1.pdf",
    "materials/2nen_wp_sheet/2nen_rl_rl-1_2504.pdf",
    "materials/2nen_wp_sheet/2nen_lesson1_l1-1_2504.pdf",
    "materials/2nen_wp_sheet/2nen_lesson2_l2-1_2504.pdf",
    "materials/2nen_wp_sheet/2nen_lesson3_l3-1_2504.pdf"
]

out = ""
for f in files:
    out += f"\n{'='*50}\nFILE: {f}\n{'='*50}\n"
    out += extract_pdf(f)

with open("pdf_text.txt", "w", encoding="utf-8") as file:
    file.write(out)

print("Done")
