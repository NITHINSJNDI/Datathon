def compute_mom_trend(current_count: int, previous_count: int) -> float:
    """
    Calculates month-over-month (MoM) metric trends and percentage fluctuations safely.
    """
    if previous_count == 0:
        return 0.0
    fluctuation = ((current_count - previous_count) / previous_count) * 100
    return round(fluctuation, 2)

def generate_conditional_forecast(mom_fluctuation: float, current_volume: int) -> dict:
    """
    Conditional forecasting heuristics based on numerical spikes.
    """
    risk_level = "LOW"
    action = "Monitor standard deployment."
    
    # Heuristics evaluating numerical spikes (e.g., Q4 December surge in POCSO)
    if mom_fluctuation >= 15.0 and current_volume > 100:
        risk_level = "CRITICAL"
        action = "High surge detected. Immediate seasonal deployment recommended."
    elif mom_fluctuation >= 5.0 or current_volume > 50:
        risk_level = "ELEVATED"
        action = "Rising trend observed. Increase beat patrols."
        
    return {
        "calculated_risk_level": risk_level,
        "recommended_action": action,
        "spike_detected": mom_fluctuation >= 15.0
    }
