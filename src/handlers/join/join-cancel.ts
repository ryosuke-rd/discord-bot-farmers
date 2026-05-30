import { Props } from "@/types";
import { CustomId } from "@/utils/custom-id";

export async function joinCancel(props: Props) {
  const { data, env, c } = props;
  const { userId, studentId } = CustomId.decode(
    "fm-join-cancel",
    data.data.custom_id,
  );
  const messageId = data.message.id as string;
  const channelId = data.channel_id as string;

  const nameMatch = (data.message.content as string).match(/名前：(.+)/);
  const name = nameMatch?.[1] ?? "不明";

  c.executionCtx.waitUntil(
    fetch(
      `https://discord.com/api/v10/channels/${channelId}/messages/${messageId}`,
      {
        method: "PATCH",
        headers: {
          Authorization: `Bot ${env.DISCORD_TOKEN}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          content: `❌ <@${userId}>の参加が拒否されました\n学籍番号：${studentId}\n名前：${name}`,
          components: [],
        }),
      },
    ),
  );

  return c.json({ type: 6 });
}
