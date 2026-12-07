import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  coachBeat,
  coachDone,
  twistLine,
  type CoachFacts,
} from '../../shared/coach';

const first: CoachFacts = {
  firstVisit: true,
  skipped: false,
  finished: false,
  offers: 0,
  picked: 0,
  slots: 3,
  reading: false,
};

void describe('the first-round coach', () => {
  void it('picks, then offers, then reads the marks', () => {
    assert.equal(coachBeat(first), 'pick');
    assert.equal(coachBeat({ ...first, picked: 2 }), 'pick');
    assert.equal(coachBeat({ ...first, picked: 3 }), 'offer');
    assert.equal(coachBeat({ ...first, offers: 1, reading: true }), 'read');
    // The next lure tap ends it, and How to play counts as seen.
    assert.equal(coachBeat({ ...first, offers: 1 }), undefined);
    assert.equal(coachDone({ ...first, offers: 1 }), true);
  });

  void it('counts the fourth spot on Four-spot Friday', () => {
    assert.equal(coachBeat({ ...first, picked: 3, slots: 4 }), 'pick');
  });

  void it('never coaches returning players, after Later, or once the game is over', () => {
    assert.equal(coachBeat({ ...first, firstVisit: false }), undefined);
    assert.equal(coachBeat({ ...first, skipped: true }), undefined);
    assert.equal(coachBeat({ ...first, finished: true }), undefined);
    assert.equal(coachDone({ ...first, firstVisit: false, offers: 1 }), false);
    assert.equal(coachDone(first), false);
  });

  void it('names the twist in one line', () => {
    assert.equal(twistLine('none'), '');
    assert.match(twistLine('whisper'), /hearts only/);
    assert.match(twistLine('four'), /4 spots/);
  });
});
