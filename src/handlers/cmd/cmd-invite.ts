import { publicEnv } from "@/constants";
import { Props } from "@/types";
import { generateQrPng } from "./utils/qr";

export async function cmdInvite(props: Props) {
  const { env, c } = props;
  const entranceId = publicEnv.CHANNELS.ENTRANCE;
  const chatMain = publicEnv.CHANNELS.CHAT_MAIN;
  const authHeader = { Authorization: `Bot ${env.DISCORD_TOKEN}` };

  c.executionCtx.waitUntil(
    (async () => {
      const inviteRes = await fetch(
        `https://discord.com/api/v10/channels/${entranceId}/invites`,
        {
          method: "POST",
          headers: { ...authHeader, "Content-Type": "application/json" },
          body: JSON.stringify({ max_age: 604800, max_uses: 100, unique: true }),
        },
      );
      const invite = (await inviteRes.json()) as any;
      const inviteUrl = `https://discord.gg/${invite.code}`;

      const qrPng = await generateQrPng(inviteUrl);

      const form = new FormData();
      form.append(
        "payload_json",
        JSON.stringify({ content: `📨 **サーバー招待リンク**\n${inviteUrl}` }),
      );
      form.append("files[0]", new Blob([qrPng], { type: "image/png" }), "invite-qr.png");

      await fetch(`https://discord.com/api/v10/channels/${chatMain}/messages`, {
        method: "POST",
        headers: authHeader,
        body: form,
      });
    })(),
  );

  return c.json({ type: 4, data: { content: `✅ 招待リンクを <#${publicEnv.CHANNELS.CHAT_MAIN}> に送信しました。`, flags: 64 } });
}
