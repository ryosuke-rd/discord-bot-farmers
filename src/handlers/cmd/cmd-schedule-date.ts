import { publicEnv } from "@/constants";
import { Props } from "@/types";
import { CustomId } from "@/utils/custom-id";
import {
  buildMsg1Content,
  buildMsg2Body,
  buildMsg3Body,
  buildMsg4Body,
  buildSubmitComponent,
  parseSelectedDates,
} from "./utils/calendar";

export async function cmdScheduleDate(props: Props) {
  const { data, env, c } = props;
  const { date, msg1Id, msg2Id, msg3Id, msg4Id } = CustomId.decode("sch-date", data.data.custom_id);
  const clickedMsgId = data.message.id as string;
  const channelId = publicEnv.CHANNELS.COMMANDS;
  const yearMonth = date.slice(0, 7);
  const baseYear = parseInt(date.slice(0, 4));
  const authHeader = { Authorization: `Bot ${env.DISCORD_TOKEN}` };

  c.executionCtx.waitUntil(
    (async () => {
      const res = await fetch(
        `https://discord.com/api/v10/channels/${channelId}/messages/${msg1Id}`,
        { headers: authHeader },
      );
      const msg1Data = (await res.json()) as any;
      const selected = parseSelectedDates(msg1Data.content ?? "", baseYear);

      if (selected.has(date)) selected.delete(date);
      else selected.add(date);

      let calendarBody: { content: string; components: object[] };
      if (clickedMsgId === msg2Id) {
        calendarBody = buildMsg2Body(yearMonth, msg1Id, msg2Id, msg3Id, msg4Id, selected);
      } else if (clickedMsgId === msg3Id) {
        calendarBody = buildMsg3Body(yearMonth, msg1Id, msg2Id, msg3Id, msg4Id, selected);
      } else {
        calendarBody = buildMsg4Body(yearMonth, msg1Id, msg2Id, msg3Id, msg4Id, selected);
      }

      await Promise.all([
        fetch(`https://discord.com/api/v10/channels/${channelId}/messages/${clickedMsgId}`, {
          method: "PATCH",
          headers: { ...authHeader, "Content-Type": "application/json" },
          body: JSON.stringify(calendarBody),
        }),
        fetch(`https://discord.com/api/v10/channels/${channelId}/messages/${msg1Id}`, {
          method: "PATCH",
          headers: { ...authHeader, "Content-Type": "application/json" },
          body: JSON.stringify({
            content: buildMsg1Content(selected),
            components: buildSubmitComponent(msg2Id, msg3Id, msg4Id),
          }),
        }),
      ]);
    })(),
  );

  return c.json({ type: 6 });
}
