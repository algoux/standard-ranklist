# 数据类型速查

本页汇总 srk 规范中所有基础数据类型，供快速查阅。

## 时间相关

### DatetimeISOString

ISO 8601 格式的日期时间字符串。

```json
"2019-01-01T00:00:00Z"
"2019-01-01T08:00:00+08:00"
"2019-01-01T00:00:00.000Z"
```

### TimeUnit

时间单位枚举：

| 值 | 含义 |
|----|------|
| `"ns"` | 纳秒 |
| `"us"` | 微秒 |
| `"ms"` | 毫秒 |
| `"s"` | 秒 |
| `"m"`, `"min"` | 分钟 |
| `"h"` | 小时 |
| `"d"` | 天 |

### TimeDuration

时间段可用 `[数值, 单位]` 二元组或 [TimeDurationString](#timedurationstring) 字符串表示。二元组的数值必须是有限数，允许小数，如 `[1.5, "h"]`。为保证精度，建议使用整数。

0.4.0 新增 `ns`、`us` 和 `m` 三种单位写法。`min` 是 `m` 的别名，`[5, "m"]` 与 `[5, "min"]` 都表示 5 分钟。

### TimeDurationString

从 0.4.0 起，时间段也可写成 `[-]H:MM:SS[.小数]`。小时可以超过 23，即使为 0 也不能省略。分和秒各占两位，取值为 00–59。秒的小数部分可写 1–9 位，开头的负号作用于整个时间段。

建议毫秒、微秒、纳秒精度分别使用 3、6、9 位小数，位数不足时在末尾补零。例如，100 毫秒推荐写成 `"0:00:00.100"`，简写 `"0:00:00.1"` 也合法且等价。

| 字符串 | 表示的时间段 |
|---|---|
| `"0:05:04"` | 5 分 4 秒 |
| `"10:07:21"` | 10 小时 7 分 21 秒 |
| `"2:00:00.042"` | 2 小时 42 毫秒 |
| `"0:00:00.123400"` | 123 毫秒 400 微秒 |
| `"0:00:01.123456789"` | 1 秒 123 毫秒 456 微秒 789 纳秒 |
| `"-0:14:50"` | 负 14 分 50 秒，共 −890 秒 |

## 文本与国际化

### Text

`string | I18NStringSet` — 支持纯文本或多语言文本。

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

多语言字符串集合，`fallback` 字段必填，其他键为 IETF BCP 47 语言标签。

## 链接与图片

### Link

URL 字符串，建议使用绝对 URL。

```json
"https://example.com/"
```

### LinkWithTitle

带标题的链接：

```json
{
  "link": "https://example.com/",
  "title": "Example"
}
```

### Image

图片来源，支持三种形式：

| 形式 | 判断规则 | 示例 |
|------|---------|------|
| URL | 包含 `://` | `"https://example.com/img.png"` |
| Base64 Data URL | 以 `data:` 开头 | `"data:image/png;base64,..."` |
| 相对路径 <Badge text="Alpha" type="warning" /> | 其他情况 | `"assets/photo.jpg"` |

### ImageWithLink

可点击的图片：

```json
{
  "image": "https://example.com/banner.png",
  "link": "https://example.com/"
}
```

## 颜色与样式

### Color

通用颜色，支持三种格式：

| 格式 | 示例 |
|------|------|
| HEX | `"#FFFFFF"` |
| RGB | `"rgb(255, 255, 255)"` |
| RGBA | `"rgba(255, 255, 255, 0.75)"` |

### ThemeColor

亮暗主题适配颜色：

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

视觉样式对象：

```json
{
  "textColor": "#333333",
  "backgroundColor": "#FFD700"
}
```

`textColor` 和 `backgroundColor` 均为 ThemeColor 类型，支持亮暗主题。

## 其他类型

### Contributor

贡献者字符串，格式为 `name <email> (url)`，其中 email 和 url 可选：

```json
"bLue <mail@example.com> (https://example.com/)"
"Alice"
"Bob <bob@example.com>"
```

### 结果类型

#### SolutionResultLite

精简结果集，用于 `RankProblemStatus.result`：

| 值 | 含义 |
|----|------|
| `"FB"` | First Blood |
| `"AC"` | Accepted |
| `"RJ"` | Rejected |
| `"?"` | Frozen |
| `null` | 未提交 |

#### SolutionResultFull

完整结果集，用于 `Solution.result`（包含 SolutionResultLite 的所有值）：

| 值 | 含义 |
|----|------|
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

此外，任何不在预定义列表中的字符串都被视为**自定义结果**。

> 完整定义请参阅 [数据类型规范](https://github.com/algoux/standard-ranklist/blob/master/specs/data-types.md)、[Solution Result 规范](https://github.com/algoux/standard-ranklist/blob/master/specs/ranklist.md#solution-result-types)
