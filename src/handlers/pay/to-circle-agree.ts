import { color } from "@/constants";
import { Props } from "@/types";
import { formatToAmount, parseAmount } from "@/handlers/pay/utils/amount";
import { CustomId } from "@/utils/custom-id";
import { updateNav } from "@/handlers/pay/utils/update-nav";
import { authUser } from "@/utils/auth-user";

// src/handlers/pay/agree.ts
export const fmPayToCircleAgree = (props: Props) => {
  const { data, env, c } = props;
  const { treasurerId, memberId, amount } = CustomId.decode(
    "fm-pay-to-circle-agree",
    data.data.custom_id,
  );

  const authErr = authUser(props, [treasurerId]);
  if (authErr) return authErr;

  c.executionCtx.waitUntil(
    updateNav(props, {
      status: "confirm",
      amount: { plus: parseAmount(amount) as number, minus: 0 },
    }),
  );

  return c.json({
    type: 7,
    data: {
      embeds: [
        {
          title: `📝 ${"メンバー→サークル"}へ支払い完了`,
          color: color("green"),
          description: `金額　：**${formatToAmount(amount)}**\n送金者：<@${memberId}>\n承認者：<@${treasurerId}>`,
        },
      ],
      components: [], // ボタンを消去
    },
  });
};
