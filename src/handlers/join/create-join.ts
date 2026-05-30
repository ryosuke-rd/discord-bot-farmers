import { Props } from "@/types";
import { updateJoinNav } from "./utils/join-nav";

export async function createJoin(props: Props) {
  const { env, c } = props;

  c.executionCtx.waitUntil(updateJoinNav(env));

  return c.json({
    type: 4,
    data: { content: "✅ 参加申請ボタンを設置しました。", flags: 64 },
  });
}
