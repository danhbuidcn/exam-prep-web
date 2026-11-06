import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { addDays, todayInTimezone, validationMessages, type Profile } from '@exam-prep/shared';

import { useProfile } from '@/features/auth/useGate';
import { Button, ErrorText, Field } from '@/features/auth/ui';
import { Dialog, DialogOption } from '@/features/shell/Dialog';
import { parseText, validateField, type SettingsField } from '@/features/settings/fields';
import { BANDS, orderedSections, PAUSE_DAYS, TIMEZONES, type Row } from '@/features/settings/rows';
import { appVersion, buildCode } from '@/features/version/build';
import { useVersionStatus } from '@/features/version/useVersionStatus';
import { LANGUAGES, setLanguage, type Language } from '@/i18n';
import { api } from '@/lib/api';

type Editing = { kind: 'row'; row: Row } | { kind: 'pause' } | { kind: 'language' } | { kind: 'retake' };

/** Settings as grouped lists: tap a row, change it in a box, it saves right away. */
export function SettingsScreen() {
  const { t, i18n } = useTranslation();
  const qc = useQueryClient();
  const { data: me } = useProfile();
  const { data: usage } = useQuery({ queryKey: ['ai-usage'], queryFn: () => api.get<{ used: number; limit: number }>('/me/ai-usage') });
  const [editing, setEditing] = useState<Editing | null>(null);
  const [text, setText] = useState('');
  const [error, setError] = useState<string>();
  const [toast, setToast] = useState<string>();
  const version = useVersionStatus();
  if (!me) return null;
  const today = todayInTimezone(me.timezone);
  const msgs = validationMessages[i18n.language === 'en' ? 'en' : 'vi'];

  const close = () => { setEditing(null); setError(undefined); };
  const flash = (m: string) => { setToast(m); setTimeout(() => setToast(undefined), 3000); };

  /** Saves one change: returns true when saved. */
  async function save(patch: Partial<Profile>): Promise<boolean> {
    try {
      await api.patch('/me', patch);
    } catch {
      setError(t('settings.saveFailed'));
      return false;
    }
    await qc.invalidateQueries({ queryKey: ['me'] });
    flash(t('settings.saved'));
    return true;
  }

  async function saveValue(field: SettingsField, value: unknown) {
    const code = validateField(field, value, today);
    if (code) return setError(msgs[code]);
    if (await save({ [field]: value } as Partial<Profile>)) close();
  }

  const show = (row: Row): string => {
    const v = me[row.field as keyof Profile];
    if (v === null || v === undefined || v === '') return t('settings.empty');
    if (row.field === 'minutes_per_day') return t('settings.minutesValue', { n: v });
    if (row.field === 'days_per_week') return t('settings.daysValue', { n: v });
    if (row.field === 'ielts_module') return t(v === 'general' ? 'settings.moduleGeneral' : 'settings.moduleAcademic');
    if (row.field === 'reminder_time') return String(v).slice(0, 5);
    return typeof v === 'number' && row.kind === 'choice' ? v.toFixed(1) : String(v);
  };

  const open = (row: Row) => {
    setText(row.kind === 'text' ? String(me[row.field as keyof Profile] ?? '').slice(0, row.field === 'reminder_time' ? 5 : undefined) : '');
    setError(undefined);
    setEditing({ kind: 'row', row });
  };

  const paused = me.paused_until && me.paused_until >= today ? me.paused_until : null;
  const row = editing?.kind === 'row' ? editing.row : null;

  const choices = (r: Row): [string | number, string][] => {
    if (r.field === 'ielts_module') return [['academic', t('settings.moduleAcademic')], ['general', t('settings.moduleGeneral')]];
    if (r.field === 'timezone') return (TIMEZONES.includes(me.timezone) ? TIMEZONES : [me.timezone, ...TIMEZONES]).map((z) => [z, z]);
    return BANDS.map((b) => [b, b.toFixed(1)]);
  };

  return (
    <>
      <ScrollView contentContainerStyle={s.content}>
        {orderedSections(me.program).map((sec) => (
          <View key={sec.id} style={s.card}>
            <Text style={s.cardTitle}>{t(`settings.${sec.title}`)}</Text>
            {sec.rows.map((r) => (
              <Item key={r.field} label={t(`settings.${r.label}`)} value={show(r)} onPress={() => open(r)} />
            ))}
            {sec.id === 'study' ? (
              <Item label={t('settings.pause')} value={paused ? t('settings.pausedUntil', { date: paused }) : t('settings.pauseOff')} onPress={() => setEditing({ kind: 'pause' })} />
            ) : null}
          </View>
        ))}

        <View style={s.card}>
          <Text style={s.cardTitle}>{t('settings.settingsLook')}</Text>
          <Item label={t('settings.language')} value={LANGUAGES.find((l) => l.code === me.locale)?.label ?? ''} onPress={() => setEditing({ kind: 'language' })} />
        </View>

        <View style={s.card}>
          <Text style={s.cardTitle}>{t('settings.settingsAi')}</Text>
          <Item label={t('settings.aiUsageToday')} value={usage ? t('settings.aiUsageValue', usage) : '…'} />
          <View style={s.item}>
            <View style={s.switchText}>
              <Text style={s.itemLabel}>{t('settings.voiceSwitch')}</Text>
              <Text style={s.hint}>{t('settings.voiceSwitchHint')}</Text>
            </View>
            <Switch
              accessibilityLabel={t('settings.voiceSwitch')}
              value={me.send_audio_to_ai}
              onValueChange={(on) => {
                // Switching is agreeing or withdrawing: one new row in consents.
                api.post('/me/consents', { kind: 'voice', granted: on })
                  .then(() => qc.invalidateQueries({ queryKey: ['me'] }))
                  .then(() => flash(t('settings.saved')))
                  .catch(() => flash(t('settings.saveFailed')));
              }}
            />
          </View>
        </View>

        <View style={s.card}>
          <Text style={s.cardTitle}>{t('settings.settingsRetake')}</Text>
          <Item label={t('settings.retakeTest')} value={t('settings.retake')} onPress={() => setEditing({ kind: 'retake' })} />
        </View>

        <View style={s.card}>
          <Text style={s.cardTitle}>{t('version.title')}</Text>
          <Item label={t('version.current')} value={t('version.value', { version: appVersion, code: buildCode })} />
          <Item
            label={t('version.check')}
            value={version.isFetching ? '…' : ''}
            onPress={() => void version.refetch().then((r) => flash(r.data?.kind === 'ok' && r.data.latestVersion ? t('version.upToDate') : t('version.checkFailed')))}
          />
        </View>
      </ScrollView>

      {toast ? <View style={s.toast}><Text style={s.toastText}>{toast}</Text></View> : null}

      <Dialog visible={!!row} title={row ? t(`settings.${row.label}`) : ''} onClose={close}>
        {row?.kind === 'choice'
          ? choices(row).map(([value, label]) => (
              <DialogOption key={String(value)} label={label} selected={me[row.field as keyof Profile] === value} onPress={() => void saveValue(row.field, value)} />
            ))
          : null}
        {row?.kind === 'text' ? (
          <>
            <Field
              label={t(`settings.${row.label}`)}
              value={text}
              keyboardType={row.keyboard === 'numeric' ? 'number-pad' : 'numbers-and-punctuation'}
              maxLength={10}
              onChangeText={(v) => { setText(v); setError(undefined); }}
            />
            <ErrorText>{error}</ErrorText>
            <Button label={t('settings.save')} onPress={() => void saveValue(row.field, parseText(row.field, text))} />
            {row.nullable ? <Button secondary label={t('settings.clear')} onPress={() => void saveValue(row.field, null)} /> : null}
          </>
        ) : null}
        {row?.kind === 'choice' ? <ErrorText>{error}</ErrorText> : null}
      </Dialog>

      <Dialog visible={editing?.kind === 'pause'} title={t('settings.pause')} onClose={close}>
        {PAUSE_DAYS.map((d) => (
          <DialogOption key={d} label={t('settings.pauseDays', { n: d })} onPress={() => void save({ paused_until: addDays(today, d) }).then((ok) => ok && close())} />
        ))}
        {paused ? <DialogOption label={t('settings.resume')} onPress={() => void save({ paused_until: null }).then((ok) => ok && close())} /> : null}
        <ErrorText>{error}</ErrorText>
      </Dialog>

      <Dialog visible={editing?.kind === 'language'} title={t('settings.language')} onClose={close}>
        {LANGUAGES.map((l) => (
          <DialogOption
            key={l.code}
            label={l.label}
            selected={me.locale === l.code}
            onPress={async () => {
              if (await save({ locale: l.code })) {
                await setLanguage(l.code as Language);
                close();
              }
            }}
          />
        ))}
        <ErrorText>{error}</ErrorText>
      </Dialog>

      <Dialog visible={editing?.kind === 'retake'} title={t('settings.retakeTest')} onClose={close}>
        <Text>{t('settings.retakeSoon')}</Text>
        <Button label={t('shell.close')} onPress={close} />
      </Dialog>
    </>
  );
}

function Item({ label, value, onPress }: { label: string; value: string; onPress?: () => void }) {
  return (
    <Pressable accessibilityRole={onPress ? 'button' : undefined} disabled={!onPress} onPress={onPress} style={s.item}>
      <Text style={s.itemLabel}>{label}</Text>
      <Text style={s.itemValue} numberOfLines={1}>{value}</Text>
    </Pressable>
  );
}

const s = StyleSheet.create({
  content: { padding: 16, gap: 16 },
  card: { backgroundColor: '#fff', borderRadius: 14, borderWidth: 1, borderColor: '#e2e8f0', paddingHorizontal: 16 },
  cardTitle: { fontSize: 17, fontWeight: '700', paddingTop: 14, paddingBottom: 6 },
  item: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 12, minHeight: 52, borderTopWidth: 1, borderTopColor: '#f1f5f9' },
  itemLabel: { fontSize: 16, flexShrink: 1 },
  itemValue: { fontSize: 15, color: '#64748b', flexShrink: 1, textAlign: 'right' },
  switchText: { flex: 1, paddingVertical: 8 },
  hint: { fontSize: 12, color: '#64748b' },
  toast: { position: 'absolute', bottom: 24, alignSelf: 'center', backgroundColor: '#0f172a', paddingHorizontal: 18, paddingVertical: 10, borderRadius: 20 },
  toastText: { color: '#fff' },
});
