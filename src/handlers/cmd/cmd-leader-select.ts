import { Props } from "@/types";
import { CustomId } from "@/utils/custom-id";
import { leaderSelectBody } from "./utils/leader-select-body";

export function cmdLeaderSelect(
  field: "chiefId" | "vchiefId" | "treasurerId",
  props: Props,
) {
  const { data, c } = props;
  const selectedUserId = data.data.values[0] as string;

  // 決定ボタンのcustom_idから現在の選択状態を取得（常にrow[3]）
  const submitCustomId = (data.message.components as any[])[3].components[0]
    .custom_id as string;
  const current = CustomId.decode("cmd-leader-submit", submitCustomId);
  const updated = { ...current, [field]: selectedUserId };

  return c.json({
    type: 7,
    data: leaderSelectBody(updated.chiefId, updated.vchiefId, updated.treasurerId),
  });
}
