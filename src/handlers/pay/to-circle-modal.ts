// src/handlers/pay/search-receipt.ts
import { Props } from "@/types";
import { CustomId } from "@/utils/custom-id";

export function fmPayToCircleModal(props: Props) {
  return {
    type: 9, // MODAL
    data: {
      title: "活動費送金の詳細入力",
      custom_id: CustomId.encode("fm-pay-to-circle", {}),
      components: [
        {
          type: 1,
          components: [
            {
              type: 4,
              custom_id: "amount",
              label: "送金額(半角数字)",
              style: 1,
              placeholder: "例: 1250",
              required: true,
            },
          ],
        },
      ],
    },
  } as const;
}
