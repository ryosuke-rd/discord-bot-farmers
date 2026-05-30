import { CustomId } from "@/utils/custom-id";

const defaultValue = (id: string) => (id ? [{ id, type: "user" }] : undefined);

export function leaderSelectBody(
  chiefId = "",
  vchiefId = "",
  treasurerId = "",
) {
  return {
    content: "## 役員変更\n新しい役員を選択して「決定」を押してください。",
    components: [
      {
        type: 1,
        components: [
          {
            type: 5,
            custom_id: CustomId.encode("cmd-leader-chief", {}),
            placeholder: "新しい部長を選択",
            default_values: defaultValue(chiefId),
          },
        ],
      },
      {
        type: 1,
        components: [
          {
            type: 5,
            custom_id: CustomId.encode("cmd-leader-vchief", {}),
            placeholder: "新しい副部長を選択",
            default_values: defaultValue(vchiefId),
          },
        ],
      },
      {
        type: 1,
        components: [
          {
            type: 5,
            custom_id: CustomId.encode("cmd-leader-treasurer", {}),
            placeholder: "新しい会計を選択",
            default_values: defaultValue(treasurerId),
          },
        ],
      },
      {
        type: 1,
        components: [
          {
            type: 2,
            label: "決定",
            style: 1,
            custom_id: CustomId.encode("cmd-leader-submit", {
              chiefId,
              vchiefId,
              treasurerId,
            }),
          },
          {
            type: 2,
            label: "キャンセル",
            style: 4,
            custom_id: CustomId.encode("cmd-leader-cancel", {}),
          },
        ],
      },
    ],
  };
}
