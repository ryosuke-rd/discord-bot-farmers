import { publicEnv } from "@/constants";
import { Props } from "@/types";
import { CustomId } from "@/utils/custom-id";
import { parseSelectedDates } from "./utils/calendar";

const DAY_NAMES = ["日", "月", "火", "水", "木", "金", "土"];
const REACTION_EMOJIS = ["✅", "🔼", "❌"];

function dateDisplayLabel(date: string): string {
  const d = new Date(date + "T00:00:00");
  return `${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日（${DAY_NAMES[d.getDay()]}）`;
}

async function sleep(ms: number) {
  return new Promise((r) => setTimeout(r, ms));
}

export async function cmdScheduleSubmit(props: Props) {
  const { data, env, c } = props;
  const { msg2Id, msg3Id, msg4Id } = CustomId.decode(
    "sch-submit",
    data.data.custom_id,
  );
  const msg1Id = data.message.id as string;
  const channelId = publicEnv.CHANNELS.COMMANDS;
  const chatMain = publicEnv.CHANNELS.CHAT_MAIN;
  const authHeader = { Authorization: `Bot ${env.DISCORD_TOKEN}` };

  c.executionCtx.waitUntil(
    (async () => {
      // Fetch msg1 to get persisted selected dates
      const res = await fetch(
        `https://discord.com/api/v10/channels/${channelId}/messages/${msg1Id}`,
        { headers: authHeader },
      );
      const msg1Data = (await res.json()) as any;
      const baseYear = new Date().getFullYear();
      const selected = [
        ...parseSelectedDates(msg1Data.content ?? "", baseYear),
      ].sort();

      // Delete all 4 calendar messages
      await fetch(
        `https://discord.com/api/v10/channels/${channelId}/messages/bulk-delete`,
        {
          method: "POST",
          headers: { ...authHeader, "Content-Type": "application/json" },
          body: JSON.stringify({ messages: [msg1Id, msg2Id, msg3Id, msg4Id] }),
        },
      );

      if (selected.length === 0) return;

      // Post header
      await fetch(`https://discord.com/api/v10/channels/${chatMain}/messages`, {
        method: "POST",
        headers: { ...authHeader, "Content-Type": "application/json" },
        body: JSON.stringify({
          content: `## 📅 **日程投票**\n以下の日程に✅🔼❌でリアクションしてください。`,
        }),
      });

      // Post one message per date, add reactions
      for (const date of selected) {
        const res = await fetch(
          `https://discord.com/api/v10/channels/${chatMain}/messages`,
          {
            method: "POST",
            headers: { ...authHeader, "Content-Type": "application/json" },
            body: JSON.stringify({ content: dateDisplayLabel(date) }),
          },
        );
        const posted = (await res.json()) as any;

        for (const emoji of REACTION_EMOJIS) {
          await fetch(
            `https://discord.com/api/v10/channels/${chatMain}/messages/${posted.id}/reactions/${encodeURIComponent(emoji)}/@me`,
            { method: "PUT", headers: authHeader },
          );
          await sleep(300);
        }
      }
    })(),
  );

  return c.json({ type: 4, data: { content: `✅ 日程投票を <#${publicEnv.CHANNELS.CHAT_MAIN}> に送信しました。`, flags: 64 } });
}
