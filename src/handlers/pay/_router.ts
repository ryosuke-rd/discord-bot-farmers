import { Props } from "@/types";
import { auth } from "@/utils/auth";
import { CustomId } from "@/utils/custom-id";
import { fmPayFromCircleReqModal } from "./from-circle-req-modal";
import { fmPayFromCircle } from "./from-circle";
import { fmPayFromCircleAgree } from "./from-circle-agree";
import { fmPayToCircleModal } from "./to-circle-modal";
import { fmPayToCircleAgree } from "./to-circle-agree";
import { fmPayFromCircleReq } from "./from-circle-req";
import { fmPayToCircle } from "./to-circle";
import { fmPayFromCircleCancel } from "./from-circle-cancel";
import { fmPayToCircleCancel } from "./to-circle-cancel";

export const routerPay = async (props: Props) => {
  const { data, c } = props;
  // ボタン・モーダル操作
  if (data.type === 3) {
    const customId = data.data.custom_id;
    const action = CustomId.getActionName(customId);
    switch (action) {
      // 1. 「サークルに請求」ボタンを押したら
      case "fm-pay-from-circle-req-modal":
        return (
          auth(["STUDENT"], props, c) ||
          c.json(await fmPayFromCircleReqModal(props))
        );
      // 3. サークルが「支払いました」ボタンを押したら
      case "fm-pay-from-circle":
        return await fmPayFromCircle(props);
      // 4. メンバーが「受け取りました」ボタンを押したら
      case "fm-pay-from-circle-agree":
        return fmPayFromCircleAgree(props);
      // !. メンバーが「cancel」ボタンを押したら
      case "fm-pay-from-circle-cancel":
        return fmPayFromCircleCancel(props);
      // 1. 「サークルを支援」ボタンを押したら
      case "fm-pay-to-circle-modal":
        return auth(["STUDENT"], props, c) || c.json(fmPayToCircleModal(props));
      // 3. サークルが「受け取りました」ボタンを押したら
      case "fm-pay-to-circle-agree":
        return fmPayToCircleAgree(props);
      // !. メンバーが「cancel」ボタンを押したら
      case "fm-pay-to-circle-cancel":
        return fmPayToCircleCancel(props);
    }
  }

  // モーダル送信 (Type 5)
  if (data.type === 5) {
    const customId = data.data.custom_id;
    const action = CustomId.getActionName(customId);
    switch (action) {
      // 2. モーダルに金額を入力したら
      case "fm-pay-from-circle-req":
        return await fmPayFromCircleReq(props);
      // 2. モーダルに金額などを入力したら
      case "fm-pay-to-circle":
        return c.json(await fmPayToCircle(props));
    }
  }
};
