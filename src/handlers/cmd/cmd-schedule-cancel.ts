import { publicEnv } from "@/constants";
import { Props } from "@/types";
import { CustomId } from "@/utils/custom-id";

export async function cmdScheduleCancel(props: Props) {
  const { data, env, c } = props;
  const { msg2Id, msg3Id, msg4Id } = CustomId.decode("sch-cancel", data.data.custom_id);
  const msg1Id = data.message.id as string;
  const channelId = publicEnv.CHANNELS.COMMANDS;

  c.executionCtx.waitUntil(
    fetch(`https://discord.com/api/v10/channels/${channelId}/messages/bulk-delete`, {
      method: "POST",
      headers: { Authorization: `Bot ${env.DISCORD_TOKEN}`, "Content-Type": "application/json" },
      body: JSON.stringify({ messages: [msg1Id, msg2Id, msg3Id, msg4Id] }),
    }),
  );

  return c.json({ type: 6 });
}
