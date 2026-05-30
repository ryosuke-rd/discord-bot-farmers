// src/utils/update-nav.ts
import { Props } from "@/types";
import { publicEnv } from "@/constants";
import { formatToAmount } from "@/handlers/pay/utils/amount";
import { CustomId } from "@/utils/custom-id";

export async function createNav(props: Props) {
  const { env, c } = props;
  const channelId = publicEnv.CHANNELS.PAY;

  const content =
    `💰 **現在の活動費状況**\n` +
    `合計　　：${formatToAmount(0)}\n` +
    `手続き中：+${formatToAmount(0)}、-${formatToAmount(0)}\n` +
    `手続き後：${formatToAmount(0)}\n` +
    `[資金報告のやり方](${publicEnv.MESSAGE.PAY})\nㅤ`;

  c.executionCtx.waitUntil(
    fetch(`https://discord.com/api/v10/channels/${channelId}/messages`, {
      method: "POST",
      headers: {
        Authorization: `Bot ${env.DISCORD_TOKEN}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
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
      }),
    }),
  );

  return c.json({
    type: 4,
    data: { content: "✅ 資金管理ナビを設置しました。", flags: 64 },
  });
}
