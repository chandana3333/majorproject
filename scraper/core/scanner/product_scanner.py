from pathlib import Path

try:
    import cv2
    from pyzbar.pyzbar import decode
except Exception:  # pragma: no cover
    cv2 = None
    decode = None


def scan_product(image_path: str | None = None, barcode: str | None = None):
    if barcode:
        return {"detected_barcode": barcode, "label": "Barcode provided manually"}

    if not image_path:
        return {"detected_barcode": None, "label": "No input provided"}

    if cv2 is None or decode is None:
        return {"detected_barcode": None, "label": "Install OpenCV and pyzbar to enable scanning"}

    path = Path(image_path)
    if not path.exists():
        return {"detected_barcode": None, "label": "Image path not found"}

    image = cv2.imread(str(path))
    codes = decode(image)
    if not codes:
        return {"detected_barcode": None, "label": "No barcode detected"}

    code = codes[0].data.decode("utf-8")
    return {"detected_barcode": code, "label": "Barcode detected successfully"}
