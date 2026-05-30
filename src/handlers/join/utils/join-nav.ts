import { publicEnv } from "@/constants";
import { Env } from "@/types";
import { CustomId } from "@/utils/custom-id";

const JOIN_NAV_MARKER = "## 📝 参加申請";

const joinNavBody = () => ({
  content: `${JOIN_NAV_MARKER}\nFarmersに参加したい方は下のボタンから申請してください。`,
  components: [
    {
      type: 1,
      components: [
        {
          type: 2,
          label: "参加申請を送る",
          style: 1,
          custom_id: CustomId.encode("fm-join-modal", {}),
        },
      ],
    },
  ],
});

export async function updateJoinNav(env: Env) {
  const channelId = publicEnv.CHANNELS.JOIN;

  const resList = await fetch(
    `https://discord.com/api/v10/channels/${channelId}/messages?limit=50`,
    { headers: { Authorization: `Bot ${env.DISCORD_TOKEN}` } },
  );
  const messages = (await resList.json()) as any[];
  const oldNav = messages.find(
    (m) =>
      m.author.id === env.DISCORD_APPLICATION_ID &&
      m.content?.includes(JOIN_NAV_MARKER),
  );

  if (oldNav) {
    await fetch(
      `https://discord.com/api/v10/channels/${channelId}/messages/${oldNav.id}`,
      {
        method: "DELETE",
        headers: { Authorization: `Bot ${env.DISCORD_TOKEN}` },
      },
    );
  }

  await fetch(`https://discord.com/api/v10/channels/${channelId}/messages`, {
    method: "POST",
    headers: {
      Authorization: `Bot ${env.DISCORD_TOKEN}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(joinNavBody()),
  });
}
