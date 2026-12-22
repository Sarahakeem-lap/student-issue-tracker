import pytest

from app.extract import extract_info, is_valid_national_id, mask_sensitive

VALID_ID = "29801011812345"


@pytest.mark.parametrize(
    "nid",
    [
        VALID_ID,
        "30501011812345",  # born in 2000s (starts with 3)
    ],
)
def test_valid_national_ids(nid):
    assert is_valid_national_id(nid)


@pytest.mark.parametrize(
    "nid",
    [
        "2980101181234",  # 13 digits
        "298010118123456",  # 15 digits
        "19801011812345",  # century digit must be 2 or 3
        "29815011812345",  # month 15 does not exist
        "29801010012345",  # unknown governorate code
        "35001011812345",  # birth date in the future
        "abcdefghijklmn",
    ],
)
def test_invalid_national_ids(nid):
    assert not is_valid_national_id(nid)


def test_extracts_id_and_ticket_code():
    info = extract_info(f"رقمي القومي {VALID_ID} والتذكرة tkt-123")
    assert info["national_id"] == VALID_ID
    assert info["national_id_valid"] is True
    assert info["ticket_code"] == "TKT-123"


def test_accepts_arabic_indic_digits():
    arabic = VALID_ID.translate(str.maketrans("0123456789", "٠١٢٣٤٥٦٧٨٩"))
    assert extract_info(arabic)["national_id"] == VALID_ID


def test_flags_a_found_but_invalid_id():
    info = extract_info("رقمي 29815011812345")
    assert info["national_id"] is None
    assert info["national_id_found_but_invalid"] is True


def test_ignores_numbers_that_are_not_14_digits():
    info = extract_info("رقم الهاتف 01012345678")
    assert info["national_id"] is None
    assert info["national_id_found_but_invalid"] is False


def test_mask_hides_the_national_id():
    masked = mask_sensitive(f"رقمي {VALID_ID} من فضلك")
    assert VALID_ID not in masked
    assert "[NATIONAL_ID]" in masked
