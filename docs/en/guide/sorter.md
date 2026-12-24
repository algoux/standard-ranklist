# Sorting

## Role of the Sorter

The `sorter` field defines the sorting algorithm for the ranklist. When a sorter is specified, the `rows` can be re-sorted and rankings computed according to the algorithm. This is typically used in scenarios where rankings are dynamically computed from complete submission records (e.g., replay/time machine, or incremental updates for live ranklists).

If `sorter` is not specified, renderers typically preserve the original order of `rows` and disable re-sorting functionality.

srk currently defines two sorting algorithms:

| Algorithm | Use Case |
|-----------|----------|
| `"ICPC"` | ICPC with configurable sorting and ties |
| `"score"` | Score-based contests with an optional total-time tie-break |

## ICPC Sorter

### Basic Configuration

```json
{
  "sorter": {
    "algorithm": "ICPC",
    "config": {}
  }
}
```

### sortCriteria

`sorter.config.sortCriteria` controls both row order and tied ranks. The first criterion has the highest priority. Compare the next criterion only when the preceding values match. Users who match on every criterion share a rank, e.g. `1, 1, 3`.

SRK 0.4.0 uses the following order by default. An explicit list replaces the entire default and must contain at least one criterion, with no duplicates.

| Priority | Criterion | Comparison |
|---|---|---|
| 1 | `scoreValue.desc` | More solved problems (`score.value`) first |
| 2 | `scoreTime.asc` | Lower total penalty (`score.time`) first |
| 3 | `lastAccepted.asc` | Earlier last effective acceptance first |

To compute `lastAccepted`, take the first AC or FB for each problem with a confirmed AC or FB result. Ignore repeated accepts and frozen results (`?`). Use the problem's summary time if the first acceptance time is unavailable. Take the latest of those times, or zero when none are known, then apply ranking precision. Per-problem rounding and wrong-attempt penalties do not enter this comparison.

The ranklist's `version` determines the default. Versions before 0.4.0 use only the first two criteria. The JSON Schema leaves `sortCriteria` unset so consumers can select the appropriate default. To keep the earlier behavior when upgrading, add the following field to `sorter.config` and keep the other settings unchanged.

```json
{ "sortCriteria": ["scoreValue.desc", "scoreTime.asc"] }
```

### penalty

For each solved problem:

```
Problem penalty = Acceptance time + (extra wrong attempts × penalty per attempt)
```

- **Acceptance time**: Time of the AC submission (relative to contest start)
- **Extra wrong attempts**: Number of effective wrong submissions before AC
- **Penalty per attempt**: Value of `config.penalty` (default `[20, "min"]`)

**Total penalty = Sum of penalties for all solved problems** (unsolved problems do not contribute)

#### Custom Penalty

```json
{
  "sorter": {
    "algorithm": "ICPC",
    "config": {
      "penalty": [10, "min"]
    }
  }
}
```

#### Penalty Calculation Example

Configuration: `penalty: [20, "min"]`

| Problem | Result | Acceptance Time | tries | Penalty Calculation |
|---------|--------|----------------|-------|---------------------|
| A | AC | 79 min | 1 | 79 + 0×20 = **79** |
| B | AC | 150 min | 3 | 150 + 2×20 = **190** |
| C | RJ | — | 5 | Not counted |

**Total:** 2 problems solved, total penalty 79 + 190 = **269 minutes**

### noPenaltyResults

Configures result types that should not count as effective submissions, thereby affecting penalty calculation. The default results not counted as effective submissions are:

`["FB", "AC", "?", "NOUT", "CE", "UKE", null]`

For example, CE (Compilation Error) does not incur penalty by default. You can customize this list:

```json
{
  "config": {
    "noPenaltyResults": ["FB", "AC", "?", null]
  }
}
```

The configuration above makes CE, NOUT, and UKE also count toward penalty.

### Time Precision Configuration

#### timePrecision / timeRounding

These settings control how each problem's acceptance time is rounded before it contributes to the total penalty. Omit `timePrecision` to use the original times.

```json
{
  "config": {
    "timePrecision": "min",
    "timeRounding": "floor"
  }
}
```

Using the configuration above as an example, if a first AC submission time in the data is `[125, "s"]`, it is first converted to `[2, "min"]`, then accumulated with the problem's wrong attempt penalty and other problems' penalties.

#### rankingTimePrecision / rankingTimeRounding

From 0.4.0, `rankingTimePrecision` sets the comparison unit for both total penalty and last effective acceptance. Convert each selected key separately, then apply `rankingTimeRounding`. Choose `floor` (default), `ceil` or `round` (nearest integer, with halves rounded toward positive infinity). If the unit is omitted, comparison uses full precision and ignores the rounding option.

```json
{
  "config": {
    "rankingTimePrecision": "min",
    "rankingTimeRounding": "floor"
  }
}
```

Suppose two teams have equal solved counts and identical penalties of 28 minutes. Their last effective acceptances occur at `0:28:47.567` and `0:28:49.143`. With three criteria and full precision the earlier team leads. The configuration above compares both times as 28 minutes, so the teams tie. Different minutes still break the tie.

Ranking conversion preserves stored penalties, statuses and submission times. For 0.3.x defaults, total penalty is the only time key.

## Score Sorter

The default configuration `{}` is equivalent to `{"sortCriteria": ["scoreValue.desc"]}`. Higher total scores (`score.value`) rank first and equal scores tie.

Starting with 0.4.1, a partial-scoring contest can use the following configuration to favor the shorter total time when scores are equal.

```json
{
  "sorter": {
    "algorithm": "score",
    "config": {
      "sortCriteria": ["scoreValue.desc", "scoreTime.asc"]
    }
  }
}
```

The only supported criteria are `scoreValue.desc` and `scoreTime.asc`. An explicit list must contain at least one entry, with no duplicates. Each series compares the criteria in order and awards a tie only when all selected values match.

In this example, if two teams score 140 points, the team taking 61 seconds ranks ahead of the team taking 62 seconds. The sorter uses the stored `score.time` at full precision, treating a missing time as zero. It skips penalty calculations and ignores the last acceptance time.

> For complete field definitions, see the [Sorter Spec](https://github.com/algoux/standard-ranklist/blob/master/specs/sorting.md)
