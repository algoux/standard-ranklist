# 排序算法

## Sorter 的作用

`sorter` 字段定义 ranklist 的排序算法。当指定了 sorter 时，可以根据算法对 `rows` 进行重排序并计算排名。这通常适用于根据完整提交记录动态计算排名的场景（如回放/时光机，或实时榜单的增量更新）。

如果不指定 `sorter`，通常渲染器会保持 `rows` 的原始顺序，并禁用重排序功能。

srk 目前定义了两种排序算法：

| 算法 | 适用场景 |
|------|---------|
| `"ICPC"` | ICPC 赛制，可配置排序和并列规则 |
| `"score"` | 分数赛制，可在同分时比较总用时 |

## ICPC 排序器

### 基本配置

```json
{
  "sorter": {
    "algorithm": "ICPC",
    "config": {}
  }
}
```

### sortCriteria

`sorter.config.sortCriteria` 同时决定行序和并列名次。第一项优先级最高，只有前面的条件都相同时才比较下一项。所有条件都相同才并列，例如 `1, 1, 3`。

从 0.4.0 起，默认按下表顺序比较。显式配置会替换整个默认列表，至少指定一项，且不能重复。

| 优先级 | 排序条件 | 比较方式 |
|---|---|---|
| 1 | `scoreValue.desc` | 解题数（`score.value`）多者在前 |
| 2 | `scoreTime.asc` | 总罚时（`score.time`）少者在前 |
| 3 | `lastAccepted.asc` | 末次有效通过时间早者在前 |

计算 `lastAccepted` 时，只考虑结果已确认为 AC 或 FB 的题目。每题只取首次 AC 或 FB 的时间，忽略重复通过和封榜结果（`?`）。缺少首次通过的提交时间时，使用该题的汇总时间。先取各题中最晚的时间，再应用排名精度。没有可用时间时按 0 处理。每题计分时的取整和错误提交罚时不参与这项比较。

默认值由榜单的 `version` 决定。0.4.0 之前的 ICPC 榜单默认只比较前两项。JSON Schema 不为 `sortCriteria` 设置固定的默认值，读取方应根据版本选择排序条件。升级后若要保留原有规则，请在 `sorter.config` 中加入以下字段，其余配置保持不变。

```json
{ "sortCriteria": ["scoreValue.desc", "scoreTime.asc"] }
```

### penalty

对于每道已解出的题目：

```
题目罚时 = 通过时间 + (额外错误次数 × 每次罚时)
```

- **通过时间**：AC 提交的时间（相对于比赛开始）
- **额外错误次数**：AC 之前的有效错误提交次数
- **每次罚时**：`config.penalty` 的值（默认 `[20, "min"]`）

**总罚时 = 所有已解出题目的罚时之和**（未解出的题目不计罚时）

#### 自定义罚时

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

#### 罚时计算示例

配置：`penalty: [20, "min"]`

| 题目 | 结果 | 通过时间 | tries | 罚时计算 |
|------|------|---------|-------|---------|
| A | AC | 79 min | 1 | 79 + 0×20 = **79** |
| B | AC | 150 min | 3 | 150 + 2×20 = **190** |
| C | RJ | — | 5 | 不计 |

**总计：** 解题 2 道，总罚时 79 + 190 = **269 分钟**

### noPenaltyResults

允许配置不计入有效提交的结果类型，从而影响罚时计算。默认不计有效提交的结果包括：

`["FB", "AC", "?", "NOUT", "CE", "UKE", null]`

例如，CE（编译错误）默认不计罚时。你可以自定义这个列表：

```json
{
  "config": {
    "noPenaltyResults": ["FB", "AC", "?", null]
  }
}
```

上面的配置会让 CE、NOUT、UKE 也计入罚时。

### 时间精度配置

#### timePrecision/timeRounding

这两个字段控制每道题的通过时间如何取整，再将结果计入总罚时。省略 `timePrecision` 时直接使用原始通过时间。

```json
{
  "config": {
    "timePrecision": "min",
    "timeRounding": "floor"
  }
}
```

以上面的配置为例，如果数据中的首次 AC 提交时间为 `[125, "s"]`，则先转换为 `[2, "min"]`，再和本题错误尝试罚时以及其他题目的罚时进行累加。

#### rankingTimePrecision/rankingTimeRounding

从 0.4.0 起，`rankingTimePrecision` 同时控制总罚时和最后有效通过时间的比较单位。对排序条件中启用的时间项分别换算，再按 `rankingTimeRounding` 取整。默认向下取整（`floor`），也可向上取整（`ceil`）或取最近整数（`round`，恰好一半时取较大整数）。未设置排名精度时保留原始精度，忽略排名取整设置。

```json
{
  "config": {
    "rankingTimePrecision": "min",
    "rankingTimeRounding": "floor"
  }
}
```

例如，两队解题数相同、总罚时同为 28 分钟，最后有效通过时间分别为 `0:28:47.567` 和 `0:28:49.143`。三级排序下，保留原始精度时前者领先。按上面的配置，两队的末次时间均按 28 分钟比较，名次并列。若末次时间跨分钟，仍会按先后排序。

排名转换只影响排序和并列判断，保留原始的总罚时、题目状态与提交时间。0.3.x 的默认两级排序仅使用总罚时这一项时间。

## Score 排序器

默认配置 `{}` 等价于 `{"sortCriteria": ["scoreValue.desc"]}`。按总分（`score.value`）降序排列，同分并列。

从 0.4.1 起，部分得分比赛若规定同分时总用时短者优先，可这样配置。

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

`sortCriteria` 只支持 `scoreValue.desc` 和 `scoreTime.asc`。显式列表至少包含一项，不能重复。各榜单按列表顺序比较，所有选中项都相同才并列。

上例中，两队同为 140 分，总用时 61 秒的队伍排在 62 秒的队伍之前。直接比较榜单提供的 `score.time`，保留原始精度，缺失时按 0 处理。排序不重算罚时，也不读取最后通过时间。

> 完整字段定义请参阅 [Sorter 规范](https://github.com/algoux/standard-ranklist/blob/master/specs/sorting.md)
