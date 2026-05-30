// src/handlers/pay/to-circle.ts
import { color } from "@/constants";
import { Props } from "@/types";
import { formatToAmount, parseAmount } from "@/handlers/pay/utils/amount";
import { CustomId } from "@/utils/custom-id";
import { getMembersWithRole } from "@/utils/get-member-with-role";
import { getModal } from "@/utils/modal";
import { updateNav } from "@/handlers/pay/utils/update-nav";

export async function fmPayToCircle(props: Props) {
  const { data, env, c } = props;
  const memberId = data.member.user.id;

  // 金額のテキストが正しいか確認
  const { amount } = getModal("fm-pay-to-circle-modal", props);
  const numAmount = parseAmount(amount);
  if (!numAmount || 0 > numAmount) {
    return {
      type: 4,
      data: {
        content:
          "❌ 入力した金額が正しい数値ではありません。数字以外の文字を入力しないでください。",
        flags: 64,
      },
    };
  }

  // 動的に「会計」ロールの人を取得
  const treasurers = await getMembersWithRole("TREASURER", props);
  const treasurerId = treasurers[0].user.id;

  c.executionCtx.waitUntil(
    updateNav(props, {
      status: "start",
      amount: { plus: numAmount, minus: 0 },
    }),
  );

  return {
    type: 4,
    data: {
      content: `対象：<@${treasurerId}>`,
      embeds: [
        {
          title: "📝 メンバー→サークルへ支払い",
          color: color("gray"),
          description: `金額：**${formatToAmount(amount)}**\n対象：<@${treasurerId}>\n\nTODO：<@${treasurerId}>は<@${memberId}>から${formatToAmount(amount)}支払われたことを確認して、下の「受け取り済み」ボタンを押してください。`,
        },
      ],
      components: [
        {
          type: 1,
          components: [
            {
              type: 2,
              label: "受け取り済み",
              style: 3,
              custom_id: CustomId.encode("fm-pay-to-circle-agree", {
                treasurerId,
                memberId,
                amount,
              }),
            },
            {
              type: 2,
              label: "キャンセル",
              style: 4,
              custom_id: CustomId.encode("fm-pay-to-circle-cancel", {
                memberId,
                treasurerId: treasurerId,
                amount: amount,
              }),
            },
          ],
        },
      ],
    },
  };
}
