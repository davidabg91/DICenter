"""Fetch the Airbnb calendar feeds and write the reserved date ranges to availability.json.

The site reads that file instead of calling Airbnb from the browser, which Airbnb's
CORS policy does not allow. Only dates are kept: the feeds also carry reservation
links and phone digits that must not be published.
"""
import json
import re
import sys
import urllib.request
from datetime import date, datetime, timezone

FEEDS = {
    "apartment": "https://bg.airbnb.com/calendar/ical/871070368525746121.ics?t=83b1cd1c4f6b4d6cbfdab8f8397000c7",
    "garage": "https://bg.airbnb.com/calendar/ical/1210747322461877492.ics?t=9c1b50ca64cd4b7e9d08872cb9c54f00",
}
OUTPUT = "availability.json"


def iso(yyyymmdd):
    return f"{yyyymmdd[:4]}-{yyyymmdd[4:6]}-{yyyymmdd[6:]}"


def reserved_ranges(url):
    request = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
    with urllib.request.urlopen(request, timeout=30) as response:
        text = response.read().decode("utf-8")
    if "BEGIN:VCALENDAR" not in text:
        raise ValueError("response is not a calendar feed")
    ranges = []
    for event in text.split("BEGIN:VEVENT")[1:]:
        start = re.search(r"DTSTART;VALUE=DATE:(\d{8})", event)
        end = re.search(r"DTEND;VALUE=DATE:(\d{8})", event)
        if start and end and iso(end.group(1)) > date.today().isoformat():
            ranges.append([iso(start.group(1)), iso(end.group(1))])
    return sorted(ranges)


def main():
    # A failed feed aborts the run, so the last good file stays published.
    data = {name: reserved_ranges(url) for name, url in FEEDS.items()}
    data["checked"] = datetime.now(timezone.utc).date().isoformat()
    with open(OUTPUT, "w", encoding="utf-8", newline="\n") as handle:
        json.dump(data, handle, indent=2)
        handle.write("\n")
    print(json.dumps(data))


if __name__ == "__main__":
    sys.exit(main())
