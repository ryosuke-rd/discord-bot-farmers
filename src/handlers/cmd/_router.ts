import { Props } from "@/types";
import { auth } from "@/utils/auth";
import { CustomId } from "@/utils/custom-id";
import { cmdGroup } from "./cmd-group";
import { cmdLeaderModal } from "./cmd-leader-modal";
import { cmdLeaderSelect } from "./cmd-leader-select";
import { cmdLeaderSubmit } from "./cmd-leader-submit";
import { cmdLeaderCancel } from "./cmd-leader-cancel";
import { cmdInvite } from "./cmd-invite";
import { cmdScheduleBtn } from "./cmd-schedule-btn";
import { cmdScheduleNav } from "./cmd-schedule-nav";
import { cmdScheduleDate } from "./cmd-schedule-date";
import { cmdScheduleSubmit } from "./cmd-schedule-submit";
import { cmdScheduleCancel } from "./cmd-schedule-cancel";

export const routerCmd = async (props: Props) => {
  const { data, c } = props;

  if (data.type === 3) {
    const action = CustomId.getActionName(data.data.custom_id);
    switch (action) {
      case "cmd-invite":
        return auth(["STUDENT"], props, c) || (await cmdInvite(props));
      case "cmd-group":
        return auth(["STUDENT"], props, c) || (await cmdGroup(props));
      case "cmd-leader-modal":
        return auth(["CHIEF", "V_CHIEF"], props, c) || (await cmdLeaderModal(props));
      case "cmd-leader-chief":
        return auth(["CHIEF", "V_CHIEF"], props, c) || cmdLeaderSelect("chiefId", props);
      case "cmd-leader-vchief":
        return auth(["CHIEF", "V_CHIEF"], props, c) || cmdLeaderSelect("vchiefId", props);
      case "cmd-leader-treasurer":
        return auth(["CHIEF", "V_CHIEF"], props, c) || cmdLeaderSelect("treasurerId", props);
      case "cmd-leader-submit":
        return auth(["CHIEF", "V_CHIEF"], props, c) || (await cmdLeaderSubmit(props));
      case "cmd-leader-cancel":
        return auth(["CHIEF", "V_CHIEF"], props, c) || (await cmdLeaderCancel(props));
      case "sch-schedule-btn":
        return auth(["STUDENT"], props, c) || (await cmdScheduleBtn(props));
      case "sch-nav":
        return await cmdScheduleNav(props);
      case "sch-date":
        return await cmdScheduleDate(props);
      case "sch-submit":
        return auth(["CHIEF", "V_CHIEF"], props, c) || (await cmdScheduleSubmit(props));
      case "sch-cancel":
        return await cmdScheduleCancel(props);
    }
  }
};
