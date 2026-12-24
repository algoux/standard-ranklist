/*! *****************************************************************************
Copyright (c) algoUX. All rights reserved. 

***************************************************************************** */

export type Type = 'general';
export type Version = '0.4.1';

//#region common

/**
 * ISO8601 String.
 * @example
 * '2019-01-01T00:00:00Z'
 * '2019-01-01T08:00:00+08:00'
 * '2019-01-01T00:00:00.000Z'
 */
export type DatetimeISOString = string;

/** Time unit. */
export type TimeUnit = 'ns' | 'us' | 'ms' | 's' | 'm' | /** alias for 'm' */ 'min' | 'h' | 'd';

/**
 * Time duration string in the format `[-]H:MM:SS[.fraction]`.
 * Hours are required. The optional fraction contains 1 to 9 digits.
 * Prefer 3, 6 or 9 digits for milliseconds, microseconds or nanoseconds respectively.
 * Pad with trailing zeros as needed, e.g. `0:00:00.100` for 100 ms.
 * @example
 * '0:05:04' (5 minutes and 4 seconds)
 * '10:07:21' (10h 7m 21s, with second precision)
 * '2:00:00.042' (2h 0m 0s 42ms, with millisecond precision)
 * '0:00:00.123400' (123ms 400us, with microsecond precision)
 * '0:00:01.123456789' (1s 123ms 456us 789ns, with nanosecond precision)
 * '-0:14:50' (-14m 50s, negative duration)
 * @since 0.4.0
 */
export type TimeDurationString = string;

/**
 * Time duration.
 * @example
 * [25, 'ms'] // 25ms
 * [2, 's'] // 2s
 * [60, 's'] // 1m
 */
export type TimeDuration = [number, TimeUnit] | TimeDurationString;

/**
 * i18n string set.
 * @example
 * { "en-US": 'English', "zh-CN": '中文', fallback: 'English' }
 */
export type I18NStringSet = {
  /** The fallback string if renderer cannot determine the language to use. */
  fallback: string;
  /** The key is the IETF BCP 47 language tag, and the value is the string for this language tag. */
  [key: string]: string;
};

/**
 * Text (i18n supported).
 */
export type Text = string | I18NStringSet;

/** URL. */
export type Link = string;

/**
 * Link with title.
 * @example
 * { link: 'https://icpc.baylor.edu/', title: 'ICPC Home Page' }
 */
export interface LinkWithTitle {
  link: Link;
  title: Text;
}

/**
 * Relative path.
 * It's relative to bundled root.
 * @example
 * 'assets/image.png'
 */
export type RelativePath = string;

/**
 * Base64 Data URL string.
 * @example
 * 'data:image/png;base64,...'
 */
export type DataURLBase64 = string;

/** Image. */
export type Image = Link | RelativePath | DataURLBase64;

/** Image with link. */
export interface ImageWithLink {
  image: Image;
  link: Link;
}

/**
 * Color HEX.
 * @example
 * '#FFFFFF'
 */
export type ColorHEX = string;

/**
 * Color RGB.
 * @example
 * 'rgb(255, 255, 255)'
 */
export type ColorRGB = string;

/**
 * Color RGBA.
 * @example
 * 'rgba(255, 255, 255, 0.75)'
 */
export type ColorRGBA = string;

/** General color format. */
export type Color = ColorHEX | ColorRGB | ColorRGBA;

/** Theme color. If only one color (for light theme) provided, the color for dark theme will be same as the light. */
export type ThemeColor =
  | Color
  | {
      light: Color;
      dark: Color;
    };

export interface Style {
  /**
   * Text color.
   * @defaultValue Determined by renderer.
   */
  textColor?: ThemeColor;

  /**
   * Background color.
   * @defaultValue Determined by renderer.
   */
  backgroundColor?: ThemeColor;
}

/**
 * Contributor field. The email and url are optional.
 * @example
 * 'bLue <mail@example.com> (https://example.com/)'
 */
export type Contributor = string;

//#endregion common

//#region ranklist
export type FilterableUserFields = 'id' | 'name' | 'organization';

export type GroupableUserFields = 'id' | 'name' | 'organization';


export interface ExternalUser {
  /** Username. */
  name: Text;

  /**
   * Role.
   * @defaultValue Ignored by renderer.
   * @example
   * 'teamMember'
   * 'captain'
   * 'coach'
   */
  role?: string;

  /**
   * User avatar.
   * @defaultValue Ignored by renderer.
   */
  avatar?: Image;

  /**
   * The link to view user.
   * @defaultValue Ignored by renderer.
   */
  link?: string;
}

export interface User {
  /** Unique ID for each user. */
  id: string;

  /** Username. */
  name: Text;

  /**
   * Determines whether the user is official. If it's false, the user's rank will not be calculated in ranklist.
   * @defaultValue true
   */
  official?: boolean;

  /**
   * User avatar.
   * @defaultValue Ignored by renderer.
   */
  avatar?: Image;

  /**
   * User photo.
   * @defaultValue Ignored by renderer.
   */
  photo?: Image;

  /**
   * Organization.
   * @defaultValue Ignored by renderer.
   */
  organization?: Text;

  /**
   * On-site location.
   * @defaultValue Ignored by renderer.
   */
  location?: string;

  /**
   * Team members.
   * @defaultValue []
   */
  teamMembers?: ExternalUser[];

  /**
   * Marker ID for this user.
   * @defaultValue Ignored by renderer.
   * @deprecated Use `markers` instead.
   */
  marker?: string;

  /**
   * Marker IDs to which the user belongs.
   * @defaultValue Ignored by renderer.
   * @since 0.3.6
   */
  markers?: string[];
}

export interface ProblemStatistics {
  /** The number of accepted solutions totally. */
  accepted: number;

  /** The number of submitted solutions totally. */
  submitted: number;
}

export interface Problem {
  /**
   * Problem title.
   * @defaultValue Ignored by renderer.
   */
  title?: Text;

  /**
   * Specifies an alias for problem.
   * @defaultValue Determined by renderer.
   * @example
   * 'A'
   * 'B'
   * '1-1'
   */
  alias?: string;

  /**
   * The link to view problem.
   * @defaultValue Ignored by renderer.
   */
  link?: Link;

  /** Problem statistics. */
  statistics?: ProblemStatistics;

  /**
   * Custom style on ranklist table header.
   * @defaultValue Determined by renderer.
   */
  style?: Style;
}

/**
 * Solution result lite preset.
 * 'FB' means "First Blood", the first to solve.
 * 'AC' means accepted.
 * 'RJ' means rejected.
 * '?' means the result is frozen.
 * null means no solutions submitted yet.
 */
export type SolutionResultLite = 'FB' | 'AC' | 'RJ' | '?' | null;

/**
 * Solution result full preset.
 * 'WA' means "Wrong Answer".
 * 'PE' means "Presentation Error".
 * 'TLE' means "Time Limit Exceeded".
 * 'MLE' means "Memory Limit Exceeded".
 * 'OLE' means "Output Limit Exceeded".
 * 'IDLE' means "Idleness limit exceeded".
 * 'RTE' means "Runtime Error".
 * 'NOUT' means "No Output".
 * 'CE' means "Compilation error".
 * 'UKE' means "Unknown Error".
 */
export type SolutionResultFull =
  | SolutionResultLite
  | 'WA'
  | 'PE'
  | 'TLE'
  | 'MLE'
  | 'OLE'
  | 'IDLE'
  | 'RTE'
  | 'NOUT'
  | 'CE'
  | 'UKE';

/** Solution result custom (allows any string). */
export type SolutionResultCustom = string;

export interface Solution {
  /** Result. */
  result: Exclude<SolutionResultFull, null> | SolutionResultCustom;

  /**
   * The score.
   * @defaultValue Ignored by renderer.
   */
  score?: number;

  /** Submission time. */
  time: TimeDuration;

  /**
   * The link to view solution.
   * @defaultValue Ignored by renderer.
   */
  link?: Link;
}

export interface Contest {
  /** Contest title. */
  title: Text;

  /** Start time. */
  startAt: DatetimeISOString;

  /** Contest duration. */
  duration: TimeDuration;

  /**
   * Ranklist frozen duration.
   * @defaultValue [0, 's']
   */
  frozenDuration?: TimeDuration;

  /** Banner image. */
  banner?: Image | ImageWithLink;

  /**
   * Reference links of contest.
   * @defaultValue Ignored by renderer.
   */
  refLinks?: LinkWithTitle[];
}

/** Rank series segment style preset. The style value will be determined by renderer. */
export type RankSeriesSegmentStylePreset =
  | 'gold'
  | 'silver'
  | 'bronze'
  | 'iron';

export interface RankSeriesSegment {
  /**
   * Segment title.
   * @defaultValue Ignored by renderer.
   */
  title?: string;

  /**
   * Custom style on ranklist table body.
   * @defaultValue Determined by renderer.
   */
  style?: Style | RankSeriesSegmentStylePreset;
}

/**
 * Rank eligible users in row order using the sorter's tie rules.
 */
export interface RankSeriesRulePresetNormal {
  preset: 'Normal';
  options?: {
    /**
     * Whether to include official users only.
     * @defaultValue false
     */
    includeOfficialOnly?: boolean;
  };
}

/**
 * Keep the first eligible user in row order for each distinct field value.
 * Rank the retained users in that order using the sorter's tie rules.
 */
export interface RankSeriesRulePresetUniqByUserField {
  preset: 'UniqByUserField';
  options: {
    /**
     * Specify the field name of `user`.
     * @example 'organization'
     */
    field: GroupableUserFields;
    /**
     * Whether to include official users only.
     * @defaultValue false
     */
    includeOfficialOnly?: boolean;
  };
}

/**
 * A series preset which is used to generate rank by ICPC rules.
 * This preset will calculate rank by classic ICPC rules.
 */
export interface RankSeriesRulePresetICPC {
  preset: 'ICPC';
  options: {
    /**
     * Use ratio algorithm to calculate rank.
     * This algorithm will assign rank based on ratio.
     *
     * For example, if there are 240 users and the medal segment size are 10%, 20%, 30% of total user number,
     * then the rank of the first 24 users will win gold medal (the first segment),
     * the rank of the next 48 users will win silver medal (the second segment), and so on.
     *
     * Note that if multi algorithms specified, the segment will only be assigned if all algorithms are satisfied.
     */
    ratio?: {
      /**
       * The ratio size of each segment.
       * @example [0.1, 0.2, 0.3]
       */
      value: number[];

      /**
       * The rounding method.
       *
       * For example, if their are 248 users and the ratio values are 10%, 20%, 30%,
       * then there should be 24.8 users assigned the first segment.
       * If the rounding method is 'ceil', actually the first 25 users will be assigned the first segment.
       * If the rounding method is 'floor', actually the first 24 users will be assigned the first segment.
       * If the rounding method is 'round', actually the first 25 users will be assigned the first segment.
       * @defaultValue 'ceil'
       */
      rounding?: 'floor' | 'ceil' | 'round';

      /**
       * Specify how to count the denominator (total user number).
       * If the value is 'all', the denominator will be the total user number.
       * If the value is 'submitted', the denominator will be number of users which have submitted at least one solution.
       * If the value is 'scored', the denominator will be number of users which have greater than zero score.
       * @defaultValue 'all'
       */
      denominator?: 'all' | 'submitted' | 'scored';

      /**
       * Whether force no tied for rank segments calculation.
       * For example, if the tied ranks are [1, 1, 3, 4] and the option is true, the ranks will be fixed to [1, 2, 3, 4] then calculate.
       * @defaultValue false
       */
      noTied?: boolean
    };

    /**
     * Use count algorithm to calculate rank.
     * This algorithm will assign rank based on fixed number, i.e. each segment will have the fixed size.
     */
    count?: {
      /**
       * The fixed size of each segment.
       * @example [24, 48, 72]
       */
      value: number[];

      /**
       * Whether force no tied for rank segments calculation.
       * For example, if the tied ranks are [1, 1, 3, 4] and the option is true, the ranks will be fixed to [1, 2, 3, 4] then calculate.
       * @defaultValue false
       */
      noTied?: boolean;
    };

    /**
     * Use filter to determine users to be included.
     * Only if the user matches all filter options, it will be included as denominator.
     */
    filter?: {
      byUserFields?: {
        /**
         * The field name of `user` to be filtered.
         * @example 'organization'
         */
        field: FilterableUserFields;

        /**
         * The field match rule (RegExp constructor string) of `user` to be filtered.
         * @example 'SDUT'
         */
        rule: string;
      }[];

      /**
       * The marker ID to filter users.
       * If specified, only users with this marker (exact match) will be included.
       * @since 0.3.9
       */
      byMarker?: string;
    },
  };
}

export type RankSeriesRulePreset =
  | RankSeriesRulePresetNormal
  | RankSeriesRulePresetUniqByUserField
  | RankSeriesRulePresetICPC;

export interface RankSeries {
  /**
   * Series title on ranklist table header.
   * @defaultValue Generated by renderer.
   */
  title?: string;

  /**
   * Series segments.
   * @defaultValue []
   */
  segments?: RankSeriesSegment[];

  /**
   * Calculation rule for this series.
   */
  rule?: RankSeriesRulePreset;
}

export interface RankScore {
  /** The total score value. */
  value: number;

  /** Time used totally. */
  time?: TimeDuration;
}

export interface RankProblemStatus {
  /** Latest confirmed result. */
  result: SolutionResultLite;

  /** The score. */
  score?: number;

  /** The time of result. */
  time?: TimeDuration;

  /**
   * The tries count.
   * For ICPC-style contests, this counts effective submissions up to and including
   * the first accepted solution. What constitutes an "effective" submission is determined
   * by the sorter's `noPenaltyResults` configuration — submissions whose results appear
   * in `noPenaltyResults` (except the accepted one itself) are not counted as effective tries.
   */
  tries?: number;

  /**
   * Solutions for this problem (sorted by submission time in ascending order).
   * May include all submissions regardless of result type.
   * This array is not limited to effective submissions only.
   * Without submission history, disable features that require it, such as submission replay.
   * For a confirmed AC or FB, lastAccepted can still use the problem's summary time.
   * @defaultValue []
   */
  solutions?: Solution[];
}

export interface RanklistRow {
  /** User info. */
  user: User;

  /** Score. */
  score: RankScore;

  /** Problem statuses. Each one corresponding to a problem. */
  statuses: RankProblemStatus[];
}

/** Marker style preset. The style value will be determined by renderer. */
export type MarkerStylePreset =
  | 'red'
  | 'orange'
  | 'yellow'
  | 'green'
  | 'blue'
  | 'purple'
  | 'pink';

/** Marker to mark the specified user. */
export interface Marker {
  /** Marker ID. */
  id: string;

  /** Marker label to display. */
  label: Text;

  /** Custom style for marker. */
  style: Style | MarkerStylePreset;
}

export interface SorterBase {}

export interface SorterICPCExtendedAlgorithmCCPC26 {
  algorithm: 'CCPC26';
  config: {
    /**
     * The accepted users threshold for problem reveal.
     * 
     * Multiple threshold conditions can be specified at the same time.
     * The problem will be revealed if any one of the conditions is satisfied.
     */
    problemRevealAcceptedThreshold: {
      /**
       * The number of accepted users threshold (greater than or equal to).
       * @example 50
       */
      count?: number;
      
      /**
       * The ratio of accepted users threshold (greater than or equal to).
       * @example 0.2
       */
      ratio?: number;

      /**
       * The rounding method for ratio calculation.
       * @defaultValue 'floor'
       */
      rounding?: 'floor' | 'ceil' | 'round';

      /**
       * Specify how to count the denominator (total user number) for ratio calculation.
       * If the value is 'all', the denominator will be the total user number.
       * If the value is 'submitted', the denominator will be number of users which have submitted at least one solution.
       * If the value is 'scored', the denominator will be number of users which have greater than zero score.
       * @defaultValue 'all'
       */
      denominator?: 'all' | 'submitted' | 'scored';

      /**
       * Whether to include official users only for count/ratio calculations.
       * @defaultValue false
       */
      includeOfficialOnly?: boolean;
    };
  };
}

export type SorterICPCExtendedAlgorithm = SorterICPCExtendedAlgorithmCCPC26;

/** Ranking criteria shared by the score and ICPC sorters. */
export type ScoreSortCriterion = 'scoreValue.desc' | 'scoreTime.asc';

export interface SorterICPC extends SorterBase {
  algorithm: 'ICPC';

  config: {
    /**
     * Penalty time per extra tries before the first accepted solution.
     * @defaultValue [20, 'min']
     */
    penalty?: TimeDuration;

    /**
     * No penalty solution result list.
     * @defaultValue ['FB', 'AC', '?', 'NOUT', 'CE', 'UKE', null]
     */
    noPenaltyResults?: SolutionResultFull[];

    /**
     * Time precision when calculating ranklist.
     * 
     * For example, if the time unit of raw statuses is 's' (second) and the target time unit is 'min' (minute),
     * then the time will be converted to minutes before calculating ranklist.
     * @defaultValue No converting, based on raw precision of statuses data
     */ 
    timePrecision?: TimeUnit;

    /**
     * The rounding method when converting time unit to specified time precision.
     * @defaultValue 'floor'
     */
    timeRounding?: 'floor' | 'ceil' | 'round';

    /**
     * Precision for comparing total penalty (`scoreTime`) and last effective acceptance (`lastAccepted`).
     * Convert and round each selected key independently.
     * This affects ordering and tied ranks only.
     * @defaultValue Compare both values at their original precision.
     * @since 0.3.7
     */ 
    rankingTimePrecision?: TimeUnit;

    /**
     * Rounding applied independently to each ranking key after conversion.
     * Ignored when `rankingTimePrecision` is absent.
     * @defaultValue 'floor'
     * @since 0.3.7
     */
    rankingTimeRounding?: 'floor' | 'ceil' | 'round';

    /**
     * Multi-level sort criteria for ICPC sorter.
     * The first criterion has the highest priority, and the last criterion has the lowest priority.
     * lastAccepted uses the latest first AC/FB across solved problems and then applies ranking precision,
     * while repeated ACs and frozen results do not count.
     *
     * If omitted, use the ranklist version to determine the default.
     * Before `0.4.0`, the equivalent default is `['scoreValue.desc', 'scoreTime.asc']`.
     * From `0.4.0` onward, the default is `['scoreValue.desc', 'scoreTime.asc', 'lastAccepted.asc']`.
     * @defaultValue ['scoreValue.desc', 'scoreTime.asc', 'lastAccepted.asc']
     * @since 0.4.0
     */
    sortCriteria?: Array<ScoreSortCriterion | 'lastAccepted.asc'>;

    /**
     * Extended algorithms for ICPC sorter.
     *
     * Once one or more algorithm object fields are specified, they take effect.
     * Multiple derived algorithms can be specified at the same time.
     * @since 0.3.14
     */
    extendedAlgorithms?: SorterICPCExtendedAlgorithm[];
  };
}

export interface SorterScore extends SorterBase {
  algorithm: 'score';

  config: {
    /**
     * Multi-level sort criteria for score sorter.
     * The first criterion has the highest priority, and the last criterion has the lowest priority.
     * @defaultValue ['scoreValue.desc']
     * @since 0.4.1
     */
    sortCriteria?: ScoreSortCriterion[];
  };
}

/** Sorter type. */
export type Sorter = SorterICPC | SorterScore;

export interface Ranklist {
  /** Ranklist type. */
  type: Type | string;

  /** Ranklist version for current type. */
  version: Version | string;

  /** Contest info. */
  contest: Contest;

  /** Problems info. */
  problems: Problem[];

  /** Rank series. */
  series: RankSeries[];

  /** Ranklist data. */
  rows: RanklistRow[];

  /**
   * Available markers.
   * @defaultValue []
   */
  markers?: Marker[];

  /** Sorter. If no sorter specified, any extra auto-sort feature will be disabled by renderer. */
  sorter?: Sorter;

  /** Contributors. */
  contributors?: Contributor[];

  /** Remarks of the ranklist. */
  remarks?: Text;

  /** Current time. Used for real-time ranklist. */
  _now?: DatetimeISOString;
}

//#endregion ranklist
