"""Experimental model groupings, without clinical severity interpretation."""


def assign_group(probability, configuration):
    if configuration is None:
        return None
    lower, upper = configuration["lower"], configuration["upper"]
    if not 0 <= lower < upper <= 1:
        raise ValueError("Invalid experimental grouping boundaries")
    if probability < lower:
        return "Low"
    if probability < upper:
        return "Moderate"
    return "High"

