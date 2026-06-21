# Eisenhower Matrix Expo App - Implementation Notes

## Project Overview
Built a native Android-first Eisenhower Matrix Expo app with:
- Expo SDK 52 with Expo Router (file-based routing)
- expo-sqlite for offline persistence
- React Native with TypeScript
- 4 quadrant grid home screen
- Swipe actions on tasks (react-native-gesture-handler)
- Search functionality
- Light/dark theme with AMOLED true black

## Project Structure
```
/home/engine/project/
├── app/                    # Expo Router screens
│   ├── _layout.tsx         # Root layout with SQLite provider + theme
│   ├── index.tsx           # Home screen (quadrant grid)
│   └── quadrant/[id].tsx   # Quadrant detail screen
├── components/             # Reusable UI components
│   ├── QuadrantCard.tsx    # Grid quadrant card
│   ├── TaskItem.tsx        # Swipeable task row
│   ├── TaskFormModal.tsx    # Quick-add/edit modal
│   └── FloatingActionButton.tsx
├── constants/              # Theme + quadrant configs
│   ├── theme.ts            # Colors, spacing, typography
│   └── quadrants.ts        # 4 quadrant definitions
├── database/               # SQLite layer
│   └── index.ts            # Schema + query functions
├── hooks/                  # Custom hooks
│   ├── useDatabase.tsx     # DB initialization provider
│   └── useTasks.ts         # Full CRUD operations
├── types/                  # TypeScript types
│   └── index.ts            # Task, Quadrant, QuadrantConfig
└── assets/                 # App assets
```

## Key Patterns
- **SQLite API**: Use synchronous methods: `db.runSync()`, `db.getAllSync()`, `db.getFirstSync()`
- **Icons**: Use Feather icons from `@expo/vector-icons`, cast icon names with `as 'icon-name'`
- **Theme**: Use `useColorScheme()` from react-native to detect dark mode
- **Gesture Handler**: Wrap app in `GestureHandlerRootView` in root layout

## Important Notes
1. Files with JSX must have `.tsx` extension (e.g., `useDatabase.tsx`, not `.ts`)
2. For Feather icon types in TypeScript, use direct union type casting: `icon as 'alert-circle' | 'calendar' | 'users' | 'trash-2'`
3. The quadrant IDs are strings: 'urgent-important', 'not-urgent-important', 'urgent-not-important', 'not-urgent-not-important'
4. expo-sqlite requires wrapping the app in `<SQLiteProvider>` at the root
5. For Android builds, run `npx expo prebuild` then `npx expo run:android`

## Scripts
- `npm start` - Start Metro bundler
- `npm run android` - Run on Android
- `npm run prebuild` - Generate native Android project
- `npx tsc --noEmit` - Type check
