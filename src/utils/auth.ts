import { publicEnv } from "@/constants";
import { Env, MyContext, Props } from "@/types";

/**
 * コマンドの実行権限をチェックする
 */
export const auth = (
  roles: (keyof (typeof publicEnv)["ROLES"])[],
  { data }: Props,
  c: MyContext,
) => {
  const memberRoles = data.member.roles as string[];
  const hasRole = roles.some((role) =>
    memberRoles.includes(publicEnv.ROLES[role]),
  );
  if (!hasRole) {
    const rolesName = roles
      .map((role) => publicEnv.ROLE_NAMES[publicEnv.ROLES[role]])
      .join("または");
    return c.json({
      type: 4,
      data: {
        content: `❌ このコマンドは${rolesName}のみが実行できます。`,
        flags: 64,
      },
    });
  }
};
