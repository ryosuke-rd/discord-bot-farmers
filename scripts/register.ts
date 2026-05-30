// @ts-nocheck
const token = process.env.DISCORD_TOKEN;
const applicationId = process.env.DISCORD_APPLICATION_ID;

export const commands = [
  {
    name: "create-pay",
    description: "サーバー管理者以外実行しないでください。",
  },
  {
    name: "create-join",
    description: "サーバー管理者以外実行しないでください。",
  },
  {
    name: "create-cmd",
    description: "サーバー管理者以外実行しないでください。",
  },
] as const;

async function register() {
  const response = await fetch(
    `https://discord.com/api/v10/applications/${applicationId}/commands`,
    {
      method: "PUT",
      headers: {
        Authorization: `Bot ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(commands),
    },
  );

  if (response.ok) {
    console.log("✅ コマンドの登録に成功しました！");
  } else {
    console.error("❌ エラー:", await response.text());
  }
}

register();
