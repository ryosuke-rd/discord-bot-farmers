import { publicEnv } from "@/constants";
import { Props } from "@/types";

// 既存の updateMemberRole はそのまま
export async function updateMemberRole(
  userId: string,
  role: keyof (typeof publicEnv)["ROLES"],
  method: "PUT" | "DELETE",
  { data, env }: Props,
) {
  const url = `https://discord.com/api/v10/guilds/${publicEnv.GUILD_ID}/members/${userId}/roles/${publicEnv.ROLES[role]}`;
  return await fetch(url, {
    method: method,
    headers: { Authorization: `Bot ${env.DISCORD_TOKEN}` },
  });
}
