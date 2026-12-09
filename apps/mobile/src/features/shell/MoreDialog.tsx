import { useRouter } from "expo-router";
import { Fragment } from "react";
import { useTranslation } from "react-i18next";
import { StyleSheet, Text } from "react-native";
import type { Program } from "@exam-prep/shared";

import { Dialog, DialogOption } from "@/features/shell/Dialog";
import { moreGroups, navLabelKey, routeFor } from "@/features/shell/moreItems";

const GROUP_KEY = { learn: "groupLearn", practice: "groupPractice", tools: "groupTools" } as const;

/** The "More" tab: a box in the middle of the screen with every menu item of the program. */
export function MoreDialog({ program, visible, onClose }: { program: Program; visible: boolean; onClose: () => void }) {
  const { t } = useTranslation();
  const router = useRouter();
  return (
    <Dialog visible={visible} title={t("shell.more")} onClose={onClose}>
      {moreGroups(program).map(({ group, keys }) => (
        <Fragment key={group}>
          <Text style={s.group}>{t(`shell.${GROUP_KEY[group]}`)}</Text>
          {keys.map((key) => (
            <DialogOption
              key={key}
              label={t(navLabelKey(key))}
              onPress={() => {
                onClose();
                router.navigate(routeFor(key) as never);
              }}
            />
          ))}
        </Fragment>
      ))}
    </Dialog>
  );
}

const s = StyleSheet.create({ group: { fontSize: 13, fontWeight: "700", color: "#64748b", marginTop: 6 } });
