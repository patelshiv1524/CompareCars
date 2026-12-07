import { Stack, router } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import Animated, { FadeInDown, FadeInRight } from 'react-native-reanimated';

import { CarRow } from '@/components/car-row';
import { ThemedText } from '@/components/themed-text';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Icon } from '@/components/ui/icon';
import { MaxContentWidth, Radius, Spacing } from '@/constants/theme';
import { useSelection } from '@/features/compare/selection-context';
import { findMatches, QUESTIONS, type Answers } from '@/features/quiz/quiz';
import { useT } from '@/i18n';
import { useTheme } from '@/hooks/use-theme';

/** "Find my car": six quick questions, then the three best matches with the reasons. */
export default function QuizScreen() {
  const theme = useTheme();
  const { t } = useT();
  const selection = useSelection();
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Answers>({});
  const done = step >= QUESTIONS.length;
  const matches = useMemo(() => (done ? findMatches(answers) : []), [done, answers]);

  const restart = () => {
    setAnswers({});
    setStep(0);
  };

  if (done) {
    const closeOnly = matches.length === 0 || matches[0].score < 20;
    return (
      <ScrollView contentContainerStyle={styles.content} contentInsetAdjustmentBehavior="automatic">
        <Stack.Screen options={{ title: t('quiz.resultsTitle') }} />
        <ThemedText type="title">{t('quiz.yourMatches')}</ThemedText>
        <ThemedText themeColor="textSecondary">{closeOnly ? t('quiz.closest') : t('quiz.matchesIntro')}</ThemedText>

        {matches.length === 0 && (
          <Card>
            <ThemedText>{t('quiz.noMatches')}</ThemedText>
          </Card>
        )}

        {matches.map((m, i) => (
          <Animated.View key={m.car.id} entering={FadeInDown.delay(i * 120).duration(400)} style={styles.match}>
            <View style={styles.rankRow}>
              <Badge label={t('quiz.rank', { n: i + 1 })} tone={i === 0 ? 'success' : 'accent'} />
              <View style={styles.reasons}>
                {m.reasons.map((r) => (
                  <ThemedText key={r} type="caption" themeColor="textSecondary">
                    ✓ {t(`quiz.reason.${r}`)}
                  </ThemedText>
                ))}
              </View>
            </View>
            <CarRow car={m.car} onPress={() => router.push({ pathname: '/car/[id]', params: { id: m.car.id } })} />
          </Animated.View>
        ))}

        {matches.length >= 2 && (
          <Button
            title={t('quiz.compareTop2')}
            icon="arrow.left.arrow.right"
            onPress={() => {
              selection.choose('a', matches[0].car.id);
              selection.choose('b', matches[1].car.id);
              router.push({ pathname: '/compare', params: { a: matches[0].car.id, b: matches[1].car.id } });
            }}
          />
        )}
        <Button title={t('quiz.startOver')} variant="secondary" icon="arrow.clockwise" onPress={restart} />
      </ScrollView>
    );
  }

  const q = QUESTIONS[step];
  return (
    <ScrollView contentContainerStyle={styles.content} contentInsetAdjustmentBehavior="automatic">
      <Stack.Screen options={{ title: t('quiz.title') }} />
      <View style={styles.progress}>
        {QUESTIONS.map((qq, i) => (
          <View key={qq.key} style={[styles.dot, { backgroundColor: i <= step ? theme.accent : theme.muted }]} />
        ))}
      </View>
      <ThemedText type="overline" themeColor="textSecondary">
        {t('quiz.step', { n: step + 1, total: QUESTIONS.length })}
      </ThemedText>

      <Animated.View key={q.key} entering={FadeInRight.duration(300)} style={styles.question}>
        <ThemedText type="title">{t(`quiz.q.${q.key}`)}</ThemedText>
        {q.options.map((opt) => {
          const selected = answers[q.key] === opt;
          return (
            <Pressable
              key={opt}
              accessibilityRole="button"
              accessibilityState={{ selected }}
              onPress={() => {
                setAnswers((a) => ({ ...a, [q.key]: opt }));
                setStep((s) => s + 1);
              }}
              style={({ pressed }) => [pressed && styles.pressed]}>
              <Card style={[styles.option, selected && { borderColor: theme.accent, borderWidth: 2 }]}>
                <ThemedText type="defaultSemiBold" style={styles.flex}>
                  {t(`quiz.a.${q.key}.${opt}`)}
                </ThemedText>
                <Icon name="chevron.right" size={14} color={theme.textSecondary} />
              </Card>
            </Pressable>
          );
        })}
      </Animated.View>

      {step > 0 && <Button title={t('quiz.back')} variant="ghost" icon="chevron.left" onPress={() => setStep((s) => s - 1)} />}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: Spacing.three, gap: Spacing.three, paddingBottom: Spacing.six, width: '100%', maxWidth: MaxContentWidth, alignSelf: 'center' },
  progress: { flexDirection: 'row', gap: 6 },
  dot: { flex: 1, height: 6, borderRadius: Radius.pill },
  question: { gap: Spacing.two + 4 },
  option: { flexDirection: 'row', alignItems: 'center', gap: Spacing.two, paddingVertical: Spacing.three + 2 },
  match: { gap: Spacing.two },
  rankRow: { flexDirection: 'row', alignItems: 'flex-start', gap: Spacing.two },
  reasons: { flex: 1, flexDirection: 'row', flexWrap: 'wrap', columnGap: Spacing.two },
  pressed: { opacity: 0.85, transform: [{ scale: 0.99 }] },
  flex: { flex: 1 },
});
