import { publicEnv } from "@/constants";
import { Props } from "@/types";
import { CustomId } from "@/utils/custom-id";
import {
  buildMsg2Body,
  buildMsg3Body,
  buildMsg4Body,
  parseSelectedDates,
} from "./utils/calendar";

export async function cmdScheduleNav(props: Props) {
  const { data, env, c } = props;
  const { yearMonth, msg1Id, msg3Id, msg4Id } = CustomId.decode("sch-nav", data.data.custom_id);
  const msg2Id = data.message.id as string;
  const channelId = publicEnv.CHANNELS.COMMANDS;
  const authHeader = { Authorization: `Bot ${env.DISCORD_TOKEN}` };
  const baseYear = parseInt(yearMonth.slice(0, 4));

  const res = await fetch(
    `https://discord.com/api/v10/channels/${channelId}/messages/${msg1Id}`,
    { headers: authHeader },
  );
  const msg1Data = (await res.json()) as any;
  const selected = parseSelectedDates(msg1Data.content ?? "", baseYear);

  c.executionCtx.waitUntil(
    Promise.all([
      fetch(`https://discord.com/api/v10/channels/${channelId}/messages/${msg3Id}`, {
        method: "PATCH",
        headers: { ...authHeader, "Content-Type": "application/json" },
        body: JSON.stringify(buildMsg3Body(yearMonth, msg1Id, msg2Id, msg3Id, msg4Id, selected)),
      }),
      fetch(`https://discord.com/api/v10/channels/${channelId}/messages/${msg4Id}`, {
        method: "PATCH",
        headers: { ...authHeader, "Content-Type": "application/json" },
        body: JSON.stringify(buildMsg4Body(yearMonth, msg1Id, msg2Id, msg3Id, msg4Id, selected)),
      }),
    ]),
  );

  return c.json({
    type: 7,
    data: buildMsg2Body(yearMonth, msg1Id, msg2Id, msg3Id, msg4Id, selected),
  });
}
