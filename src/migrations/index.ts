import * as migration_20261209_133847_initial_payload from './20261209_133847_initial_payload';

export const migrations = [
  {
    up: migration_20261209_133847_initial_payload.up,
    down: migration_20261209_133847_initial_payload.down,
    name: '20261209_133847_initial_payload'
  },
];
