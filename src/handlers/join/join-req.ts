import { publicEnv } from "@/constants";
import { Props } from "@/types";
import { CustomId } from "@/utils/custom-id";
import { updateJoinNav } from "./utils/join-nav";

export async function joinReq(props: Props) {
  const { data, env, c } = props;
  const channelId = publicEnv.CHANNELS.JOIN;

  const components = data.data.components as any[];
  const studentId = components[0].components[0].value as string;
  const name = components[1].components[0].value as string;
  const userId = data.member.user.id as string;

  if (!/^\d{8}$/.test(studentId)) {
    return c.json({
      type: 4,
      data: {
        content: "❌ 学籍番号は数字8桁で入力してください。",
        flags: 64,
      },
    });
  }

  c.executionCtx.waitUntil(
    (async () => {
      await fetch(
        `https://discord.com/api/v10/channels/${channelId}/messages`,
        {
          method: "POST",
          headers: {
            Authorization: `Bot ${env.DISCORD_TOKEN}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            content: `<@${userId}>が参加申請を送りました。\n学籍番号：${studentId}\n名前：${name}\n<@&${publicEnv.ROLES.CHIEF}> <@&${publicEnv.ROLES.V_CHIEF}>`,
            components: [
              {
                type: 1,
                components: [
                  {
                    type: 2,
                    label: "承認",
                    style: 3,
                    custom_id: CustomId.encode("fm-join-agree", {
                      userId,
                      studentId,
                    }),
                  },
                  {
                    type: 2,
                    label: "拒否",
                    style: 4,
                    custom_id: CustomId.encode("fm-join-cancel", {
                      userId,
                      studentId,
                    }),
                  },
                ],
              },
            ],
          }),
        },
      );

      await updateJoinNav(env);
    })(),
  );

  return c.json({ type: 6 });
}
