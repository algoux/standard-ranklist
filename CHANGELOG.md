# CHANGELOG

## 0.4.1

- Feature: add optional `sortCriteria` to the `score` sorter to break ties by total time. Equal scores still tie by default

## 0.4.0

- Feature: add signed duration strings with up to nine fractional digits and add `ns`, `us` and `m` to tuple units
- Feature: add ICPC `sortCriteria` for both sorting and ties. By default, the last effective acceptance breaks equal scores and penalties from 0.4.0 onward
- Feature: apply `rankingTimePrecision` and `rankingTimeRounding` independently to total penalty and the last effective acceptance when ranking

## 0.3.14

- Feature: add `extendedAlgorithms` for ICPC sorter extended algorithms, which supported `CCPC26` algorithm

## 0.3.13

- Feature: add `ExternalUser.role` field
- Feature: add new `SolutionResultFull` enum value `IDLE` (Idleness limit exceeded)

## 0.3.12

- Feature: add `RelativePath` type for `Image` and rename `Base64` type to `DataURLBase64`

## 0.3.11

- Feature: add new user fields `photo` and `location`

## 0.3.10

- Chore: add JSON Schema `schema.json`

## 0.3.9

- Feature: add new `byMarker` filter option for `RankSeriesRulePresetICPC`
- Change: limit the user fields that can be filtered and grouped to `id`, `name` and `organization`

## 0.3.8

- Feature: add new denominator option `scored` for `RankSeriesRulePresetICPC`

## 0.3.7

- Feature: add `rankingTimePrecision` and `rankingTimeRounding` field for SorterICPC config

## 0.3.6

- Feature: add `markers` field for user and deprecate `marker` field

## 0.3.4

- Feature: support new sorter type `score`
- Feature: add new known solution result enum `NOUT` which means `No Output`

## 0.3.3

- Feature: add `filter` option for series preset `RankSeriesRulePresetICPC`
- Change: `contest.link` has been removed. Use `contest.refLinks` to declare all related external links

## 0.3.2

- Feature: add `remarks` field
- Feature: add ICPC sorter `sorter.config.timePrecision` and `sorter.config.timeRounding` for custom time precision and rounding

## 0.3.1

- Feature: add `noTied` sub options for series rule preset `ICPC`

## 0.3.0

- Feature: add `series[].rule` to describe the rule of the rank calculation, and removed `rows[].ranks`

## 0.2.4

- Feature: `User.id` is now required and must be string

## 0.2.3

- Feature: add `contributors` field

## 0.2.2

- Feature: add text i18n support
