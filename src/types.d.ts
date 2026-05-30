import { Context } from "hono/dist/types/context";
import { BlankInput } from "hono/dist/types/types";
import { commands } from "../scripts/register";

export type MyContext = Context<
  {
    Bindings: Env;
  },
  "/",
  BlankInput
>;

export type Env = {
  DISCORD_PUBLIC_KEY: string;
  DISCORD_TOKEN: string;
  DISCORD_APPLICATION_ID: string;
  DISCORD_GUILD_ID: string;
  // ロール
  DISCORD_ROLE_ID_CHIEF: string;
  DISCORD_ROLE_ID_V_CHIEF: string;
  DISCORD_ROLE_ID_STUDENT: string;
  DISCORD_ROLE_ID_PARENT: string;
};

export type CommandName = (typeof commands)[number]["name"];

export type Props = {
  env: Env;
  data: any;
  commandName: CommandName;
  c: MyContext;
};
