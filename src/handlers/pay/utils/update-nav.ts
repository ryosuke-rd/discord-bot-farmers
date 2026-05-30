// src/utils/update-nav.ts
import { Props } from "@/types";
import { formatToAmount } from "./amount";
import { publicEnv } from "@/constants";
import { CustomId } from "../../../utils/custom-id";

const getNavAmounts = (content: string) => {
  const getNum = (regex: RegExp) => {
    const match = content.match(regex);
    if (!match) return 0;
    // 数字以外の文字（カンマや「円」）を除去して数値化
    const cleaned = match[1].replace(/[^0-9-]/g, "");
    return parseInt(cleaned, 10) || 0;
  };

  return {
    // 「合計　　：」の後の数字を取得
    total: getNum(/合計　　：([\d,-]+)円/),
    // 「手続き中：+」の後の数字を取得
    plus: getNum(/手続き中：\+([\d,]+)円/),
    // 「、-」の後の数字を取得
    minus: getNum(/、-([\d,]+)円/),
  };
};

export async function updateNav(
  props: Props,
  {
    status,
    amount,
  }: {
    status: "start" | "confirm" | "cancel";
    amount: { plus: number; minus: number };
  },
) {
  const { env } = props;
  const channelId = publicEnv.CHANNELS.PAY;

  // 1. チャンネルの最新メッセージから古いナビを探す
  const resList = await fetch(
    `https://discord.com/api/v10/channels/${channelId}/messages?limit=20`,
    { headers: { Authorization: `Bot ${env.DISCORD_TOKEN}` } },
  );
  const messages = (await resList.json()) as any[];
  const oldNav = messages.find(
    (m) =>
      m.author.id === env.DISCORD_APPLICATION_ID &&
      m.content?.includes("💰 **現在の活動費状況**"),
  );

  // 2. 古いナビが見つかったら削除する
  if (oldNav && status === "start") {
    await fetch(
      `https://discord.com/api/v10/channels/${channelId}/messages/${oldNav.id}`,
      {
        method: "DELETE",
        headers: { Authorization: `Bot ${env.DISCORD_TOKEN}` },
      },
    );
  }

  let { total, plus, minus } = getNavAmounts(oldNav.content);
  switch (status) {
    case "start":
      plus += amount.plus;
      minus += amount.minus;
      break;
    case "confirm":
      plus -= amount.plus;
      minus -= amount.minus;
      total += amount.plus;
      total -= amount.minus;
      break;
    case "cancel":
      plus -= amount.plus;
      minus -= amount.minus;
      break;
  }
  const nextTotal = total + plus - minus;

  const content =
    `💰 **現在の活動費状況**\n` +
    `合計　　：${formatToAmount(total)}\n` +
    `手続き中：+${formatToAmount(plus)}、-${formatToAmount(minus)}\n` +
    `手続き後：${formatToAmount(nextTotal)}\n` +
    `[資金報告のやり方](${publicEnv.MESSAGE.PAY})\nㅤ`;

  // 3. 最新のナビゲーション内容を生成
  const navContent = {
    content,
    components: [
      {
        type: 1,
        components: [
          {
            type: 2,
            label: "サークルに入金",
            style: 1,
            custom_id: CustomId.encode("fm-pay-to-circle-modal", {}),
          },
          {
            type: 2,
            label: "サークルへ請求",
            style: 1,
            custom_id: CustomId.encode("fm-pay-from-circle-req-modal", {}),
          },
        ],
      },
    ],
  };
  if (status === "start")
    await new Promise((resolve) => setTimeout(resolve, 1500));
  // 4. 新しいメッセージとして一番下に投稿する
  // ※ WebhookのFollow-upではなく、通常のメッセージ投稿として送ります
  await fetch(
    `https://discord.com/api/v10/channels/${channelId}/messages` +
      (status === "start" ? "" : `/${oldNav.id}`),
    {
      method: status === "start" ? "POST" : "PATCH",
      headers: {
        Authorization: `Bot ${env.DISCORD_TOKEN}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(navContent),
    },
  );
}
