import { useEffect, useState } from 'react';
import { SQLiteProvider, useSQLiteContext } from 'expo-sqlite';
import { initializeDatabase } from '../database';

function DatabaseInitializer({ children }: { children: React.ReactNode }) {
  const db = useSQLiteContext();
  const [initialized, setInitialized] = useState(false);

  useEffect(() => {
    try {
      initializeDatabase(db);
      setInitialized(true);
    } catch (error) {
      console.error('Failed to initialize database:', error);
      setInitialized(true);
    }
  }, [db]);

  if (!initialized) {
    return null;
  }

  return <>{children}</>;
}

export function DatabaseProvider({ children }: { children: React.ReactNode }) {
  return (
    <SQLiteProvider databaseName="eisenhower.db">
      <DatabaseInitializer>{children}</DatabaseInitializer>
    </SQLiteProvider>
  );
}

export { useSQLiteContext };
