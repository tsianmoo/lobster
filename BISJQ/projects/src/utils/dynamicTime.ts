/**
 * 动态时间计算工具
 * 支持相对时间范围的计算
 */

export interface DynamicTimePreset {
  label: string;
  value: string;
  description: string;
}

export const DYNAMIC_TIME_PRESETS: DynamicTimePreset[] = [
  { label: '今天', value: 'today', description: '今天 00:00 到 23:59' },
  { label: '昨天', value: 'yesterday', description: '昨天 00:00 到 23:59' },
  { label: '本周', value: 'thisWeek', description: '本周一 00:00 到 本周日 23:59' },
  { label: '上周', value: 'lastWeek', description: '上周一 00:00 到 上周日 23:59' },
  { label: '本月', value: 'thisMonth', description: '本月第一天 00:00 到 本月最后一天 23:59' },
  { label: '上月', value: 'lastMonth', description: '上月第一天 00:00 到 上月最后一天 23:59' },
  { label: '本季度', value: 'thisQuarter', description: '本季度第一天 00:00 到 本季度最后一天 23:59' },
  { label: '上季度', value: 'lastQuarter', description: '上季度第一天 00:00 到 上季度最后一天 23:59' },
  { label: '本年', value: 'thisYear', description: '本年第一天 00:00 到 本年最后一天 23:59' },
  { label: '去年', value: 'lastYear', description: '去年第一天 00:00 到 去年最后一天 23:59' },
  { label: '近7天', value: 'last7Days', description: '最近7天（含今天）' },
  { label: '近30天', value: 'last30Days', description: '最近30天（含今天）' },
  { label: '近90天', value: 'last90Days', description: '最近90天（含今天）' },
  { label: '月初至今', value: 'monthStartToToday', description: '本月第一天到今天' },
  { label: '季初至今', value: 'quarterStartToToday', description: '本季度第一天到今天' },
  { label: '年初至今', value: 'yearStartToToday', description: '本年第一天到今天' },
  { label: '自定义', value: 'custom', description: '自定义时间表达式' },
];

/**
 * 获取指定日期的开始时间（00:00:00.000）
 */
export function getStartOfDay(date: Date): Date {
  const result = new Date(date);
  result.setHours(0, 0, 0, 0);
  return result;
}

/**
 * 获取指定日期的结束时间（23:59:59.999）
 */
export function getEndOfDay(date: Date): Date {
  const result = new Date(date);
  result.setHours(23, 59, 59, 999);
  return result;
}

/**
 * 获取本周的开始日期（周一）
 */
export function getStartOfWeek(date: Date): Date {
  const result = new Date(date);
  const day = result.getDay();
  const diff = day === 0 ? 6 : day - 1; // 周日为0，需要回退6天
  result.setDate(result.getDate() - diff);
  return getStartOfDay(result);
}

/**
 * 获取本周的结束日期（周日）
 */
export function getEndOfWeek(date: Date): Date {
  const result = new Date(date);
  const day = result.getDay();
  const diff = day === 0 ? 0 : 7 - day; // 周日为0，不需要前进
  result.setDate(result.getDate() + diff);
  return getEndOfDay(result);
}

/**
 * 获取本月的第一天
 */
export function getStartOfMonth(date: Date): Date {
  const result = new Date(date);
  result.setDate(1);
  return getStartOfDay(result);
}

/**
 * 获取本月的最后一天
 */
export function getEndOfMonth(date: Date): Date {
  const result = new Date(date);
  result.setMonth(result.getMonth() + 1);
  result.setDate(0);
  return getEndOfDay(result);
}

/**
 * 获取本季度的第一天
 */
export function getStartOfQuarter(date: Date): Date {
  const result = new Date(date);
  const quarter = Math.floor(result.getMonth() / 3);
  result.setMonth(quarter * 3, 1);
  return getStartOfDay(result);
}

/**
 * 获取本季度的最后一天
 */
export function getEndOfQuarter(date: Date): Date {
  const result = new Date(date);
  const quarter = Math.floor(result.getMonth() / 3);
  result.setMonth(quarter * 3 + 3, 0);
  return getEndOfDay(result);
}

/**
 * 获取本年的第一天
 */
export function getStartOfYear(date: Date): Date {
  const result = new Date(date);
  result.setMonth(0, 1);
  return getStartOfDay(result);
}

/**
 * 获取本年的最后一天
 */
export function getEndOfYear(date: Date): Date {
  const result = new Date(date);
  result.setMonth(11, 31);
  return getEndOfDay(result);
}

/**
 * 根据预设计算时间范围
 */
export function calculateDynamicTimeRange(preset: string): { start: Date; end: Date } {
  const now = new Date();

  switch (preset) {
    case 'today':
      return {
        start: getStartOfDay(now),
        end: getEndOfDay(now),
      };

    case 'yesterday': {
      const yesterday = new Date(now);
      yesterday.setDate(yesterday.getDate() - 1);
      return {
        start: getStartOfDay(yesterday),
        end: getEndOfDay(yesterday),
      };
    }

    case 'thisWeek':
      return {
        start: getStartOfWeek(now),
        end: getEndOfWeek(now),
      };

    case 'lastWeek': {
      const lastWeek = new Date(now);
      lastWeek.setDate(lastWeek.getDate() - 7);
      return {
        start: getStartOfWeek(lastWeek),
        end: getEndOfWeek(lastWeek),
      };
    }

    case 'thisMonth':
      return {
        start: getStartOfMonth(now),
        end: getEndOfMonth(now),
      };

    case 'lastMonth': {
      const lastMonth = new Date(now);
      lastMonth.setMonth(lastMonth.getMonth() - 1);
      return {
        start: getStartOfMonth(lastMonth),
        end: getEndOfMonth(lastMonth),
      };
    }

    case 'thisQuarter':
      return {
        start: getStartOfQuarter(now),
        end: getEndOfQuarter(now),
      };

    case 'lastQuarter': {
      const lastQuarter = new Date(now);
      lastQuarter.setMonth(lastQuarter.getMonth() - 3);
      return {
        start: getStartOfQuarter(lastQuarter),
        end: getEndOfQuarter(lastQuarter),
      };
    }

    case 'thisYear':
      return {
        start: getStartOfYear(now),
        end: getEndOfYear(now),
      };

    case 'lastYear': {
      const lastYear = new Date(now);
      lastYear.setFullYear(lastYear.getFullYear() - 1);
      return {
        start: getStartOfYear(lastYear),
        end: getEndOfYear(lastYear),
      };
    }

    case 'last7Days': {
      const start = new Date(now);
      start.setDate(start.getDate() - 6);
      return {
        start: getStartOfDay(start),
        end: getEndOfDay(now),
      };
    }

    case 'last30Days': {
      const start = new Date(now);
      start.setDate(start.getDate() - 29);
      return {
        start: getStartOfDay(start),
        end: getEndOfDay(now),
      };
    }

    case 'last90Days': {
      const start = new Date(now);
      start.setDate(start.getDate() - 89);
      return {
        start: getStartOfDay(start),
        end: getEndOfDay(now),
      };
    }

    case 'monthStartToToday':
      return {
        start: getStartOfMonth(now),
        end: getEndOfDay(now),
      };

    case 'quarterStartToToday':
      return {
        start: getStartOfQuarter(now),
        end: getEndOfDay(now),
      };

    case 'yearStartToToday':
      return {
        start: getStartOfYear(now),
        end: getEndOfDay(now),
      };

    default:
      // 默认返回今天
      return {
        start: getStartOfDay(now),
        end: getEndOfDay(now),
      };
  }
}

/**
 * 解析自定义时间表达式
 * 支持的表达式格式：
 * - 相对偏移：当前月-1（上月）、当前月+1（下月）
 * - 特殊时间点：月第一天、月最后一天、季度第一天、季度最后一天、年第一天、年最后一天
 * - 组合表达式：月第一天-1月（上月第一天）
 */
export function parseCustomTimeExpression(expression: string, now: Date = new Date()): Date {
  const expr = expression.trim();
  
  // 处理特殊时间点
  if (expr === '今天' || expr === 'today') {
    return getStartOfDay(now);
  }
  if (expr === '昨天' || expr === 'yesterday') {
    const yesterday = new Date(now);
    yesterday.setDate(yesterday.getDate() - 1);
    return getStartOfDay(yesterday);
  }
  if (expr === '月第一天' || expr === 'monthStart') {
    return getStartOfMonth(now);
  }
  if (expr === '月最后一天' || expr === 'monthEnd') {
    return getEndOfMonth(now);
  }
  if (expr === '季度第一天' || expr === 'quarterStart') {
    return getStartOfQuarter(now);
  }
  if (expr === '季度最后一天' || expr === 'quarterEnd') {
    return getEndOfQuarter(now);
  }
  if (expr === '年第一天' || expr === 'yearStart') {
    return getStartOfYear(now);
  }
  if (expr === '年最后一天' || expr === 'yearEnd') {
    return getEndOfYear(now);
  }
  
  // 处理相对偏移表达式，如 "当前月-1"、"月第一天-1月"
  const offsetMatch = expr.match(/^(.+?)([+-])(\d+)([天日周月年])?$/);
  if (offsetMatch) {
    const [, base, operator, offset, unit] = offsetMatch;
    const offsetNum = parseInt(offset, 10);
    const sign = operator === '+' ? 1 : -1;
    
    let baseDate = now;
    
    // 解析基础时间
    if (base === '当前月' || base === 'month') {
      baseDate = getStartOfMonth(now);
    } else if (base === '当前季度' || base === 'quarter') {
      baseDate = getStartOfQuarter(now);
    } else if (base === '当前年' || base === 'year') {
      baseDate = getStartOfYear(now);
    } else if (base === '月第一天' || base === 'monthStart') {
      baseDate = getStartOfMonth(now);
    } else if (base === '季度第一天' || base === 'quarterStart') {
      baseDate = getStartOfQuarter(now);
    } else if (base === '年第一天' || base === 'yearStart') {
      baseDate = getStartOfYear(now);
    }
    
    const result = new Date(baseDate);
    
    // 应用偏移
    if (unit === '天' || unit === '日' || unit === 'day' || unit === 'days') {
      result.setDate(result.getDate() + sign * offsetNum);
    } else if (unit === '周' || unit === 'week' || unit === 'weeks') {
      result.setDate(result.getDate() + sign * offsetNum * 7);
    } else if (unit === '月' || unit === 'month' || unit === 'months') {
      result.setMonth(result.getMonth() + sign * offsetNum);
    } else if (unit === '年' || unit === 'year' || unit === 'years') {
      result.setFullYear(result.getFullYear() + sign * offsetNum);
    } else if (!unit) {
      // 没有单位时，默认按月偏移
      result.setMonth(result.getMonth() + sign * offsetNum);
    }
    
    return result;
  }
  
  // 无法解析时返回当前时间
  return now;
}

/**
 * 格式化日期为字符串
 */
export function formatDate(date: Date, format: string = 'YYYY-MM-DD'): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  const seconds = String(date.getSeconds()).padStart(2, '0');

  return format
    .replace('YYYY', String(year))
    .replace('MM', month)
    .replace('DD', day)
    .replace('HH', hours)
    .replace('mm', minutes)
    .replace('ss', seconds);
}
