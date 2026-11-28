
from pathlib import Path
from collections import Counter
import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parents[2]

DATASET = ROOT / "FloodNet" / "FloodNet-Supervised_v1.0"

MASK_DIRS = {
    "train": DATASET / "train" / "train-label-img",
    "val": DATASET / "val" / "val-label-img",
    "test": DATASET / "test" / "test-label-img",
}

CLASS_NAMES = {
    0: "background",
    1: "building-flooded",
    2: "building-non-flooded",
    3: "road-flooded",
    4: "road-non-flooded",
    5: "water",
    6: "tree",
    7: "vehicle",
    8: "pool",
    9: "grass",
}

print("=" * 70)
print("FLOODNET MASK CLASS ID VERIFICATION")
print("=" * 70)

for split, folder in MASK_DIRS.items():

    files = sorted(folder.glob("*"))

    class_pixel_counts = Counter()
    invalid_values = Counter()
    files_checked = 0

    print(f"\n{split.upper()}")

    for file in files:
        try:
            with Image.open(file) as image:
                mask = np.array(image)

            if mask.ndim != 2:
                print("Unexpected mask shape:", file.name, mask.shape)
                continue

            values, counts = np.unique(mask, return_counts=True)

            for value, count in zip(values, counts):
                value = int(value)
                count = int(count)

                if value in CLASS_NAMES:
                    class_pixel_counts[value] += count
                else:
                    invalid_values[value] += count

            files_checked += 1

        except Exception as error:
            print("Error:", file.name, error)

    print("Masks checked:", files_checked)

    print("\nClass pixel distribution:")

    for class_id, name in CLASS_NAMES.items():
        count = class_pixel_counts[class_id]

        print(
            f"ID {class_id:2} | "
            f"{name:20} | "
            f"{count:,} pixels"
        )

    print("\nClasses present:", [
        class_id
        for class_id, count in class_pixel_counts.items()
        if count > 0
    ])

    if invalid_values:
        print("\nUnexpected values:", dict(invalid_values))
    else:
        print("\nNo unexpected class values found.")

print("\nInspection complete.")
