import { publicEnv } from "@/constants";
import { Props } from "@/types";
import { APIGuildMember } from "discord-api-types/v10";

// 追加：特定の役職を持っているメンバーを一人見つける（または全員取得）
export async function getMembersWithRole(
  role: keyof (typeof publicEnv)["ROLES"],
  { data, env }: Props,
) {
  // ギルドの全メンバーを取得（大規模サーバーの場合はクエリパラメータの調整が必要ですが、部活規模ならこれでOK）
  const url = `https://discord.com/api/v10/guilds/${data.guild_id}/members?limit=1000`;
  const response = await fetch(url, {
    headers: { Authorization: `Bot ${env.DISCORD_TOKEN}` },
  });
  const members = (await response.json()) as APIGuildMember[];
  // 指定したロールを持っている人のデータを抽出して返す
  return members.filter((member) =>
    member.roles.includes(publicEnv.ROLES[role]),
  );
}
