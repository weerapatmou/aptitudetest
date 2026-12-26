import type { Command } from './types';
import { applyCommand, IDENTITY, type Mat3 } from './generate/cube';

/**
 * Each demo starts from a pose where the result is on a visible face, so no
 * "after" picture is ever a blank cube: the two tips toward hidden faces
 * (backwards, flip left) start with the mark on the front / right side and
 * end with it on top; the spins start on a side face so the mark visibly moves.
 */
export const DEMO_START: Record<Command, Mat3> = {
  'turn-left': applyCommand(IDENTITY, 'flip-right'), // mark on the right side
  'turn-right': applyCommand(IDENTITY, 'turn-forwards'), // mark on the front
  'turn-forwards': IDENTITY, // mark on top
  'turn-backwards': applyCommand(IDENTITY, 'turn-forwards'), // front → top
  'flip-right': IDENTITY,
  'flip-left': applyCommand(IDENTITY, 'flip-right'), // right side → top
};

export const COMMAND_HINT: Record<Command, string> = {
  'turn-left': 'spin: front swings to the left side',
  'turn-right': 'spin: front swings to the right side',
  'turn-forwards': 'top tips onto the front',
  'turn-backwards': 'top tips onto the back',
  'flip-right': 'top tips onto the right side',
  'flip-left': 'top tips onto the left side',
};

