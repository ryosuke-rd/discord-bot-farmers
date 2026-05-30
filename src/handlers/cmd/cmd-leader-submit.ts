import { publicEnv } from "@/constants";
import { Props } from "@/types";
import { CustomId } from "@/utils/custom-id";
import { getMembersWithRole } from "@/utils/get-member-with-role";
import { updateMemberRole } from "@/utils/update-member-role";

export async function cmdLeaderSubmit(props: Props) {
  const { data, env, c } = props;
  const { chiefId, vchiefId, treasurerId } = CustomId.decode(
    "cmd-leader-submit",
    data.data.custom_id,
  );
  const messageId = data.message.id as string;
  const channelId = data.channel_id as string;

  if (!chiefId || !vchiefId || !treasurerId) {
    return c.json({
      type: 4,
      data: { content: "❌ 全ての役職を選択してください。", flags: 64 },
    });
  }

  c.executionCtx.waitUntil(
    (async () => {
      await fetch(
        `https://discord.com/api/v10/channels/${channelId}/messages/${messageId}`,
        {
          method: "DELETE",
          headers: { Authorization: `Bot ${env.DISCORD_TOKEN}` },
        },
      );

      const [oldChiefs, oldVChiefs, oldTreasurers] = await Promise.all([
        getMembersWithRole("CHIEF", props),
        getMembersWithRole("V_CHIEF", props),
        getMembersWithRole("TREASURER", props),
      ]);

      for (const m of oldChiefs)
        await updateMemberRole(m.user!.id, "CHIEF", "DELETE", props);
      for (const m of oldVChiefs)
        await updateMemberRole(m.user!.id, "V_CHIEF", "DELETE", props);
      for (const m of oldTreasurers)
        await updateMemberRole(m.user!.id, "TREASURER", "DELETE", props);

      await updateMemberRole(chiefId, "CHIEF", "PUT", props);
      await updateMemberRole(vchiefId, "V_CHIEF", "PUT", props);
      await updateMemberRole(treasurerId, "TREASURER", "PUT", props);

      await fetch(
        `https://discord.com/api/v10/channels/${publicEnv.CHANNELS.CHAT_MAIN}/messages`,
        {
          method: "POST",
          headers: {
            Authorization: `Bot ${env.DISCORD_TOKEN}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            content:
              `✅ **役職変更完了**\n\n` +
              `新部長：<@${chiefId}>\n` +
              `新副部長：<@${vchiefId}>\n` +
              `新会計：<@${treasurerId}>`,
          }),
        },
      );
    })(),
  );

  return c.json({ type: 4, data: { content: `✅ 役員変更を <#${publicEnv.CHANNELS.CHAT_MAIN}> に通知しました。`, flags: 64 } });
}
