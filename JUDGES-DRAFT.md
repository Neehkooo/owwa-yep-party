# Judges Page

Built from `OWWA_2026_Judging_Criteria.docx` for the 2026 OWWA RWO Year-End
Get Together (A Promenade Night). The page is at `#/judges`, opened from a
button on the remote.

## Who uses it

- 3 judges are recommended. The names are typed in once, on the page.
- Each judge opens the page on their own phone or tablet, or the judges use
  one device one after the other.
- No login. The judge picks their name from a short list.

## Awards and weights

Each award has its own criteria. The maxima of one award add up to 100.

| Award | Criteria (points) |
|---|---|
| Prom King and Queen | Elegance 25 · Confidence and Stage Presence 25 · Poise and Grace 20 · Adherence to Theme 15 · Charisma and Overall Impact 15 |
| Best Dressed Duo (male and female, judged separately) | Style and Elegance 30 · Creativity and Originality 25 · Adherence to Theme 20 · Coordination and Styling 15 · Overall Presentation 10 |
| Best in Cotillion King and Queen | Grace and Poise 30 · Musicality and Timing 25 · Execution of Choreography 20 · Partner Coordination 15 · Stage Presence 10 |
| Star of the Night (one winner) | Charisma and Personality 30 · Confidence and Presence 25 · Participation and Engagement 20 · Elegance and Presentation 15 · Lasting Impression 10 |
| People's Choice (male and female) | Audience votes only |

## The four tabs

1. **Score** — pick the judge, the award, the group, then the candidate.
   Every criterion has a slider from 0 to its maximum, and the total shows
   as `n / 100`. All criteria must be moved before **Submit** turns on.
   A second score for the same judge and candidate replaces the first.
2. **Results** — per award and per group: rank, judges counted, average
   (mean of the judge totals) and each judge's total. The leader is marked
   and a tie shows "panel decides". Two downloads: a results summary, and
   every single score with the criterion detail.
3. **People's Choice** — one ballot per attendee: a name, one male vote,
   one female vote. A name cannot vote twice. The voting toggle opens and
   closes the ballots. The tally shows the counts, and the ballots download
   as a CSV file.
4. **Candidates & judges** — judge names and candidate names, one name per
   line, one box for each award group.

## Ties

The average decides. If the averages match, the highest weighted criterion
decides, then the next one. Prom King and Queen have two criteria at 25
points; the document says the committee must approve that tie-break order.
If the weighted criteria still match, the page marks the rows
"panel decides".

## Limits

- Names, scores and ballots stay in the browser of that device
  (`localStorage`). Two phones do not share one table.
- For the night: one device per judge, then merge the CSV files, or ask for
  a small shared table on a server.
- The page was not viewed in a browser yet. Please open it and check the
  layout on a phone.

## What still needs your choice

1. Final judge names, and how many judges.
2. Candidate names, or are they typed in on the night?
3. Should judges see the Results tab, or only the organiser?
4. One shared table for all judges, or separate devices and a CSV merge?
5. Who runs the People's Choice ballots — one device at the entrance, or
   many?
