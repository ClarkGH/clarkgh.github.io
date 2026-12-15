---
title: Recall Match
summary: Finds the U.S. safety recalls that match a part number or a car problem in plain words. Nuxt, MongoDB Vector Search and MCP, with its accuracy measured.
repo: https://github.com/ClarkGH/recall-match
stack: [Nuxt, TypeScript, MongoDB Vector Search, OpenAI API, MCP]
status: done
image: ../../assets/projects/recall-match.png
imageAlt: "A search for part number 17045-T5R-A00 on a 2018 Honda Accord, with one result: recall 20V314000, a fuel pump that may fail and stall the engine, tagged \"A recall covering your vehicle lists this part number\"."
order: 3
---

Pick your car, then type a part number or describe what's wrong, and it finds the matching government safety recalls. I built it on what I learned from [VectorRAGNuxt](/projects/vector-rag-nuxt/), to go further on two things: measuring how good the search is, and letting AI assistants use it safely.

- Part numbers or plain words. A part number is matched exactly. "Engine stalls on the highway" is matched by meaning.
- Honest about misses. No match never means a car has no recall, so every search points to [nhtsa.gov/recalls](https://www.nhtsa.gov/recalls) to check by VIN.
- A page that grades the search. Every test search and its score is on one page, so a change to the search gets measured, not guessed.
- Works inside AI assistants. Over MCP (Model Context Protocol), an assistant like Claude can run the same search, with a token and a daily limit.

## Status

Done. The search, the grading page and the MCP endpoint all work on my computer. On 18 test searches held back from tuning, it got 17 right: it found a correct recall, or correctly found nothing. AI helped draft the expected answers, and I checked every one. It isn't hosted, on purpose (see the trade-offs below).

## Trade-offs

- **You pick the car from a list.** Typing it all in one box would be quicker, but guessing the wrong car means showing the wrong recalls.
- **It can miss a recall.** Lower cut-offs would find more and also show more recalls that don't apply. I kept the middle ground, and every search tells you to check your VIN.
- **Every recall for your car gets compared.** Vector search usually takes a shortcut that can skip results. A car here has 53 entries at most, so the slower, exact way costs very little. Searching without picking a car would change that.
- **It isn't hosted.** A public copy means paying for and looking after cloud accounts for a portfolio project. The catch is that you can't try it here. The [hosting plan](https://github.com/ClarkGH/recall-match/blob/main/docs/hosting-plan.md) covers how it would run, and what I'd change at real scale.

## Technical details

- **The data.** NHTSA's recall file, cut to car recalls from 2015 to 2025: 9,801 campaigns. Each campaign is split by component, so a search lands on the part of the recall that matters, and text shared between campaigns is embedded once.
- **Part numbers.** Normalized for case, hyphens and spaces, so "17045-t5r-a00" and "5Q1 905 865" find the numbers as NHTSA wrote them. NHTSA lists parts for a whole campaign, not per vehicle, so the page says a recall "lists" your part number, never that it fits your car.
- **Search by meaning.** Plain-words searches are embedded with OpenAI and run through MongoDB Atlas Vector Search, filtered to your car. Results are labeled "strong" or "possible" instead of showing a raw score.
- **Measurement.** 45 labeled searches, split into a tuning set and a test set, with the rules for a win set before each run. Tuning the score cut-offs lost two correct finds on the test set, so the starting cut-offs stayed. The useful finding: ranking isn't the problem, since every problem search had a right or related recall in its top 3. The hard part is the cut-off, because the weakest right answer (0.653) scores below the strongest wrong one (0.673).
- **The MCP server.** Two read-only tools, `match_recalls` and `list_vehicles`, call the page's own search function, so the tool and the page can't disagree. Calls need a token (the server keeps only hashes), each token has its own limits, and plain-words searches share a daily budget with the page, because each one costs an OpenAI request. The tool tells the assistant that recall text is data, not instructions.
