# Sorter Algorithms

This document defines the sorting algorithms used to order ranklist rows and compute rankings.

## Overview

The `sorter` field on the top-level [Ranklist](ranklist.md#ranklist) object specifies how rows are sorted.

When a sorter is defined, producers MUST ensure that the `rows` array is already sorted according to the specified algorithm. Consumers MAY rely on this ordering without re-sorting.

When no `sorter` is specified, the `rows` array order is producer-defined. Consumers MUST preserve the original order of `rows` as provided in the data. Any auto-sort features SHOULD be disabled.

## Sorter

**Type:** `SorterICPC | SorterScore`

The `algorithm` field determines which sorter type is in use.

| Algorithm Value | Sorter Type | Description |
|-----------------|-------------|-------------|
| `"ICPC"` | [SorterICPC](#sortericpc) | Configurable ICPC ranking and tie handling |
| `"score"` | [SorterScore](#sorterscore) | Score-based sorting |

Implementations that encounter an unknown `algorithm` value SHOULD ignore the sorter and preserve the original row order.

---

## SorterICPC

The ICPC sorter uses the same ordered criteria for sorting and for ties in all rank series.

```json
{
  "algorithm": "ICPC",
  "config": {
    "penalty": [20, "min"]
  }
}
```

| Field | Type | Required | Default | Description |
|-------|------|----------|---------|-------------|
| `algorithm` | `"ICPC"` | Yes | — | Algorithm identifier |
| `config` | `object` | Yes | — | Algorithm configuration |

### Config Fields

| Field | Type | Required | Default | Description |
|-------|------|----------|---------|-------------|
| `penalty` | [TimeDuration](data-types.md#timeduration) | No | `[20, "min"]` | Penalty time added per extra try before the first accepted solution |
| `noPenaltyResults` | `array<`[SolutionResultFull](ranklist.md#solutionresultfull) `\| null>` | No | `["FB", "AC", "?", "NOUT", "CE", "UKE", null]` | Solution results that do NOT incur penalty. Values MUST be from the [SolutionResultFull](ranklist.md#solutionresultfull) enumeration or `null` |
| `timePrecision` | [TimeUnit](data-types.md#timeunit) | No | — | Time unit precision for penalty calculation |
| `timeRounding` | `string` | No | `"floor"` | Rounding method for time precision conversion |
| `rankingTimePrecision` | [TimeUnit](data-types.md#timeunit) | No | — | Comparison unit for both total penalty and last effective acceptance |
| `rankingTimeRounding` | `string` | No | `"floor"` | Round each selected time key independently, only when a ranking unit is set |
| `sortCriteria` | `string[]` | No | See below | Ordered criteria for sorting and determining ties, added in 0.4.0 |

### Sorting Order

The ranklist's `version` determines the default when `sortCriteria` is omitted. For 0.4.0 and later, the default is `["scoreValue.desc", "scoreTime.asc", "lastAccepted.asc"]`. Earlier versions default to `["scoreValue.desc", "scoreTime.asc"]`. An explicit list MUST contain one or more distinct entries from the following table. The first entry has the highest priority. Compare entries in order and stop at the first difference.

The JSON Schema intentionally omits a fixed `default` for this field. Consumers should resolve the criteria from the ranklist version before sorting. For example, an explicit `["scoreTime.asc"]` compares only total penalty, even in a Normal series.

| Criterion | Value | Order |
|---|---|---|
| `scoreValue.desc` | `score.value` | Higher first |
| `scoreTime.asc` | `score.time` after optional ranking precision conversion, or zero if absent | Lower first |
| `lastAccepted.asc` | Latest effective acceptance after optional ranking precision conversion | Earlier first |

For each problem whose confirmed result is `AC` or `FB`, use the first such submission in the chronological history. If that entry is unavailable, use the accepted status time. Skip missing times, repeated accepts and frozen results (`?`). Take the latest of those submission times before applying ranking precision. Wrong-attempt penalties and per-problem scoring precision do not enter this comparison. If there are no known accepted times, use zero.

Only users equal on every selected criterion tie. Ties preserve input order and share a rank, with the next rank advancing by the group size (e.g. `1, 1, 3`). Apply this rule within each series' eligible population. The `noTied` option affects segment assignment only.

### Penalty Time Calculation

For each problem that a user has solved (result is `"FB"` or `"AC"`), the penalty time is calculated as:

```
problem_penalty = acceptance_time + (extra_tries × penalty_per_try)
```

Where:

- `acceptance_time` is the time of the accepted submission (from [RankProblemStatus.time](ranklist.md#rankproblemstatus) or the accepted [Solution.time](ranklist.md#solution)).
- `extra_tries` is the number of submissions with results that are NOT in the `noPenaltyResults` list, made before the first accepted submission.
- `penalty_per_try` is the value from `config.penalty` (default: 20 minutes).

The **total penalty time** is the sum of `problem_penalty` for all solved problems.

Unsolved problems do not contribute to the total penalty time.

> **Note:** The `tries` field in [RankProblemStatus](ranklist.md#rankproblemstatus) counts effective submissions only (excluding those matching `noPenaltyResults`, except the accepted one). Therefore, for a solved problem, `extra_tries` equals `tries - 1`. However, when the `solutions` array is available, implementations SHOULD use it directly to determine which submissions incur penalty, as it provides complete submission history including non-effective submissions.

### No-Penalty Results

The `noPenaltyResults` array specifies which solution results do NOT count as penalty-incurring tries. By default:

- `"FB"` — First Blood (accepted)
- `"AC"` — Accepted
- `"?"` — Frozen (result unknown)
- `"NOUT"` — No Output
- `"CE"` — Compilation Error
- `"UKE"` — Unknown Error
- `null` — No submission

Any submission whose result appears in this list is excluded from the penalty try count.

### Time Precision

ICPC scoring and ranking use separate precision settings. Apply scoring precision before summing penalties and ranking precision when comparing rows.

```
Step 1: Time Conversion (if timePrecision is set)
   For each solved problem:
     a. Convert acceptance_time to timePrecision unit, applying timeRounding
     b. Convert config.penalty to timePrecision unit (exact conversion, no rounding)

Step 2: Penalty Calculation
   For each solved problem:
     problem_penalty = converted_acceptance_time + (extra_tries × converted_penalty_per_try)
   total_penalty = sum of all problem_penalty values
   (This is the "display penalty" stored in RankScore.time)

Step 3: Ranking Conversion (if rankingTimePrecision is set)
   ranking_penalty = round(convert(total_penalty, rankingTimePrecision), rankingTimeRounding)
   ranking_last = round(convert(last_effective_acceptance, rankingTimePrecision), rankingTimeRounding)
   Keep the unconverted values for display.

Step 4: Sorting
   Compare the configured criteria. Use ranking_penalty for scoreTime.asc
   and ranking_last for lastAccepted.asc. Skip keys absent from sortCriteria.
   All selected values must be equal for a tie.
```

#### `timePrecision` and `timeRounding`

These fields control the time unit conversion applied to individual submission times **before** penalty calculation.

When `timePrecision` is specified:
- Each submission's acceptance time is converted to the target unit using `timeRounding` (default: `"floor"`). Each time value is rounded independently.
- The `config.penalty` TimeDuration is converted to the same target unit using **exact arithmetic** (no rounding). For example, `[20, "min"]` converts to `[1200, "s"]` exactly.

For example, if raw submission times are in seconds (`"s"`) and `timePrecision` is `"min"`:
- A submission at `[125, "s"]` (125 seconds) becomes `[2, "min"]` with `"floor"` rounding, or `[3, "min"]` with `"ceil"` rounding.

When `timePrecision` is absent, all calculations use the raw time values at their original precision with **no rounding applied**. Implementations MUST convert all time values to a common unit using exact arithmetic before performing additions. Producers SHOULD ensure that submission times and `config.penalty` use compatible units.

#### `rankingTimePrecision` and `rankingTimeRounding`

Introduced in 0.3.7 for total penalty, these options also govern the last effective acceptance from 0.4.0.

When `rankingTimePrecision` is set, implementations MUST independently convert each selected time key to that unit and then apply `rankingTimeRounding`. The supported methods are `floor` (default), `ceil` and `round` (nearest integer, half toward positive infinity). Use the same keys for ordering and rank equality. Without a ranking unit, compare the original values and ignore `rankingTimeRounding`.

This conversion MUST preserve the stored score, submission times and status summaries. `timePrecision` and `timeRounding` affect only the per-problem time used to calculate the penalty. Earlier SRK versions default to two criteria, so only total penalty participates in that time comparison.

For example, two teams solve the same number of problems with identical penalties. Their last effective acceptances are `0:28:47.567` and `0:28:49.143`. At full precision the earlier team wins. With `rankingTimePrecision: "min"` and `floor`, both compare as 28 minutes and share a rank. At 28 and 29 minutes the teams still rank separately.

### Penalty Calculation Example

Given the following configuration and data:

**Config:**
```json
{
  "algorithm": "ICPC",
  "config": {
    "penalty": [20, "min"]
  }
}
```

**User's problem statuses:**

| Problem | Result | Time | Tries |
|---------|--------|------|-------|
| A | AC | 79 min | 1 |
| B | AC | 150 min | 3 |
| C | RJ | — | 5 |

**Calculation:**

- Problem A: `79 + (0 × 20) = 79` minutes (1 try, 0 extra penalty tries)
- Problem B: `150 + (2 × 20) = 190` minutes (3 tries, 2 extra penalty tries before AC)
- Problem C: Not solved, no penalty contribution

**Total:** Solved = 2, Penalty = 79 + 190 = **269 minutes**

---

## SorterScore

The score sorter compares stored scores, including partial scores. By default, higher totals rank first and equal totals tie. The following example breaks ties by total time.

```json
{
  "algorithm": "score",
  "config": {
    "sortCriteria": ["scoreValue.desc", "scoreTime.asc"]
  }
}
```

| Field | Type | Required | Default | Description |
|-------|------|----------|---------|-------------|
| `algorithm` | `"score"` | Yes | — | Algorithm identifier |
| `config` | `object` | Yes | — | Use `{}` for the default order. Consumers SHOULD ignore unknown properties. |

### Config Fields

| Field | Type | Required | Default | Description |
|-------|------|----------|---------|-------------|
| `sortCriteria` | `string[]` | No | `["scoreValue.desc"]` | Ordered criteria for sorting and ties, added in 0.4.1 |

An explicit list MUST contain one or more distinct entries from `scoreValue.desc` (higher `score.value` first) and `scoreTime.asc` (lower `score.time` first). Compare them in the given order. Within each series, users MUST share a rank exactly when all selected values are equal. Preserve input order within ties and advance the next rank by the size of the group.

Compare the supplied [RankScore](ranklist.md#rankscore) time at its original precision, using zero when absent. The score sorter MUST NOT recalculate scores or penalties from problem statuses or use the last acceptance time.
