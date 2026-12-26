# Commodity trading-session estimates

The closed badge and the detail drawer use the same Tehran-displayed schedule.
Gold and silver spot prices, copper and WTI are approximated with CME Globex hours;
Brent uses the ICE Europe timetable. US Treasury yields (`bond2`, `bond10`, `bond30`)
use the cash bond session: weekdays 08:00–17:00 New York, with NYSE holidays and
the same early-close dates as US stocks. These are calendar-based indications, not
real-time exchange status or a confirmation from each quote provider.

Holiday exceptions are keyed by trade date: on a full closure, the previous
evening's scheduled session is not opened. The calendar includes Christmas
2026, New Year 2027 and early closure on 24 December 2026 (CME 13:45 New York;
ICE Brent 19:00 London), plus the 31 December 2026 ICE Brent early close
(20:00 London). The dates cover selected full closures in 2026–27, not every
holiday or unexpected halt. Review the exchange calendars before future
holiday periods and update the explicit exceptions as needed.

References:
- https://www.cmegroup.com/tools-information/holiday-calendar.html
- https://www.ice.com/holiday-hours
