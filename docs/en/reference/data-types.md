# Data Types

This page summarizes all basic data types in the srk specification for quick reference.

## Time-Related

### DatetimeISOString

Date-time string in ISO 8601 format.

```json
"2019-01-01T00:00:00Z"
"2019-01-01T08:00:00+08:00"
"2019-01-01T00:00:00.000Z"
```

### TimeUnit

Time unit enumeration:

| Value | Meaning |
|-------|---------|
| `"ns"` | Nanoseconds |
| `"us"` | Microseconds |
| `"ms"` | Milliseconds |
| `"s"` | Seconds |
| `"m"`, `"min"` | Minutes |
| `"h"` | Hours |
| `"d"` | Days |

### TimeDuration

Use a `[number, TimeUnit]` tuple or a [TimeDurationString](#timedurationstring). The tuple value must be finite. Fractions such as `[1.5, "h"]` are valid, though integers are preferable for precision.

Version 0.4.0 adds the units `ns`, `us` and `m`. The minute unit `m` and its alias `min` are interchangeable. Both `[5, "m"]` and `[5, "min"]` mean five minutes.

### TimeDurationString

Since 0.4.0, durations can also use `[-]H:MM:SS[.fraction]`. Include the hour field even when it is zero. Hours can exceed 23. Minutes and seconds each have two digits in the range 00–59. The optional fraction has 1–9 digits. A leading minus sign applies to the whole duration.

Prefer 3, 6 or 9 fractional digits for milliseconds, microseconds or nanoseconds respectively. Add trailing zeros as needed. For example, write 100 ms as `"0:00:00.100"`. The shorter `"0:00:00.1"` is also valid and has the same value.

| String | Duration |
|---|---|
| `"0:05:04"` | 5 minutes and 4 seconds |
| `"10:07:21"` | 10 hours, 7 minutes and 21 seconds |
| `"2:00:00.042"` | 2 hours and 42 milliseconds |
| `"0:00:00.123400"` | 123 milliseconds and 400 microseconds |
| `"0:00:01.123456789"` | 1 second, 123 milliseconds, 456 microseconds and 789 nanoseconds |
| `"-0:14:50"` | −890 seconds |

## Text & Internationalization

### Text

`string | I18NStringSet` — Supports plain text or multilingual text.

```json
"Plain text"
```

```json
{
  "fallback": "English",
  "en-US": "English",
  "zh-CN": "中文"
}
```

### I18NStringSet

Multilingual string set. The `fallback` field is required; other keys are IETF BCP 47 language tags.

## Links & Images

### Link

URL string. Absolute URLs are recommended.

```json
"https://example.com/"
```

### LinkWithTitle

Link with a title:

```json
{
  "link": "https://example.com/",
  "title": "Example"
}
```

### Image

Image source, supporting three forms:

| Form | Discrimination Rule | Example |
|------|---------------------|---------|
| URL | Contains `://` | `"https://example.com/img.png"` |
| Base64 Data URL | Starts with `data:` | `"data:image/png;base64,..."` |
| Relative path <Badge text="Alpha" type="warning" /> | Everything else | `"assets/photo.jpg"` |

### ImageWithLink

Clickable image:

```json
{
  "image": "https://example.com/banner.png",
  "link": "https://example.com/"
}
```

## Colors & Styles

### Color

General color, supporting three formats:

| Format | Example |
|--------|---------|
| HEX | `"#FFFFFF"` |
| RGB | `"rgb(255, 255, 255)"` |
| RGBA | `"rgba(255, 255, 255, 0.75)"` |

### ThemeColor

Light/dark theme adaptive color:

```json
"#FF5722"
```

```json
{
  "light": "#333333",
  "dark": "#CCCCCC"
}
```

### Style

Visual style object:

```json
{
  "textColor": "#333333",
  "backgroundColor": "#FFD700"
}
```

Both `textColor` and `backgroundColor` are ThemeColor types, supporting light/dark themes.

## Other Types

### Contributor

Contributor string, format: `name <email> (url)`, where email and url are optional:

```json
"bLue <mail@example.com> (https://example.com/)"
"Alice"
"Bob <bob@example.com>"
```

### Result Types

#### SolutionResultLite

Compact result set, used for `RankProblemStatus.result`:

| Value | Meaning |
|-------|---------|
| `"FB"` | First Blood |
| `"AC"` | Accepted |
| `"RJ"` | Rejected |
| `"?"` | Frozen |
| `null` | Not submitted |

#### SolutionResultFull

Full result set, used for `Solution.result` (includes all SolutionResultLite values):

| Value | Meaning |
|-------|---------|
| `"WA"` | Wrong Answer |
| `"PE"` | Presentation Error |
| `"TLE"` | Time Limit Exceeded |
| `"MLE"` | Memory Limit Exceeded |
| `"OLE"` | Output Limit Exceeded |
| `"IDLE"` | Idleness limit exceeded |
| `"RTE"` | Runtime Error |
| `"NOUT"` | No Output |
| `"CE"` | Compilation Error |
| `"UKE"` | Unknown Error |

Additionally, any string not in the predefined list is treated as a **custom result**.

> For complete definitions, see the [Data Types Spec](https://github.com/algoux/standard-ranklist/blob/master/specs/data-types.md), [Solution Result Spec](https://github.com/algoux/standard-ranklist/blob/master/specs/ranklist.md#solution-result-types)
