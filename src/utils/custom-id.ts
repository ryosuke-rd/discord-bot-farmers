// src/utils/custom-id.ts

export const CustomId = {
  /**
   * custom_idからactionの名前を取得する
   */
  getActionName: (customId: string) => {
    const [action] = customId.split(":");
    const key = (
      Object.keys(customAction) as (keyof typeof customAction)[]
    ).find((key) => customAction[key] === action);
    if (!key) throw new Error("getActionNameでkeyが見つかりませんでした。");
    return key;
  },
  /**
   * データを文字列に変換して custom_id 用の形式にする
   */
  encode: <T extends keyof CustomObj>(
    commandName: T,
    data: CustomObj[T],
  ): string => {
    const result = [];
    for (const key of customKey[commandName]) result.push((data as any)[key]);
    return `${customAction[commandName]}:${result.join(":")}`;
  },

  /**
   * 文字列からデータを抽出してオブジェクトに変換する
   */
  decode: <T extends keyof CustomObj>(
    commandName: T,
    customId: string,
  ): CustomObj[T] => {
    const [action, ...values] = customId.split(":");
    const params: any = {};
    customKey[commandName].forEach((key, index) => {
      params[key] = values[index];
    });
    return params;
  },
};

const customKey = {
  "fm-pay-from-circle-req-modal": [],
  "fm-pay-from-circle-req": ["messageId"],
  "fm-pay-from-circle": ["treasurerId", "memberId", "amount", "filename"],
  "fm-pay-from-circle-agree": ["treasurerId", "memberId", "amount", "filename"],
  "fm-pay-from-circle-cancel": [
    "treasurerId",
    "memberId",
    "amount",
    "filename",
  ],
  "fm-pay-to-circle-modal": [],
  "fm-pay-to-circle": [],
  "fm-pay-to-circle-agree": ["treasurerId", "memberId", "amount"],
  "fm-pay-to-circle-cancel": ["treasurerId", "memberId", "amount"],
  "fm-join-modal": [],
  "fm-join-req": [],
  "fm-join-agree": ["userId", "studentId"],
  "fm-join-cancel": ["userId", "studentId"],
  "cmd-group": [],
  "cmd-leader-modal": [],
  "cmd-leader-chief": [],
  "cmd-leader-vchief": [],
  "cmd-leader-treasurer": [],
  "cmd-leader-submit": ["chiefId", "vchiefId", "treasurerId"],
  "cmd-leader-cancel": [],
  "sch-schedule-btn": [],
  "sch-nav": ["yearMonth", "msg1Id", "msg3Id", "msg4Id"],
  "sch-date": ["date", "msg1Id", "msg2Id", "msg3Id", "msg4Id"],
  "sch-submit": ["msg2Id", "msg3Id", "msg4Id"],
  "sch-cancel": ["msg2Id", "msg3Id", "msg4Id"],
  "cmd-invite": [],
} as const;

const customAction: {
  [K in keyof CustomObj]: string;
} = {
  "fm-pay-from-circle-req-modal": "f1",
  "fm-pay-from-circle-req": "f2",
  "fm-pay-from-circle": "f3",
  "fm-pay-from-circle-agree": "f4",
  "fm-pay-from-circle-cancel": "f8",
  "fm-pay-to-circle-modal": "f5",
  "fm-pay-to-circle": "f6",
  "fm-pay-to-circle-agree": "f7",
  "fm-pay-to-circle-cancel": "f9",
  "fm-join-modal": "j1",
  "fm-join-req": "j2",
  "fm-join-agree": "j3",
  "fm-join-cancel": "j4",
  "cmd-group": "c1",
  "cmd-leader-modal": "c2",
  "cmd-leader-chief": "c3",
  "cmd-leader-vchief": "c4",
  "cmd-leader-treasurer": "c5",
  "cmd-leader-submit": "c6",
  "cmd-leader-cancel": "c7",
  "sch-schedule-btn": "s1",
  "sch-nav": "s2",
  "sch-date": "s3",
  "sch-submit": "s4",
  "sch-cancel": "s5",
  "cmd-invite": "c8",
};

export type CustomObj = {
  -readonly [K in keyof typeof customKey]: {
    -readonly [T in (typeof customKey)[K][number]]: string;
  };
};
