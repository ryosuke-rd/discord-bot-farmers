import { publicEnv } from "@/constants";
import { Props } from "@/types";
import {
  buildMsg1Content,
  buildMsg2Body,
  buildMsg3Body,
  buildMsg4Body,
  buildSubmitComponent,
  currentYearMonth,
} from "./utils/calendar";

async function postMsg(channelId: string, body: object, token: string) {
  const res = await fetch(
    `https://discord.com/api/v10/channels/${channelId}/messages`,
    {
      method: "POST",
      headers: { Authorization: `Bot ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify(body),
    },
  );
  return (await res.json()) as any;
}

async function patchMsg(channelId: string, msgId: string, body: object, token: string) {
  await fetch(
    `https://discord.com/api/v10/channels/${channelId}/messages/${msgId}`,
    {
      method: "PATCH",
      headers: { Authorization: `Bot ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify(body),
    },
  );
}

const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

export async function cmdScheduleBtn(props: Props) {
  const { env, c } = props;
  const channelId = publicEnv.CHANNELS.COMMANDS;
  const yearMonth = currentYearMonth();
  const selected = new Set<string>();
  const ZERO = "0";

  c.executionCtx.waitUntil(
    (async () => {
      // 順番を保証するため1通ずつ投稿
      const msg1 = await postMsg(channelId, { content: buildMsg1Content(selected) }, env.DISCORD_TOKEN);
      const msg1Id = msg1.id as string;

      await sleep(500);
      const msg2 = await postMsg(channelId, buildMsg2Body(yearMonth, msg1Id, ZERO, ZERO, ZERO, selected), env.DISCORD_TOKEN);
      const msg2Id = msg2.id as string;

      await sleep(500);
      const msg3 = await postMsg(channelId, buildMsg3Body(yearMonth, msg1Id, ZERO, ZERO, ZERO, selected), env.DISCORD_TOKEN);
      const msg3Id = msg3.id as string;

      await sleep(500);
      const msg4 = await postMsg(channelId, buildMsg4Body(yearMonth, msg1Id, ZERO, ZERO, ZERO, selected), env.DISCORD_TOKEN);
      const msg4Id = msg4.id as string;

      // 取得した実IDでまとめてPATCH
      await Promise.all([
        patchMsg(channelId, msg2Id, buildMsg2Body(yearMonth, msg1Id, msg2Id, msg3Id, msg4Id, selected), env.DISCORD_TOKEN),
        patchMsg(channelId, msg3Id, buildMsg3Body(yearMonth, msg1Id, msg2Id, msg3Id, msg4Id, selected), env.DISCORD_TOKEN),
        patchMsg(channelId, msg4Id, buildMsg4Body(yearMonth, msg1Id, msg2Id, msg3Id, msg4Id, selected), env.DISCORD_TOKEN),
      ]);

      await patchMsg(channelId, msg1Id, {
        content: buildMsg1Content(selected),
        components: buildSubmitComponent(msg2Id, msg3Id, msg4Id),
      }, env.DISCORD_TOKEN);
    })(),
  );

  return c.json({ type: 6 });
}
