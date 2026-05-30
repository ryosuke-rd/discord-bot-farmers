import { Props } from "@/types";
import { auth } from "@/utils/auth";
import { CustomId } from "@/utils/custom-id";
import { joinModal } from "./join-modal";
import { joinReq } from "./join-req";
import { joinAgree } from "./join-agree";
import { joinCancel } from "./join-cancel";

export const routerJoin = async (props: Props) => {
  const { data, c } = props;

  if (data.type === 3) {
    const action = CustomId.getActionName(data.data.custom_id);
    switch (action) {
      case "fm-join-modal":
        return c.json(joinModal());
      case "fm-join-agree":
        return auth(["CHIEF", "V_CHIEF"], props, c) || (await joinAgree(props));
      case "fm-join-cancel":
        return auth(["CHIEF", "V_CHIEF"], props, c) || (await joinCancel(props));
    }
  }

  if (data.type === 5) {
    const action = CustomId.getActionName(data.data.custom_id);
    switch (action) {
      case "fm-join-req":
        return await joinReq(props);
    }
  }
};
