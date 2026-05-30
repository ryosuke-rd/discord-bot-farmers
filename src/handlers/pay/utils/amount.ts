/**
 * 全角数字、カンマ、"円"などの記号が含まれた文字列を、純粋な数値(number)に変換する
 */
export const parseAmount = (text: string) => {
  if (!text) return null;

  // 1. 全角数字と全角マイナスを半角に変換
  let cleaned = text.replace(/[０-９ー−－]/g, (s) => {
    // 全角マイナス系の記号なら半角の "-" に
    if ("ー−－".includes(s)) return "-";
    // 数字なら半角に
    return String.fromCharCode(s.charCodeAt(0) - 0xfee0);
  });

  // 2. カンマや「円」など、数字とマイナス記号以外をすべて除去
  // ※ 先頭以外のマイナスも消してしまうので、ハイフンと数字以外を掃除
  cleaned = cleaned.replace(/[^0-9-]/g, "");

  // 3. 数値に変換
  const result = parseInt(cleaned, 10);

  return isNaN(result) ? null : result;
};

/**
 * 数字（または数字の文字列）を "1,000円" 形式の文字列に変換する
 */
export const formatToAmount = (input: number | string | null): string => {
  if (input === null) return "0円";
  // 1. 入力が文字列なら、まず純粋な数値に変換する（前述の parseAmount を利用）
  let amount: number;

  if (typeof input === "string") {
    amount = parseAmount(input) ?? 0;
  } else {
    amount = input;
  }
  // 3. 3桁カンマ区切りにして "円" をつける
  return `${amount.toLocaleString()}円`;
};
