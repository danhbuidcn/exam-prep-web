import { KeyRoundIcon, MicIcon, SparklesIcon } from "lucide-react";
import { Switch, ListGroup, GroupListRow } from "@/shared/ui";

export function SettingsAiGroup({
  tr,
  usage,
  voice,
  pending,
  changeVoice,
}: {
  tr: (key: string) => string;
  usage: { used: number; limit: number };
  voice: boolean;
  pending: boolean;
  changeVoice: (granted: boolean) => void;
}) {
  return (
    <ListGroup label={tr("settingsAi")}>
      <GroupListRow
        icon={SparklesIcon}
        label={tr("aiUsageToday")}
        right={
          <b className="text-sm tabular-nums text-muted-foreground">
            {usage.used} / {usage.limit}
          </b>
        }
      />
      <GroupListRow icon={KeyRoundIcon} label={tr("aiKeys.open")} hint={tr("aiKeys.openHint")} href="/settings/keys" />
      <GroupListRow
        icon={MicIcon}
        label={tr("voiceSwitch")}
        hint={tr("voiceSwitchHint")}
        right={<Switch checked={voice} disabled={pending} aria-label={tr("voiceSwitch")} onCheckedChange={changeVoice} />}
      />
    </ListGroup>
  );
}
