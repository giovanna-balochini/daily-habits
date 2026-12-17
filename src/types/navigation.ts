export type RootStackParamList = {
  MainTabs: undefined;
  NewHabit: { habitId?: string } | undefined;
  HabitDetail: { habitId: string };
};

export type MainTabsParamList = {
  Home: undefined;
  Scheduled: undefined;
  Stats: undefined;
};
