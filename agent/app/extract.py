import re
from datetime import date

# Students often type Arabic-Indic digits, so normalize them first.
DIGITS = str.maketrans("٠١٢٣٤٥٦٧٨٩", "0123456789")

NATIONAL_ID_RE = re.compile(r"(?<!\d)\d{14}(?!\d)")
TICKET_CODE_RE = re.compile(r"\bTKT-\d+\b", re.IGNORECASE)

GOVERNORATES = {
    "01", "02", "03", "04", "11", "12", "13", "14", "15", "16", "17", "18",
    "19", "21", "22", "23", "24", "25", "26", "27", "28", "29", "31", "32",
    "33", "34", "35", "88",
} #18 محاقظة البحيرة الخانة 8-9


def normalize_digits(text: str) -> str:
    return text.translate(DIGITS)


def is_valid_national_id(nid: str) -> bool:
    if not re.fullmatch(r"[23]\d{13}", nid):
        return False
    year = (1900 if nid[0] == "2" else 2000) + int(nid[1:3])
    try:
        birth = date(year, int(nid[3:5]), int(nid[5:7]))
    except ValueError:
        return False
    return birth <= date.today() and nid[7:9] in GOVERNORATES


def extract_info(text: str) -> dict:
    text = normalize_digits(text)
    candidates = NATIONAL_ID_RE.findall(text)
    valid = next((c for c in candidates if is_valid_national_id(c)), None)
    ticket = TICKET_CODE_RE.search(text)
    return {
        "national_id": valid,
        "national_id_valid": valid is not None,
        "national_id_found_but_invalid": bool(candidates) and valid is None,
        "ticket_code": ticket.group(0).upper() if ticket else None,
    }


def mask_sensitive(text: str) -> str:
    """Hide national IDs before the text is sent to the language model."""
    return NATIONAL_ID_RE.sub("[NATIONAL_ID]", normalize_digits(text))