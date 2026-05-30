import { publicEnv } from "@/constants";
import { Props } from "@/types";
import { CustomId } from "@/utils/custom-id";

export async function createCmd(props: Props) {
  const { env, c } = props;

  c.executionCtx.waitUntil(
    fetch(
      `https://discord.com/api/v10/channels/${publicEnv.CHANNELS.COMMANDS}/messages`,
      {
        method: "POST",
        headers: {
          Authorization: `Bot ${env.DISCORD_TOKEN}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          content: "## コマンド",
          components: [
            {
              type: 1,
              components: [
                {
                  type: 2,
                  label: "🧑‍🧑‍🧒‍🧒 グループ分けする",
                  style: 2,
                  custom_id: CustomId.encode("cmd-group", {}),
                },
                {
                  type: 2,
                  label: "📅 日程決め投票",
                  style: 2,
                  custom_id: CustomId.encode("sch-schedule-btn", {}),
                },
                {
                  type: 2,
                  label: "🚪🏃 サーバーへの招待を作成",
                  style: 2,
                  custom_id: CustomId.encode("cmd-invite", {}),
                },
              ],
            },
            {
              type: 1,
              components: [
                {
                  type: 2,
                  label: "🔄 役員を変更する",
                  style: 2,
                  custom_id: CustomId.encode("cmd-leader-modal", {}),
                },
              ],
            },
          ],
        }),
      },
    ),
  );

  return c.json({
    type: 4,
    data: { content: "✅ コマンドボタンを設置しました。", flags: 64 },
  });
}
