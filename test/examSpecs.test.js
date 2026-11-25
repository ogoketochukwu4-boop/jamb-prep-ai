import test from 'node:test'
import assert from 'node:assert/strict'
import {
  UTME_FULL_MOCK,
  DRILL_DURATIONS,
  DRILL_QUESTION_COUNTS,
  quotaForSubject,
  isOfficialQuestion,
  isPracticeQuestion,
  filterQuestions,
  examCoverage,
} from '../src/data/examSpecs.js'
import { QUESTION_BANK } from '../src/data/questionBank.js'

test('UTME_FULL_MOCK has the documented distribution', () => {
  assert.equal(UTME_FULL_MOCK.verifiedOnly, true)
  assert.equal(UTME_FULL_MOCK.totalQuestions, 180)
  assert.equal(quotaForSubject(UTME_FULL_MOCK, 'english'), 60)
  assert.equal(quotaForSubject(UTME_FULL_MOCK, 'maths'), 40)
})

test('DRILL_DURATIONS is [15, 30, 60] with matching question counts', () => {
  assert.deepEqual(DRILL_DURATIONS, [15, 30, 60])
  assert.equal(DRILL_QUESTION_COUNTS[15], 10)
  assert.equal(DRILL_QUESTION_COUNTS[30], 20)
  assert.equal(DRILL_QUESTION_COUNTS[60], 40)
})

test('examCoverage never exceeds quota and counts available verified questions', () => {
  const coverage = examCoverage(UTME_FULL_MOCK, ['english'], QUESTION_BANK)
  assert.ok(coverage.required >= coverage.available)
  assert.ok(coverage.available <= 60)
})

test('filterQuestions verifiedOnly excludes ai_generated questions', () => {
  const official = filterQuestions(QUESTION_BANK, { verifiedOnly: true })
  for (const question of official) {
    assert.ok(isOfficialQuestion(question))
    assert.equal(isPracticeQuestion(question), false)
  }
})

test('there are questions for the full mock subjects', () => {
  const english = filterQuestions(QUESTION_BANK, { subjectIds: ['english'], verifiedOnly: true })
  assert.ok(english.length > 0)
})
