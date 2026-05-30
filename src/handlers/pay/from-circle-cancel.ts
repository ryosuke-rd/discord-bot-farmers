import { color } from "@/constants";
import { Props } from "@/types";
import { parseAmount } from "@/handlers/pay/utils/amount";
import { CustomId } from "@/utils/custom-id";
import { updateNav } from "@/handlers/pay/utils/update-nav";
import { authUser } from "@/utils/auth-user";

// src/handlers/pay/agree.ts
export const fmPayFromCircleCancel = (props: Props) => {
  const { data, env, c } = props;
  const { treasurerId, memberId, amount, filename } = CustomId.decode(
    "fm-pay-from-circle-cancel",
    data.data.custom_id,
  );

  const authErr = authUser(props, [memberId, treasurerId]);
  if (authErr) return authErr;

  const clickingUserId = data.member?.user?.id;

  c.executionCtx.waitUntil(
    updateNav(props, {
      status: "cancel",
      amount: { plus: 0, minus: parseAmount(amount) as number },
    }),
  );
  // 元の投稿の内容を取得
  const { description, title } = props.data.message.embeds[0];

  return c.json({
    type: 7,
    data: {
      content: `対象：<@${clickingUserId === treasurerId ? treasurerId : memberId}>`,
      embeds: [
        {
          title,
          color: color("red"),
          description:
            `<@${clickingUserId}>が下記の内容に対してキャンセルしました。\n\n` +
            description,
          thumbnail: {
            url: `attachment://${filename}`,
          },
        },
      ],
      components: [], // ボタンを消去
    },
  });
};
