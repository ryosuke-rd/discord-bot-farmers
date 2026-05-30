// src/handlers/pay/search-receipt.ts
import { Props } from "@/types";
import { CustomId } from "@/utils/custom-id";

export async function fmPayFromCircleReqModal(props: Props) {
  const { data, env, c } = props;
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

  // 2. 「本人が投稿した」「画像がある」メッセージをすべて抽出
  const userMessagesWithImages = messages.filter(
    (m) => m.author.id === userId && m?.attachments?.length > 0,
  );

  if (userMessagesWithImages.length === 0) {
    return {
      type: 4,
      data: {
        content:
          "❌ レシートの写真が見つかりません。先にレシートの写真を１枚送信してからボタンを押してください。",
        flags: 64,
      },
    };
  }

  // 3. 一番新しいメッセージを取り出す
  const targetMsg = userMessagesWithImages[0];

  // 🌟 複数枚チェック：1つのメッセージに2枚以上貼っている場合をエラーにする
  if (targetMsg.attachments.length > 1) {
    return {
      type: 4,
      data: {
        content: `❌ レシートが ${targetMsg.attachments.length} 枚添付されています。一度に申請できるのは1枚だけです。全てのレシートを1回で撮影するか、1枚ずつ分けて投稿してください。`,
        flags: 64,
      },
    };
  }

  return {
    type: 9, // MODAL
    data: {
      title: "活動費請求の詳細入力",
      custom_id: CustomId.encode("fm-pay-from-circle-req", {
        messageId: targetMsg.id,
      }),
      components: [
        {
          type: 1,
          components: [
            {
              type: 4,
              custom_id: "amount",
              label: "請求金額(半角数字)",
              style: 1,
              placeholder: "例: 1250",
              required: true,
            },
          ],
        },
      ],
    },
  } as const;
}
