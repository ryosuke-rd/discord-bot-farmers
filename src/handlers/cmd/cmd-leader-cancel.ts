import { Props } from "@/types";

export async function cmdLeaderCancel(props: Props) {
  const { data, env, c } = props;
  const messageId = data.message.id as string;
  const channelId = data.channel_id as string;

  c.executionCtx.waitUntil(
    fetch(
      `https://discord.com/api/v10/channels/${channelId}/messages/${messageId}`,
      {
        method: "DELETE",
        headers: { Authorization: `Bot ${env.DISCORD_TOKEN}` },
      },
    ),
  );

  return c.json({ type: 6 });
}
