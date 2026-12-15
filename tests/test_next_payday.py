"""Next-payday math (backend/lib/dates.py — consolidated in Phase 1, WS4)."""

from datetime import date, timedelta

from backend.lib.dates import next_payday


def test_none_last_pay_returns_none():
    assert next_payday(None, "monthly") is None


def test_weekly_advances_in_7_day_steps_to_future():
    last = (date.today() - timedelta(days=20)).isoformat()
    nxt = date.fromisoformat(next_payday(last, "weekly"))
    assert nxt > date.today()
    assert (nxt - date.fromisoformat(last)).days % 7 == 0


def test_biweekly_advances_in_14_day_steps():
    last = (date.today() - timedelta(days=40)).isoformat()
    nxt = date.fromisoformat(next_payday(last, "biweekly"))
    assert nxt > date.today()
    assert (nxt - date.fromisoformat(last)).days % 14 == 0


def test_semimonthly_uses_calendar_days_and_month_end():
    assert next_payday('2026-01-31', 'semimonthly', date(2026, 2, 16), 15, 31) == '2026-02-28'
    assert next_payday('2026-02-28', 'semimonthly', date(2026, 3, 1), 15, 31) == '2026-03-15'
    assert next_payday('2026-02-15', 'semimonthly', date(2026, 2, 16)) is None


def test_monthly_recovers_original_day_after_february():
    assert next_payday('2026-01-31', 'monthly', date(2026, 3, 1)) == '2026-03-31'


def test_payday_today_is_expected_until_recorded_received():
    assert next_payday('2026-06-06', 'biweekly', date(2026, 6, 20)) == '2026-06-20'
    assert next_payday('2026-06-20', 'biweekly', date(2026, 6, 20)) == '2026-07-04'


def test_monthly_year_rollover():
    # Dec -> Jan preserves day-of-month.
    assert next_payday("2020-12-15", "monthly", date(2020, 12, 16)) == "2021-01-15"


def test_annual_advances_by_year():
    assert next_payday("2020-03-20", "annual", date(2021, 3, 21)) == "2022-03-20"


def test_handles_iso_datetime_input():
    # last_pay_date may carry a time component.
    assert next_payday("2020-06-15T00:00:00", "monthly") is not None


def test_monthly_day_31_clamps_into_short_months():
    # Phase 1 fix for PHASE0-FINDINGS #8: a day-31 last_pay_date advancing into
    # a shorter month clamps to the last day instead of raising ValueError.
    assert next_payday("2020-01-31", "monthly", date(2020, 2, 1)) == "2020-02-29"


def test_annual_feb29_clamps():
    assert next_payday("2020-02-29", "annual", date(2021, 2, 1)) == "2021-02-28"
