
def estimate_spread_risk(
    severity,
    affected_area_percent,
    humidity_percent=70,
    nearby_infected_fields=0,
):
    """
    Estimate potential disease spread risk using an MVP scoring model.

    Args:
        severity: Mild / Moderate / Severe
        affected_area_percent: Estimated affected area (0-100)
        humidity_percent: Relative humidity (0-100)
        nearby_infected_fields: Number of nearby infected fields

    Returns:
        tuple:
            risk_score: Float between 0 and 100
            risk_level: Low / Medium / High

    Note:
        This is an illustrative heuristic model.
        It is not a scientifically validated disease forecasting model.
    """

    # Validate severity.
    if not isinstance(severity, str):
        raise ValueError("Severity must be a string.")

    severity = severity.strip().capitalize()

    severity_scores = {
        "Mild": 20,
        "Moderate": 50,
        "Severe": 80,
    }

    if severity not in severity_scores:
        raise ValueError(
            "Severity must be Mild, Moderate, or Severe."
        )

    # Validate numerical inputs.
    try:
        affected_area_percent = float(
            affected_area_percent
        )

        humidity_percent = float(
            humidity_percent
        )

        nearby_infected_fields = float(
            nearby_infected_fields
        )

    except (TypeError, ValueError):
        raise ValueError(
            "Risk model inputs must be numeric."
        )

    # Reject invalid ranges.
    if not 0 <= affected_area_percent <= 100:
        raise ValueError(
            "Affected area must be between 0 and 100."
        )

    if not 0 <= humidity_percent <= 100:
        raise ValueError(
            "Humidity must be between 0 and 100."
        )

    if (
        nearby_infected_fields < 0
        or not nearby_infected_fields.is_integer()
    ):
        raise ValueError(
            "Nearby infected fields must be a non-negative whole number."
        )

    # 1. Severity contribution.
    severity_score = severity_scores[severity]

    # 2. Affected area contribution.
    area_score = affected_area_percent

    # 3. Humidity contribution.
    humidity_score = humidity_percent

    # 4. Nearby infected fields contribution.
    nearby_score = min(
        nearby_infected_fields * 10,
        100
    )

    # Weighted risk calculation.
    risk_score = (
        severity_score * 0.40
        + area_score * 0.30
        + humidity_score * 0.15
        + nearby_score * 0.15
    )

    risk_score = round(
        max(0.0, min(risk_score, 100.0)),
        2
    )

    # Risk classification.
    if risk_score < 35:
        risk_level = "Low"

    elif risk_score < 65:
        risk_level = "Medium"

    else:
        risk_level = "High"

    return risk_score, risk_level
