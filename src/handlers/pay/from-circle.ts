import { color } from "@/constants";
import { Props } from "@/types";
import { formatToAmount } from "@/handlers/pay/utils/amount";
import { CustomId } from "@/utils/custom-id";
import { authUser } from "@/utils/auth-user";

export async function fmPayFromCircle(props: Props) {
  const { data, env, c } = props;
  // custom_id から情報をパース (pay-from-exec:amount:userId:leaderId)
  const { treasurerId, memberId, amount, filename } = CustomId.decode(
    "fm-pay-from-circle",
    data.data.custom_id,
  );
  const authErr = authUser(props, [treasurerId]);
  if (authErr) return authErr;
  return c.json({
    type: 7, // 以前のメッセージを更新
    data: {
      content: `対象：<@${memberId}>`,
      embeds: [
        {
          title: "📝 サークル→メンバーへ支払い",
          color: color("gray"),
          description: `金額：**${formatToAmount(amount)}**\n詳細：<@${memberId}>は<@${treasurerId}>から${formatToAmount(amount)}支払われたことを確認して、下の「受け取り済み」ボタンを押してください。`,
          thumbnail: {
            url: `attachment://${filename}`,
          },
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
              custom_id: CustomId.encode("fm-pay-from-circle-agree", {
                treasurerId,
                memberId,
                amount,
                filename,
              }),
            },
            {
              type: 2,
              label: "キャンセル",
              style: 4,
              custom_id: CustomId.encode("fm-pay-from-circle-cancel", {
                memberId,
                treasurerId: treasurerId,
                amount: amount,
                filename,
              }),
            },
          ],
        },
      ],
    },
  });
}
