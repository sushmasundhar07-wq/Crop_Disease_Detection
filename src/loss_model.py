
from dataclasses import dataclass


# ============================================================
# LOSS ESTIMATION RESULT
# ============================================================

@dataclass
class LossEstimate:
    yield_loss_percent: float
    yield_loss_quantity: float
    financial_loss: float


# ============================================================
# MVP SEVERITY-TO-LOSS ASSUMPTIONS
# ============================================================

# These are illustrative assumptions, NOT scientifically
# validated crop-specific yield-loss percentages.
SEVERITY_LOSS = {
    "Mild": 0.10,
    "Moderate": 0.25,
    "Severe": 0.40,
}


# ============================================================
# VALIDATION
# ============================================================

def validate_non_negative(value, field_name):
    try:
        value = float(value)
    except (TypeError, ValueError):
        raise ValueError(
            f"{field_name} must be a valid number."
        )

    if value < 0:
        raise ValueError(
            f"{field_name} cannot be negative."
        )

    return value


# ============================================================
# YIELD AND FINANCIAL LOSS ESTIMATION
# ============================================================

def estimate_loss(
    severity,
    field_area_acres,
    expected_yield_per_acre,
    crop_price_per_kg,
):
    """
    Estimate potential yield and financial loss.

    Parameters
    ----------
    severity : str
        Disease severity: Mild, Moderate, or Severe.

    field_area_acres : float
        Total field area in acres.

    expected_yield_per_acre : float
        Expected yield per acre in kilograms.

    crop_price_per_kg : float
        Crop selling price per kilogram in INR.

    Returns
    -------
    LossEstimate
        Estimated yield loss percentage,
        yield loss quantity, and financial loss.

    Note
    ----
    The severity-to-loss percentages are illustrative
    MVP assumptions, not validated agricultural data.
    """

    # --------------------------------------------------------
    # Validate severity
    # --------------------------------------------------------

    if not isinstance(severity, str):
        raise ValueError(
            "Severity must be a string."
        )

    severity = severity.strip().capitalize()

    if severity not in SEVERITY_LOSS:
        raise ValueError(
            f"Unknown severity: {severity}. "
            "Expected Mild, Moderate, or Severe."
        )

    # --------------------------------------------------------
    # Validate numerical inputs
    # --------------------------------------------------------

    field_area_acres = validate_non_negative(
        field_area_acres,
        "Field area"
    )

    expected_yield_per_acre = validate_non_negative(
        expected_yield_per_acre,
        "Expected yield per acre"
    )

    crop_price_per_kg = validate_non_negative(
        crop_price_per_kg,
        "Crop price per kg"
    )

    if field_area_acres == 0:
        raise ValueError(
            "Field area must be greater than zero."
        )

    # --------------------------------------------------------
    # Calculate total expected yield
    # --------------------------------------------------------

    total_expected_yield = (
        field_area_acres
        * expected_yield_per_acre
    )

    # --------------------------------------------------------
    # Calculate estimated yield loss
    # --------------------------------------------------------

    loss_rate = SEVERITY_LOSS[severity]

    yield_loss_quantity = (
        total_expected_yield
        * loss_rate
    )

    yield_loss_percent = loss_rate * 100

    # --------------------------------------------------------
    # Calculate estimated financial loss
    # --------------------------------------------------------

    financial_loss = (
        yield_loss_quantity
        * crop_price_per_kg
    )

    # --------------------------------------------------------
    # Return result
    # --------------------------------------------------------

    return LossEstimate(
        yield_loss_percent=round(
            yield_loss_percent,
            2
        ),

        yield_loss_quantity=round(
            yield_loss_quantity,
            2
        ),

        financial_loss=round(
            financial_loss,
            2
        ),
    )
