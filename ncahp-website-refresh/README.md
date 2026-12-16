# NCAHP website refresh (draft)

Internal draft of the refreshed ncahp.org for CPS review. Open `index.html` to start.

## Pages

| File | Page |
| --- | --- |
| `index.html` | Home: Nathan announcement, news, focus areas, priorities, who we are, rural, videos, contact |
| `about.html` | About, leadership (Nathan Babcock, Taylor Griffin), guiding principles, members |
| `medicaid-101.html` | Medicaid 101 |
| `managed-medicaid.html` | Managed Medicaid results and the driveway story |
| `fraud-waste-abuse.html` | Fraud, waste and abuse |
| `news.html` | All news stories and videos |
| `sources.html` | Data and sources |

Shared styles are in `css/site.css` and shared scripts in `js/site.js`. `js/lenis.min.js` is the smooth-scroll library (MIT license).

## Adding a news clip

Copy one `<li>` block at the top of the news list in `index.html` and in `news.html`, then update the date, headline, outlet and link. The newest clip is highlighted automatically.

## Before this goes live

- Fonts: the draft uses Montserrat in place of Gotham. Swap in the licensed Gotham files the live site already uses.
- Home hero: replace the still photo with the existing sunrise video, using this photo as its poster.
- Driveway story (`managed-medicaid.html`): needs sign-off from the plan and the member's consent. The transplant cost line says "many times more" on purpose; confirm any specific figure before using it.
- Nathan's quote on the home page is trimmed from his press release quote; confirm he is comfortable with the shortened version.
- The "Who Medicaid serves" photos carry faint Adobe Stock watermarks, as they do on the live site. License them or replace them.
- The contact form is not connected in this draft.
