---
title: "Go live, and your Agent Operating Manual"
track: "business"
stage: "advanced-workshop"
order: 10
reading_time: "3 min"
summary: "The go-live decision at Level 2 with a rollback plan, the weekly routine, when (and when not) to raise autonomy, and the operating manual that keeps it all together."
---

## The go-live decision

Go live at **Level 2** (drafts for approval) only if:

- [ ] The test set passes: zero unsafe, at least 80% correct or acceptable.
- [ ] Two weeks of shadow mode with **zero unsafe actions**.
- [ ] The edit rate is stable or falling.
- [ ] The stop switch is tested and written on page 09.
- [ ] A **rollback plan** exists: what you'll do if it goes wrong (switch off, revert to the automation or manual process, tell affected customers).

If any box is empty, stay in shadow mode another week. That's a good decision.

## The weekly routine (after go-live)

- **Sample 10 actions** from the run log.
- **Check errors** and fix at the source.
- **Update** the Brain, Job Card or rules.
- **Re-run the test set** after any change to instructions or access.
- **Monthly:** review costs, time saved and the Customer-safe folder.

## Raising autonomy — carefully

Only consider Level 3 (acts and reports) when:

- the edit rate has been **very low for several weeks**,
- the action is **reversible** (labelling, creating a CRM task) — **never** sending to customers, money, promises or anything affecting a person significantly,
- you've added test cases for that action and they pass.

Most small businesses never need to go beyond Level 2 for customer-facing work — and that's fine. The time saving is in the drafting.

## The Agent Operating Manual

One document (keep it in your Brain folder, internal side) that holds everything:

```prompt
AGENT OPERATING MANUAL — [agent name]          Owner: [you]     Version: [n]     Live since: [date]

1. JOB CARD — [paste current version]
2. TOOLS AND ACCESS — each connector: read / change / never; which account
3. GUARDRAILS — approved actions, volume limits, office hours, stop switch (how to use it)
4. TEST SET — current version, last run date and score
5. REVIEW ROUTINE — weekly sample, monthly costs, who does it
6. INCIDENT STEPS — if it does something wrong:
   a) stop it (stop switch); b) contain (fix or recall drafts, check what was sent);
   c) if personal information was exposed, follow Brain page 10 (breach steps);
   d) record it in the run log; e) fix, add a test case, re-run the test set before restarting
7. POPIA RECORD — see Brain page 09: purpose, personal information, operators (s21), cross-border (s72), no solely automated decisions with significant effect (s71)
8. CHANGE LOG — date, what changed, why, test set result after the change
```

## Capstone self-check

- [ ] Test set passed: zero unsafe, at least 80% correct or acceptable.
- [ ] Two weeks of shadow-mode run log, with no unsafe actions.
- [ ] The Agent Operating Manual is complete.
- [ ] I can give a 10-minute demo: a live case, the metrics, and one failure with its fix.

> [!note] What your completion record means
> It's a record of your study. The academy does not certify any agent as safe or compliant. **The owner stays accountable.** *Education, not legal advice.*

## Where next?

- Keep the routine going — most problems show up in months 2–4.
- Add a second agent only when the first has run cleanly for a month.
- Want help? Done-for-you setup, monthly fix-it support and 1:1 sessions are available as [coaching](/coaching.html).

```quiz
? Which is NOT a go-live condition?
- Zero unsafe actions in shadow mode
- A tested stop switch
+ The agent sends replies without approval
- A rollback plan
> Go-live is at Level 2: drafts for approval.

? Which action could reasonably move to Level 3 first?
+ Labelling incoming emails
- Sending quotes to customers
- Approving refunds
> Only narrow, reversible actions — with evidence.

? What does the incident step "contain" mean?
+ Recall or fix drafts and check what was actually sent
- Delete the run log
- Ignore it if no one complains
> Stop it, contain it, follow breach steps if needed, record, fix, re-test.
```
