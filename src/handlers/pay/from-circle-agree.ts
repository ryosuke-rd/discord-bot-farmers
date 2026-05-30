import { color } from "@/constants";
import { Props } from "@/types";
import { formatToAmount, parseAmount } from "@/handlers/pay/utils/amount";
import { CustomId } from "@/utils/custom-id";
import { updateNav } from "@/handlers/pay/utils/update-nav";
import { authUser } from "@/utils/auth-user";

// src/handlers/pay/agree.ts
export const fmPayFromCircleAgree = (props: Props) => {
  const { data, env, c } = props;
  const { treasurerId, memberId, amount, filename } = CustomId.decode(
    "fm-pay-from-circle-agree",
    data.data.custom_id,
  );

  const authErr = authUser(props, [memberId]);
  if (authErr) return authErr;

  c.executionCtx.waitUntil(
    updateNav(props, {
      status: "confirm",
      amount: { plus: 0, minus: parseAmount(amount) as number },
    }),
  );

  return c.json({
    type: 7,
    data: {
      embeds: [
        {
          title: `📝 サークル→メンバーへ支払い完了`,
          color: color("green"),
          description: `金額　：**${formatToAmount(amount)}**\n送金者：<@${treasurerId}>\n承認者：<@${memberId}>`,
          thumbnail: {
            url: `attachment://${filename}`,
          },
        },
      ],
      components: [], // ボタンを消去
    },
  });
};
