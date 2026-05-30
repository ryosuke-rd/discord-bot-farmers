import { fmPayFromCircleReqModal } from "@/handlers/pay/from-circle-req-modal";
import { fmPayToCircleModal } from "@/handlers/pay/to-circle-modal";
import { Props } from "@/types";

export const getModal = <T extends keyof ModalObj>(
  commandName: T,
  { data, env }: Props,
): { [key in ModalObj[T]]: string } => {
  const components = data.data.components.flatMap((row: any) => row.components);
  const keys = modalKey[commandName];
  const result: any = {};
  for (const key of keys) {
    result[key] = components.find((c: any) => c.custom_id === key)?.value;
  }
  return result;
};

const modalObj = {
  "fm-pay-from-circle-req-modal": fmPayFromCircleReqModal,
  "fm-pay-to-circle-modal": fmPayToCircleModal,
};
const modalKey: {
  [K in keyof ModalObj]: ModalObj[K][];
} = {
  "fm-pay-from-circle-req-modal": ["amount"],
  "fm-pay-to-circle-modal": ["amount"],
};

type Get<T extends (...args: any[]) => Promise<{}> | {}> = Extract<
  Awaited<ReturnType<T>>,
  {
    type: 9;
  }
>;
export type ModalObj = {
  [K in keyof typeof modalObj]: Get<
    (typeof modalObj)[K]
  >["data"]["components"][number]["components"][number]["custom_id"];
};
