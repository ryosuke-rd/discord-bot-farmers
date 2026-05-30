// src/handlers/pay/from-circle-req.ts
import { color } from "@/constants";
import { Props } from "@/types";
import { CustomId } from "@/utils/custom-id";
import { getMembersWithRole } from "@/utils/get-member-with-role";
import { getModal } from "@/utils/modal";
import { formatToAmount, parseAmount } from "@/handlers/pay/utils/amount";
import { updateNav } from "@/handlers/pay/utils/update-nav";

function toShortFileName(originalName: string): string {
  // 1. 最後の "." の位置を探す
  const dotIndex = originalName.lastIndexOf(".");
  // 2. "." が見つからない場合はデフォルトで ".png" を付ける（念のため）
  if (dotIndex === -1) {
    return "a.png";
  }
  // 3. "." 以降を切り出す (例: ".jpg")
  const extension = originalName.slice(dotIndex);
  // 4. 先頭に "a" をくっつける
  return `a${extension}`;
}

// src/handlers/pay/from-circle-req.ts
export async function fmPayFromCircleReq(props: Props) {
  const { data, env, c } = props;
  const treasurers = await getMembersWithRole("TREASURER", props);
  const treasurerId = treasurers[0].user.id;
  const channelId = data.channel_id;
  const userId = data.member.user.id;

  // 1. チャンネルの最新メッセージを取得
  const res = await fetch(
    `https://discord.com/api/v10/channels/${channelId}/messages?limit=20`,
    {
      headers: { Authorization: `Bot ${env.DISCORD_TOKEN}` },
    },
  );
  const messages = (await res.json()) as any[];
  const { messageId } = CustomId.decode(
    "fm-pay-from-circle-req",
    data.data.custom_id,
  );
  // 2. 「本人が投稿した」「画像がある」メッセージをすべて抽出
  const targetMsg = messages.find((m) => m.id === messageId);

  if (!targetMsg) {
    return c.json({
      type: 4,
      data: {
        content: "❌ エラーが発生しましたもう一度やり直してください。",
        flags: 64,
      },
    });
  }

  // 金額の入力を確認
  const { amount } = getModal("fm-pay-from-circle-req-modal", props);
  const numAmount = parseAmount(amount);
  if (!numAmount || 0 > numAmount) {
    return c.json({
      type: 4,
      data: {
        content:
          "❌ 入力した金額が正しい数値ではありません。数字以外の文字を入力しないでください。",
        flags: 64,
      },
    });
  }
  // 1. 画像データを取得（削除前に！）
  const attachment = targetMsg.attachments[0];
  const imageRes = await fetch(attachment.url);
  const imageBuffer = await imageRes.arrayBuffer();
  const filename = toShortFileName(attachment.filename);

  c.executionCtx.waitUntil(
    (async () => {
      // ナビを更新
      await updateNav(props, {
        status: "start",
        amount: { plus: 0, minus: numAmount },
      });
      // 4. 元のメッセージを削除
      await fetch(
        `https://discord.com/api/v10/channels/${channelId}/messages/${messageId}`,
        {
          method: "DELETE",
          headers: { Authorization: `Bot ${env.DISCORD_TOKEN}` },
        },
      );
    })(),
  );

  const formData = new FormData();
  const payload = {
    type: 4,
    data: {
      content: `対象：<@${treasurerId}>`,
      embeds: [
        {
          title: "📝 サークル→メンバーへ支払い",
          color: color("gray"),
          description: `金額：**${formatToAmount(amount)}**\n詳細：<@${treasurerId}>は<@${userId}>に${formatToAmount(amount)}支払って、「支払いました」ボタンを押してください。`,
          thumbnail: { url: `attachment://${filename}` },
        },
      ],
      components: [
        {
          type: 1,
          components: [
            {
              type: 2,
              label: "支払いました",
              style: 3,
              custom_id: CustomId.encode("fm-pay-from-circle", {
                memberId: userId,
                treasurerId: treasurerId,
                amount: amount,
                filename,
              }),
            },
            {
              type: 2,
              label: "キャンセル",
              style: 4,
              custom_id: CustomId.encode("fm-pay-from-circle-cancel", {
                memberId: userId,
                treasurerId: treasurerId,
                amount: amount,
                filename,
              }),
            },
          ],
        },
      ],
      attachments: [{ id: 0, filename }],
    },
  };

  formData.append("payload_json", JSON.stringify(payload));
  formData.append("files[0]", new Blob([imageBuffer]), filename); // 🌟 画像本体

  // 3. Response を直接返す（Hono の c.body を使用）
  return c.body(formData as any);
}
