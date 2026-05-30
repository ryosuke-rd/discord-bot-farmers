import { publicEnv } from "@/constants";
import { Env } from "@/types";

// 1学年分の進級処理を実行してチャンネルに通知する
export async function runGradeTransition(
  fromRole: keyof typeof publicEnv.ROLES,
  toRole: keyof typeof publicEnv.ROLES,
  env: Env,
) {
  const { GUILD_ID, ROLES, ROLE_NAMES, CHANNELS } = publicEnv;
  const fromRoleId = ROLES[fromRole];
  const toRoleId = ROLES[toRole];

  const res = await fetch(
    `https://discord.com/api/v10/guilds/${GUILD_ID}/members?limit=1000`,
    { headers: { Authorization: `Bot ${env.DISCORD_TOKEN}` } },
  );
  const members = (await res.json()) as any[];

  const targets = members.filter(
    (m) => m.roles.includes(ROLES.STUDENT) && m.roles.includes(fromRoleId),
  );

  let successCount = 0;
  const errMembers: string[] = [];

  for (const member of targets) {
    const newRoles = (member.roles as string[])
      .filter((r) => r !== fromRoleId)
      .concat(toRoleId);

    const patchRes = await fetch(
      `https://discord.com/api/v10/guilds/${GUILD_ID}/members/${member.user.id}`,
      {
        method: "PATCH",
        headers: {
          Authorization: `Bot ${env.DISCORD_TOKEN}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ roles: newRoles }),
      },
    );

    if (patchRes.ok) {
      successCount++;
    } else if (patchRes.status === 429) {
      // レート制限に当たったら retry_after 待ってリトライ
      const body = (await patchRes.json()) as { retry_after: number };
      await new Promise((r) => setTimeout(r, body.retry_after * 1000 + 100));
      const retryRes = await fetch(
        `https://discord.com/api/v10/guilds/${GUILD_ID}/members/${member.user.id}`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bot ${env.DISCORD_TOKEN}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ roles: newRoles }),
        },
      );
      retryRes.ok ? successCount++ : errMembers.push(`<@${member.user.id}>`);
    } else {
      errMembers.push(`<@${member.user.id}>`);
    }

    await new Promise((r) => setTimeout(r, 1000));
  }

  const fromName = ROLE_NAMES[fromRoleId];
  const toName = ROLE_NAMES[toRoleId];
  const content =
    `✅ **進級処理完了（${fromName}→${toName}）**: ${successCount}人` +
    (errMembers.length > 0 ? `\n❌ 失敗: ${errMembers.join(", ")}` : "");

  await fetch(
    `https://discord.com/api/v10/channels/${CHANNELS.CHAT_MAIN}/messages`,
    {
      method: "POST",
      headers: {
        Authorization: `Bot ${env.DISCORD_TOKEN}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ content }),
    },
  );
}
