import { CustomId } from "@/utils/custom-id";

const DAY_NAMES = ["日", "月", "火", "水", "木", "金", "土"];

export function getMonthWeeks(yearMonth: string): (string | null)[][] {
  const [year, month] = yearMonth.split("-").map(Number);
  const daysInMonth = new Date(year, month, 0).getDate();
  const firstDow = new Date(year, month - 1, 1).getDay();
  const startOffset = firstDow === 0 ? 6 : firstDow - 1;

  const flat: (string | null)[] = Array(startOffset).fill(null);
  for (let d = 1; d <= daysInMonth; d++) {
    flat.push(`${year}-${String(month).padStart(2, "0")}-${String(d).padStart(2, "0")}`);
  }
  while (flat.length % 7 !== 0) flat.push(null);

  const weeks: (string | null)[][] = [];
  for (let i = 0; i < flat.length; i += 7) weeks.push(flat.slice(i, i + 7));
  return weeks;
}

export function currentYearMonth(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
}

function shiftMonth(yearMonth: string, delta: number): string {
  const [year, month] = yearMonth.split("-").map(Number);
  const d = new Date(year, month - 1 + delta, 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

export function monthLabel(yearMonth: string): string {
  const [year, month] = yearMonth.split("-").map(Number);
  return `${year}年${month}月`;
}

function dayStyle(date: string): 1 | 2 | 4 {
  const dow = new Date(date + "T00:00:00").getDay();
  if (dow === 0) return 4;
  if (dow === 6) return 1;
  return 2;
}

function dayLabel(date: string, selected: boolean): string {
  const d = new Date(date + "T00:00:00");
  return `${selected ? "✓" : ""}${d.getDate()}(${DAY_NAMES[d.getDay()]})`;
}

function dateBtn(
  date: string,
  msg1Id: string,
  msg2Id: string,
  msg3Id: string,
  msg4Id: string,
  selected: boolean,
) {
  return {
    type: 2,
    label: dayLabel(date, selected),
    style: dayStyle(date),
    custom_id: CustomId.encode("sch-date", { date, msg1Id, msg2Id, msg3Id, msg4Id }),
  };
}

function weekRows(
  week: (string | null)[],
  msg1Id: string,
  msg2Id: string,
  msg3Id: string,
  msg4Id: string,
  selected: Set<string>,
) {
  const weekdays = week.slice(0, 5).filter(Boolean) as string[];
  const weekend = week.slice(5, 7).filter(Boolean) as string[];
  const rows = [];
  if (weekdays.length > 0)
    rows.push({ type: 1, components: weekdays.map((d) => dateBtn(d, msg1Id, msg2Id, msg3Id, msg4Id, selected.has(d))) });
  if (weekend.length > 0)
    rows.push({ type: 1, components: weekend.map((d) => dateBtn(d, msg1Id, msg2Id, msg3Id, msg4Id, selected.has(d))) });
  return rows;
}

export function buildNavRow(
  yearMonth: string,
  msg1Id: string,
  msg3Id: string,
  msg4Id: string,
) {
  return {
    type: 1,
    components: [
      {
        type: 2,
        label: "◀",
        style: 2,
        custom_id: CustomId.encode("sch-nav", { yearMonth: shiftMonth(yearMonth, -1), msg1Id, msg3Id, msg4Id }),
      },
      { type: 2, label: monthLabel(yearMonth), style: 2, custom_id: "nm", disabled: true },
      {
        type: 2,
        label: "▶",
        style: 2,
        custom_id: CustomId.encode("sch-nav", { yearMonth: shiftMonth(yearMonth, 1), msg1Id, msg3Id, msg4Id }),
      },
    ],
  };
}

export function buildMsg2Body(
  yearMonth: string,
  msg1Id: string,
  msg2Id: string,
  msg3Id: string,
  msg4Id: string,
  selected: Set<string>,
) {
  const weeks = getMonthWeeks(yearMonth);
  return {
    content: "ㅤ",
    components: [
      buildNavRow(yearMonth, msg1Id, msg3Id, msg4Id),
      ...weeks.slice(0, 2).flatMap((w) => weekRows(w, msg1Id, msg2Id, msg3Id, msg4Id, selected)),
    ],
  };
}

export function buildMsg3Body(
  yearMonth: string,
  msg1Id: string,
  msg2Id: string,
  msg3Id: string,
  msg4Id: string,
  selected: Set<string>,
) {
  const weeks = getMonthWeeks(yearMonth);
  const rows = weeks.slice(2, 4).flatMap((w) => weekRows(w, msg1Id, msg2Id, msg3Id, msg4Id, selected));
  return { content: "ㅤ", components: rows };
}

export function buildMsg4Body(
  yearMonth: string,
  msg1Id: string,
  msg2Id: string,
  msg3Id: string,
  msg4Id: string,
  selected: Set<string>,
) {
  const weeks = getMonthWeeks(yearMonth);
  const rows = weeks.slice(4, 6).flatMap((w) => weekRows(w, msg1Id, msg2Id, msg3Id, msg4Id, selected));
  return { content: "ㅤ", components: rows };
}

/**
 * msg1の「選択中：M/D(曜)、...」テキストから日付セットを復元する。
 * 曜日情報を使ってbaseYearの前後1年の範囲で年を特定する。
 */
export function parseSelectedDates(content: string, baseYear: number): Set<string> {
  const match = content.match(/選択中：([^\n]+)/);
  if (!match || match[1].trim() === "（なし）") return new Set();

  const selected = new Set<string>();
  for (const label of match[1].split("、")) {
    const m = label.trim().match(/^(\d{1,2})\/(\d{1,2})\(([日月火水木金土])\)$/);
    if (!m) continue;
    const month = parseInt(m[1]);
    const day = parseInt(m[2]);
    const targetDow = "日月火水木金土".indexOf(m[3]);

    for (const year of [baseYear - 1, baseYear, baseYear + 1]) {
      const d = new Date(year, month - 1, day);
      if (d.getFullYear() === year && d.getDate() === day && d.getDay() === targetDow) {
        selected.add(`${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`);
        break;
      }
    }
  }
  return selected;
}

export function buildMsg1Content(selected: Set<string>): string {
  const sorted = [...selected].sort();
  const labels = sorted.map((d) => {
    const dt = new Date(d + "T00:00:00");
    return `${dt.getMonth() + 1}/${dt.getDate()}(${DAY_NAMES[dt.getDay()]})`;
  });
  const displayLine = labels.length > 0 ? labels.join("、") : "（なし）";
  return `### 📅 日程決め投票\n選択中：${displayLine}`;
}

export function buildSubmitComponent(msg2Id: string, msg3Id: string, msg4Id: string) {
  return [
    {
      type: 1,
      components: [
        {
          type: 2,
          label: "投票開始",
          style: 3,
          custom_id: CustomId.encode("sch-submit", { msg2Id, msg3Id, msg4Id }),
        },
        {
          type: 2,
          label: "キャンセル",
          style: 4,
          custom_id: CustomId.encode("sch-cancel", { msg2Id, msg3Id, msg4Id }),
        },
      ],
    },
  ];
}
