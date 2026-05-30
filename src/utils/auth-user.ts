import { Props } from "@/types";

/**
 * ボタンを押した人が本人（または許可された人）か確認する
 * @param props - Interactionのデータ
 * @param targetId - 許可したいユーザーID (CustomIdからデコードしたもの)
 * @returns boolean - 本人なら true, 違うなら false
 */
export function authUser(props: Props, targetId: string[]) {
  const { data, c } = props;

  // ボタンを押した人のIDを取得
  const clickingUserId = data.member?.user?.id;
  let users = "";
  let auth = false;
  for (const id of targetId) {
    if (clickingUserId === id) {
      auth = true;
      users += (users ? "" : "または") + `<@${id}>`;
    }
  }
  // 照合
  if (!auth)
    return c.json({
      type: 4,
      data: {
        content: `❌ この操作は<@${targetId}>しか実行できません。`,
        flags: 64, // 🌟 これで「自分にだけ見える」エラーになる
      },
    });
}
