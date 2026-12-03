import { useState, useEffect } from 'react';
import {
  TabList,
  Tab,
  Card,
  Button,
  Stack,
  Text,
  Badge,
  List,
  ListItem,
  Theme,
} from '@astryxdesign/core';
import { neutralTheme } from '@astryxdesign/theme-neutral';
import { CALISTHENICS_POOL, CAPOEIRA_SKILL_TREE } from './data/data';

const STORAGE_KEY = 'movement_tracker_state';
const DAILY_FOCUS_KEY = 'daily_focus';

function App() {
  const [state, setState] = useState({
    calisthenics: {
      goalRounds: 4,
      currentRound: 1,
      exercises: [],
      completedExercises: {},
      roundStartTime: null,
      history: [],
    },
    capoeira: {
      skills: [...CAPOEIRA_SKILL_TREE],
    },
  });
  const [activeTab, setActiveTab] = useState('calisthenics');

  // Load state from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      setState(prev => ({
        calisthenics: { ...prev.calisthenics, ...parsed.calisthenics },
        capoeira: { ...prev.capoeira, ...parsed.capoeira },
      }));
    }
  }, []);

  // Persist to localStorage whenever state changes
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state]);

  const generateDailyCircuit = () => [...CALISTHENICS_POOL];

  const c = state.calisthenics;
  const completedInRound = c.completedExercises[c.currentRound] || [];

  return (
    <Theme theme={neutralTheme} mode="dark">
      <Stack gap={3} padding={4}>
        <Text type="display-2" as="h1" weight="bold">
          Movement Tracker
        </Text>

        <TabList value={activeTab} onChange={setActiveTab} hasDivider layout="fill">
          <Tab value="calisthenics" label="🏋️ Circuits" />
          <Tab value="capoeira" label="🎯 Capoeira" />
        </TabList>

        {activeTab === 'calisthenics' ? (
          <CalisthenicsView
            c={c}
            setState={setState}
            generateDailyCircuit={generateDailyCircuit}
          />
        ) : (
          <CapoeiraView
            skills={state.capoeira.skills}
            setState={setState}
          />
        )}
      </Stack>
    </Theme>
  );
}

function CalisthenicsView({ c, setState, generateDailyCircuit }) {
  const [exercises, setExercises] = useState(() => {
    if (c.exercises.length === 0) {
      return generateDailyCircuit();
    }
    return c.exercises;
  });

  useEffect(() => {
    setState(prev => ({
      ...prev,
      calisthenics: { ...prev.calisthenics, exercises },
    }));
  }, [exercises, setState]);

  const handleToggleExercise = (exId) => {
    setState(prev => {
      const round = prev.calisthenics.currentRound;
      const completed = [...(prev.calisthenics.completedExercises[round] || [])];
      const idx = completed.indexOf(exId);
      if (idx >= 0) {
        completed.splice(idx, 1);
      } else {
        completed.push(exId);
      }
      const newCompletedExercises = { ...prev.calisthenics.completedExercises, [round]: completed };
      return {
        ...prev,
        calisthenics: { ...prev.calisthenics, completedExercises: newCompletedExercises },
      };
    });
  };

  const handlePrevRound = () => {
    if (c.currentRound > 1) {
      setState(prev => ({
        ...prev,
        calisthenics: { ...prev.calisthenics, currentRound: prev.calisthenics.currentRound - 1 },
      }));
    }
  };

  const handleNextRound = () => {
    if (c.currentRound < c.goalRounds) {
      setState(prev => ({
        ...prev,
        calisthenics: { ...prev.calisthenics, currentRound: prev.calisthenics.currentRound + 1 },
      }));
    }
  };

  const handleFinishRound = () => {
    setState(prev => {
      const cal = prev.calisthenics;
      if (cal.currentRound === cal.goalRounds) {
        const newHistory = [
          ...cal.history,
          {
            date: new Date().toISOString(),
            goalRounds: cal.goalRounds,
            roundsCompleted: cal.currentRound,
            exercises: cal.exercises,
          },
        ];
        return {
          ...prev,
          calisthenics: {
            ...cal,
            currentRound: 1,
            completedExercises: {},
            exercises: generateDailyCircuit(),
            history: newHistory,
          },
        };
      } else {
        return {
          ...prev,
          calisthenics: { ...cal, currentRound: cal.currentRound + 1 },
        };
      }
    });
  };

  const handleGoalRoundsChange = (e) => {
    const val = parseInt(e.target.value, 10);
    if (!isNaN(val) && val >= 1 && val <= 20) {
      setState(prev => ({
        ...prev,
        calisthenics: { ...prev.calisthenics, goalRounds: val },
      }));
    }
  };

  const handleNewCircuit = () => {
    setState(prev => ({
      ...prev,
      calisthenics: {
        ...prev.calisthenics,
        exercises: generateDailyCircuit(),
        currentRound: 1,
        completedExercises: {},
      },
    }));
  };

  return (
    <Stack gap={4}>
      <Card width="100%" padding={5}>
        <Stack gap={3}>
          <Text type="label" weight="bold">
            Round {c.currentRound} / {c.goalRounds}
          </Text>
          <Stack direction="horizontal" gap={2} justify="between" align="center">
            <Button
              label="← Prev"
              variant="secondary"
              isDisabled={c.currentRound === 1}
              onClick={handlePrevRound}
              width="100%"
            />
            <Button
              label="Next →"
              variant="secondary"
              isDisabled={c.currentRound >= c.goalRounds}
              onClick={handleNextRound}
              width="100%"
            />
          </Stack>

          <List hasDividers density="compact">
            {exercises.map(ex => {
              const isCompleted = completedInRound.includes(ex.id);
              return (
                <ListItem
                  key={ex.id}
                  label={
                    <Stack direction="horizontal" gap={2} align="center" width="100%">
                      <Text type="body" weight="medium" flex={1}>
                        {ex.name}
                      </Text>
                      <Text type="supporting" size="small">
                        ({ex.category})
                      </Text>
                    </Stack>
                  }
                  startContent={
                    <input
                      type="checkbox"
                      checked={isCompleted}
                      onChange={() => handleToggleExercise(ex.id)}
                      style={{
                        width: 20,
                        height: 20,
                        accentColor: '#10b981',
                      }}
                    />
                  }
                />
              );
            })}
          </List>

          <Button
            label={`✅ Finish Round ${c.currentRound}`}
            variant="primary"
            isDisabled={completedInRound.length < exercises.length}
            onClick={handleFinishRound}
            width="100%"
          />
        </Stack>
      </Card>

      <Card width="100%" padding={5}>
        <Stack gap={3}>
          <Text type="label" weight="bold">Settings</Text>
          <Stack direction="horizontal" gap={3} align="center">
            <Text type="body">Goal Rounds:</Text>
            <input
              type="number"
              value={c.goalRounds}
              min="1"
              max="20"
              onChange={handleGoalRoundsChange}
              style={{
                width: 60,
                padding: 4,
                border: '1px solid #2d3748',
                borderRadius: 6,
                backgroundColor: '#181a26',
                color: '#e2e8f0',
              }}
            />
          </Stack>
          <Button
            label="🔄 Generate New Circuit"
            variant="secondary"
            onClick={handleNewCircuit}
            width="100%"
          />
        </Stack>
      </Card>

      <Card width="100%" padding={5}>
        <Stack gap={2}>
          <Text type="label" weight="bold">History</Text>
          {c.history.length === 0 ? (
            <Text type="supporting">No completed sessions yet.</Text>
          ) : (
            c.history.slice(-5).reverse().map((h, i) => (
              <Stack key={i} direction="horizontal" gap={2} justify="between">
                <Text type="body">
                  <strong>{new Date(h.date).toLocaleDateString()}</strong>
                </Text>
                <Text type="body">
                  {h.roundsCompleted}/{h.goalRounds} rounds
                </Text>
              </Stack>
            ))
          )}
        </Stack>
      </Card>
    </Stack>
  );
}

function CapoeiraView({ skills, setState }) {
  const tiers = [1, 2, 3];
  const unlocked = skills.filter(s => s.unlocked && !s.mastered);

  // Daily focus state
  const [focusId, setFocusId] = useState(() => {
    const saved = localStorage.getItem(DAILY_FOCUS_KEY);
    if (saved && unlocked.find(s => s.id === saved)) {
      return saved;
    }
    if (unlocked.length > 0) {
      const id = unlocked[Math.floor(Math.random() * unlocked.length)].id;
      localStorage.setItem(DAILY_FOCUS_KEY, id);
      return id;
    }
    return null;
  });

  const handleRerollFocus = () => {
    localStorage.removeItem(DAILY_FOCUS_KEY);
    if (unlocked.length > 0) {
      const id = unlocked[Math.floor(Math.random() * unlocked.length)].id;
      localStorage.setItem(DAILY_FOCUS_KEY, id);
      setFocusId(id);
    }
  };

  const handleSkillClick = (skill) => {
    if (!skill.unlocked || skill.mastered) return;

    setState(prev => {
      const newSkills = [...prev.capoeira.skills];
      const idx = newSkills.findIndex(s => s.id === skill.id);
      if (idx < 0) return prev;

      newSkills[idx] = { ...newSkills[idx], mastered: true };

      const tierSkills = newSkills.filter(s => s.tier === skill.tier);
      const tierIdx = tierSkills.findIndex(s => s.id === skill.id);
      const isLastInTier = tierIdx === tierSkills.length - 1;

      if (!isLastInTier) {
        const nextSkill = tierSkills[tierIdx + 1];
        const nextIdx = newSkills.findIndex(s => s.id === nextSkill.id);
        if (nextIdx >= 0) {
          newSkills[nextIdx] = { ...newSkills[nextIdx], unlocked: true };
        }
      } else {
        const nextTier = newSkills.find(s => s.tier === skill.tier + 1);
        if (nextTier) {
          const nextTierIdx = newSkills.findIndex(s => s.id === nextTier.id);
          if (nextTierIdx >= 0) {
            newSkills[nextTierIdx] = { ...newSkills[nextTierIdx], unlocked: true };
          }
        }
      }

      return {
        ...prev,
        capoeira: { ...prev.capoeira, skills: newSkills },
      };
    });
  };

  const getTierEmoji = tier => (tier === 1 ? '🌱' : tier === 2 ? '🌊' : '🔥');
  const getBadgeVariant = s =>
    s.mastered ? 'warning' : s.unlocked ? 'success' : 'neutral';

  return (
    <Stack gap={4}>
      {tiers.map(tier => {
        const tierSkills = skills.filter(s => s.tier === tier);
        return (
          <Card key={tier} width="100%" padding={5}>
            <Stack gap={3}>
              <Text type="label" weight="bold" color="primary">
                Tier {tier} {getTierEmoji(tier)}
              </Text>
              <List hasDividers density="compact">
                {tierSkills.map(s => {
                  const canUnlock =
                    s.tier === 1 ||
                    skills.some(
                      sk =>
                        sk.tier === s.tier &&
                        skills.indexOf(sk) < skills.indexOf(s) &&
                        sk.mastered
                    );
                  return (
                    <ListItem
                      key={s.id}
                      label={
                        <Stack direction="horizontal" gap={2} align="center" width="100%">
                          <Text type="body" weight="medium" flex={1}>
                            {s.name}
                          </Text>
                          {s.mastered && (
                            <Text type="supporting" color="warning">
                              ✨
                            </Text>
                          )}
                        </Stack>
                      }
                      endContent={
                        <Badge
                          variant={getBadgeVariant(s)}
                          label={
                            s.mastered
                              ? 'Mastered'
                              : s.unlocked
                                ? 'In Progress'
                                : 'Locked'
                          }
                        />
                      }
                      onClick={() => handleSkillClick(s)}
                      isDisabled={!s.unlocked || s.mastered}
                    />
                  );
                })}
              </List>
            </Stack>
          </Card>
        );
      })}

      <Card width="100%" padding={5}>
        <Stack gap={3}>
          <Text type="label" weight="bold">🎲 Daily Focus</Text>
          {focusId ? (
            <Stack gap={2} align="center">
              <Text type="large" weight="bold" color="accent">
                {skills.find(s => s.id === focusId)?.name}
              </Text>
              <Text type="supporting">Practice this today</Text>
              <Button
                label="Reroll Focus"
                variant="secondary"
                onClick={handleRerollFocus}
                width="100%"
              />
            </Stack>
          ) : (
            <Text type="supporting">All skills mastered! 🏆</Text>
          )}
        </Stack>
      </Card>
    </Stack>
  );
}

export default App;
