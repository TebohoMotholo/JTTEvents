# JTT Events website

Website for JTT Events, an events and sound hire business in Phuthaditjhaba.

Live site: https://jttevents.netlify.app/

Plain HTML, CSS and JavaScript. There is no build step. Netlify serves the files as they are.

## Updating the site

| To change | Edit |
|---|---|
| Upcoming events | `content/events.json` |
| Booked sound hire dates | `content/booked-dates.json` |
| Sound hire prices | `js/booking.js`, plus the price tables in `index.html` and `services.html` |
| Colours and layout | `css/site.css` |

Dates use `YYYY-MM-DD`. Leave an event date empty (`""`) to show "Date to be confirmed". Past events disappear from the home page on their own.

Both content files can also be edited at `/admin/` if Netlify Identity and Git Gateway are turned on for the site.

This repo is public, so do not put customer names or phone numbers in it.

## Run it locally

```
python3 -m http.server 8000
```

Then open http://localhost:8000. Opening the HTML files directly will not load events or booked dates.

Booking requests are sent through Formspree.
