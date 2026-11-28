from pathlib import Path
from PIL import Image
import numpy as np
from openpyxl import load_workbook

ROOT = Path(__file__).resolve().parents[2]

DATASET = ROOT / "FloodNet" / "FloodNet-Supervised_v1.0"

MASK_DIRS = {
    "train": DATASET / "train" / "train-label-img",
    "val": DATASET / "val" / "val-label-img",
    "test": DATASET / "test" / "test-label-img",
}

print("=" * 60)
print("FLOODNET MASK INSPECTION")
print("=" * 60)

for split, folder in MASK_DIRS.items():
    files = list(folder.glob("*"))

    print(f"\n{split.upper()}")

    if not files:
        print("No mask files found.")
        continue

    sample = files[0]

    with Image.open(sample) as image:
        mask = np.array(image)

    print("Sample:", sample.name)
    print("Shape:", mask.shape)
    print("Data type:", mask.dtype)
    print("Unique pixel values:", np.unique(mask))
    print("Unique value count:", len(np.unique(mask)))

print("\n" + "=" * 60)
print("OFFICIAL COLOR PALETTE")
print("=" * 60)

excel_file = (
    ROOT
    / "FloodNet"
    / "ColorMasks-FloodNetv1.0"
    / "ColorPalette-Values.xlsx"
)

if excel_file.exists():
    workbook = load_workbook(excel_file, data_only=True)

    print("Sheets:", workbook.sheetnames)

    for sheet in workbook.worksheets:
        print(f"\nSheet: {sheet.title}")

        for row in sheet.iter_rows(
            min_row=1,
            max_row=min(sheet.max_row, 20),
            values_only=True
        ):
            print(row)
else:
    print("Palette Excel file not found.")