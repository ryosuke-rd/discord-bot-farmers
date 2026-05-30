import { publicEnv } from "@/constants";
import { Props } from "@/types";
import { getMembersWithRole } from "@/utils/get-member-with-role";
import { leaderSelectBody } from "./utils/leader-select-body";

const LEADER_SELECT_MARKER = "## 役員変更";

export async function cmdLeaderModal(props: Props) {
  const { env, c } = props;
  const channelId = publicEnv.CHANNELS.COMMANDS;

  c.executionCtx.waitUntil(
    (async () => {
      const resList = await fetch(
        `https://discord.com/api/v10/channels/${channelId}/messages?limit=20`,
        { headers: { Authorization: `Bot ${env.DISCORD_TOKEN}` } },
      );
      const messages = (await resList.json()) as any[];
      const exists = messages.some(
        (m) =>
          m.author.id === env.DISCORD_APPLICATION_ID &&
          m.content?.includes(LEADER_SELECT_MARKER),
      );

      if (exists) return;

      const [chiefs, vchiefs, treasurers] = await Promise.all([
        getMembersWithRole("CHIEF", props),
        getMembersWithRole("V_CHIEF", props),
        getMembersWithRole("TREASURER", props),
      ]);

      await fetch(`https://discord.com/api/v10/channels/${channelId}/messages`, {
        method: "POST",
        headers: {
          Authorization: `Bot ${env.DISCORD_TOKEN}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(
          leaderSelectBody(
            chiefs[0]?.user?.id ?? "",
            vchiefs[0]?.user?.id ?? "",
            treasurers[0]?.user?.id ?? "",
          ),
        ),
      });
    })(),
  );

  return c.json({ type: 6 });
}
