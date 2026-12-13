import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  currentStep,
  emptyGuideMemory,
  guidePlan,
  markDone,
  mergeGuideMemory,
  readGuideMemory,
  skipStep,
  unskipStep,
  type GuideFacts,
} from '../../shared/guide';

const win: GuideFacts = {
  befriended: true,
  named: false,
  voted: false,
  tipped: false,
};
const miss: GuideFacts = {
  befriended: false,
  named: false,
  voted: false,
  tipped: false,
};
const ids = (facts: GuideFacts, memory = emptyGuideMemory()) =>
  guidePlan(facts, memory).map((step) => step.id);

void describe("today's guide", () => {
  void it('runs five steps after a win and four after a miss, in order', () => {
    assert.deepEqual(ids(win), ['gift', 'place', 'name', 'vote', 'tip']);
    assert.deepEqual(ids(miss), ['home', 'name', 'vote', 'tip']);
    // Practice posts have no place vote.
    assert.deepEqual(ids({ ...win, voted: null }), [
      'gift',
      'place',
      'name',
      'tip',
    ]);
  });

  void it('starts at the gift, then placing it, then the rest', () => {
    assert.equal(currentStep(guidePlan(win, emptyGuideMemory()))?.id, 'gift');
    const picked = { ...win, gift: { placeable: true } };
    assert.equal(
      currentStep(guidePlan(picked, emptyGuideMemory()))?.id,
      'place'
    );
    assert.equal(
      currentStep(guidePlan(picked, markDone(emptyGuideMemory(), 'place')))?.id,
      'name'
    );
  });

  void it('needs no placing for things to wear or stump upgrades', () => {
    const plan = guidePlan(
      { ...win, gift: { placeable: false } },
      emptyGuideMemory()
    );
    assert.equal(plan[1]?.status, 'done');
    assert.equal(currentStep(plan)?.id, 'name');
  });

  void it('counts skipped steps as passed, and a skipped gift skips placing it', () => {
    const memory = skipStep(emptyGuideMemory(), 'gift');
    const plan = guidePlan(win, memory);
    assert.deepEqual(
      plan.slice(0, 2).map((step) => step.status),
      ['skipped', 'skipped']
    );
    assert.equal(currentStep(plan)?.id, 'name');
    // Coming back to it from the recap puts both back.
    assert.equal(
      currentStep(guidePlan(win, unskipStep(memory, 'gift')))?.id,
      'gift'
    );
  });

  void it('reads done from the game itself, even after a skip', () => {
    const memory = skipStep(emptyGuideMemory(), 'name');
    assert.equal(guidePlan({ ...win, named: true }, memory)[2]?.status, 'done');
  });

  void it('is finished once every step is done or skipped', () => {
    let memory = markDone(emptyGuideMemory(), 'home');
    memory = skipStep(memory, 'vote');
    assert.equal(
      currentStep(guidePlan({ ...miss, named: true, tipped: true }, memory)),
      undefined
    );
  });

  void it('resumes from storage, keeping only what it knows', () => {
    const memory = readGuideMemory(
      JSON.parse(
        '{"done":["home","oops"],"skipped":["name","name"],"finale":"yes"}'
      )
    );
    assert.deepEqual(memory, {
      done: ['home'],
      skipped: ['name'],
      finale: false,
    });
    assert.equal(currentStep(guidePlan(miss, memory))?.id, 'vote');
    assert.deepEqual(readGuideMemory(null), emptyGuideMemory());
  });
});

void describe('guide memory on two copies', () => {
  void it('keeps a step done on either copy done, and the finale seen', () => {
    const here = markDone(emptyGuideMemory(), 'place');
    const server = { ...skipStep(emptyGuideMemory(), 'tip'), finale: true };
    const merged = mergeGuideMemory(server, here);
    assert.deepEqual(merged.done, ['place']);
    assert.deepEqual(merged.skipped, ['tip']);
    assert.equal(merged.finale, true);
    // The bug: a fresh view with no local memory still knows the gift is placed.
    const plan = guidePlan({ ...win, gift: { placeable: true } }, mergeGuideMemory(emptyGuideMemory(), here));
    assert.equal(plan.find((step) => step.id === 'place')?.status, 'done');
  });
  void it('drops a skip once the step is done anywhere', () => {
    const merged = mergeGuideMemory(skipStep(emptyGuideMemory(), 'name'), markDone(emptyGuideMemory(), 'name'));
    assert.deepEqual(merged.skipped, []);
    assert.deepEqual(merged.done, ['name']);
  });
});
