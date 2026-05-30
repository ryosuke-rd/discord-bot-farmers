import { publicEnv } from "@/constants";
import { Props } from "@/types";
import { CustomId } from "@/utils/custom-id";

function getYearRole(studentId: string): keyof typeof publicEnv.ROLES | null {
  const enrollYear = parseInt(studentId.slice(0, 2), 10);
  const now = new Date();
  // 4月以降なら今年度、3月以前なら前年度
  const academicYear =
    now.getMonth() >= 3 ? now.getFullYear() : now.getFullYear() - 1;
  const grade = (academicYear % 100) - enrollYear + 1;
  return (["Y1", "Y2", "Y3", "Y4"] as const)[grade - 1] ?? null;
}

export async function joinAgree(props: Props) {
  const { data, env, c } = props;
  const { userId, studentId } = CustomId.decode(
    "fm-join-agree",
    data.data.custom_id,
  );
  const messageId = data.message.id as string;
  const channelId = data.channel_id as string;
  const { GUILD_ID, ROLES } = publicEnv;

  const nameMatch = (data.message.content as string).match(/名前：(.+)/);
  const name = nameMatch?.[1] ?? "不明";

  const yearRole = getYearRole(studentId);

  c.executionCtx.waitUntil(
    Promise.all([
      fetch(
        `https://discord.com/api/v10/channels/${channelId}/messages/${messageId}`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bot ${env.DISCORD_TOKEN}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            content: `✅ <@${userId}>が参加しました\n学籍番号：${studentId}\n名前：${name}`,
            components: [],
          }),
        },
      ),
      fetch(
        `https://discord.com/api/v10/guilds/${GUILD_ID}/members/${userId}/roles/${ROLES.STUDENT}`,
        {
          method: "PUT",
          headers: { Authorization: `Bot ${env.DISCORD_TOKEN}` },
        },
      ),
      ...(yearRole
        ? [
            fetch(
              `https://discord.com/api/v10/guilds/${GUILD_ID}/members/${userId}/roles/${ROLES[yearRole]}`,
              {
                method: "PUT",
                headers: { Authorization: `Bot ${env.DISCORD_TOKEN}` },
              },
            ),
          ]
        : []),
    ]),
  );

  return c.json({ type: 6 });
}
