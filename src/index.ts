// src/index.ts
import { Hono } from "hono";
import { verifyKey } from "discord-interactions";
import { runGradeTransition } from "./jobs/update-year";
import { CommandName, Env } from "./types";
import { publicEnv } from "./constants";
import { createNav } from "./handlers/pay/create-nav";
import { routerPay } from "./handlers/pay/_router";
import { createJoin } from "./handlers/join/create-join";
import { routerJoin } from "./handlers/join/_router";
import { createCmd } from "./handlers/cmd/create-cmd";
import { routerCmd } from "./handlers/cmd/_router";

const app = new Hono<{ Bindings: Env }>();

app.post("/", async (c) => {
  const signature = c.req.header("x-signature-ed25519");
  const timestamp = c.req.header("x-signature-timestamp");
  const bodyText = await c.req.text();

  // 署名検証
  const isValid = await verifyKey(
    bodyText,
    signature || "",
    timestamp || "",
    c.env.DISCORD_PUBLIC_KEY,
  );
  if (!isValid) return c.text("Invalid signature", 401);

  const data = JSON.parse(bodyText);

  // PINGへの応答
  if (data.type === 1) return c.json({ type: 1 });

  const commandName = data.data.name as CommandName;
  const props = { data, env: c.env, commandName, c };
  // 2. スラッシュコマンドへの応答
  if (data.type === 2) {
    switch (commandName) {
      case "create-pay" as any:
        return createNav(props);
      case "create-join" as any:
        return createJoin(props);
      case "create-cmd" as any:
        return createCmd(props);
    }
  }

  const payResult = await routerPay(props);
  if (payResult) return payResult;

  const joinResult = await routerJoin(props);
  if (joinResult) return joinResult;

  const cmdResult = await routerCmd(props);
  if (cmdResult) return cmdResult;

  return c.json({ type: 1 });
});

type RoleKey = keyof typeof publicEnv.ROLES;
const GRADE_TRANSITIONS: [RoleKey, RoleKey][] = [
  ["Y4", "OB"],
  ["Y3", "Y4"],
  ["Y2", "Y3"],
  ["Y1", "Y2"],
];

export default {
  fetch: app.fetch,
  async scheduled(_event: ScheduledEvent, env: Env, ctx: ExecutionContext) {
    ctx.waitUntil(
      (async () => {
        for (const [from, to] of GRADE_TRANSITIONS) {
          await runGradeTransition(from, to, env);
        }
      })(),
    );
  },
};
