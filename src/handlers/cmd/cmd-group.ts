import { publicEnv } from "@/constants";
import { Props } from "@/types";

const shuffle = <T>(array: T[]): T[] => {
  const out = [...array];
  for (let i = out.length - 1; i > 0; i--) {
    const r = Math.floor(Math.random() * (i + 1));
    [out[i], out[r]] = [out[r], out[i]];
  }
  return out;
};

async function buildGroupMessage(env: Props["env"]): Promise<string> {
  const response = await fetch(
    `https://discord.com/api/v10/guilds/${publicEnv.GUILD_ID}/members?limit=1000`,
    { headers: { Authorization: `Bot ${env.DISCORD_TOKEN}` } },
  );
  const allMembers = (await response.json()) as any[];

  const g1: any[] = [], g2: any[] = [], g3: any[] = [];
  for (const m of allMembers) {
    if (m.roles.includes(publicEnv.ROLES.Y1)) g1.push(m);
    else if (m.roles.includes(publicEnv.ROLES.Y2)) g2.push(m);
    else if (m.roles.includes(publicEnv.ROLES.Y3)) g3.push(m);
  }

  const count = g1.length + g2.length + g3.length;
  if (count <= 5) return "❌ 人数が少なくグループ分けできません（対象者が5人以下です）";

  const groupCount = count >= 13 && count <= 15 ? 3 : Math.ceil(count / 4);
  const sortedAll = [...shuffle(g1), ...shuffle(g2), ...shuffle(g3)];
  const groups: string[][] = Array.from({ length: groupCount }, () => []);

  const roleLabel = (roles: string[]) =>
    (roles.includes(publicEnv.ROLES.Y1) && "1年") ||
    (roles.includes(publicEnv.ROLES.Y2) && "2年") ||
    (roles.includes(publicEnv.ROLES.Y3) && "3年") ||
    "?";

  sortedAll.forEach((member, i) => {
    groups[i % groupCount].push(`${roleLabel(member.roles)}<@${member.user.id}>`);
  });

  const ICONS = ["①", "②", "③", "④", "⑤", "⑥", "⑦", "⑧", "⑨", "⑩"];
  const result = groups
    .map((g, i) => `**グループ ${ICONS[i] ?? i + 1}**\n${g.join("、")}`)
    .join("\n\n");

  return `✅ **グループ分け完了！**（対象：${count}人）\n\n${result}`;
}

export async function cmdGroup(props: Props) {
  const { env, c } = props;

  c.executionCtx.waitUntil(
    (async () => {
      const content = await buildGroupMessage(env).catch(
        () => "エラーが発生しました。時間をおいてもう一度お試しください。",
      );
      await fetch(
        `https://discord.com/api/v10/channels/${publicEnv.CHANNELS.CHAT_MAIN}/messages`,
        {
          method: "POST",
          headers: {
            Authorization: `Bot ${env.DISCORD_TOKEN}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ content }),
        },
      );
    })(),
  );

  return c.json({ type: 4, data: { content: `✅ グループ分けの結果を <#${publicEnv.CHANNELS.CHAT_MAIN}> に送信しました。`, flags: 64 } });
}
