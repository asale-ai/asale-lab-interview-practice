import { readFile, writeFile } from 'node:fs/promises';
import { interviewBody, interviewInput, parseInterviewFeedback } from './interview.mjs';

const [role, answerFile, language = 'en'] = process.argv.slice(2);
const key = process.env.ASALE_API_KEY;
if (!key || !answerFile) {
  console.error('Set ASALE_API_KEY, then run: node run.mjs <engineering|product|general> <answer-file> <en|zh>');
  process.exit(1);
}
try {
  const answer = await readFile(answerFile, 'utf8');
  const input = interviewInput({ role, language, answer });
  if (!input) throw new Error('Check the role, language and answer length (30–3000 characters).');
  const response = await fetch('https://gw.asale.ai/v1/responses', {
    method: 'POST', redirect: 'error', signal: AbortSignal.timeout(45000),
    headers: { Authorization: 'Bearer ' + key, 'Content-Type': 'application/json' },
    body: JSON.stringify(interviewBody(input)),
  });
  if (!response.ok) throw new Error('Asale returned HTTP ' + response.status);
  const { output } = await response.json();
  const raw = (output ?? []).filter(item => item.type === 'message').flatMap(item => item.content ?? [])
    .filter(part => part.type === 'output_text' && typeof part.text === 'string').map(part => part.text).join('');
  const feedback = parseInterviewFeedback(raw, input.answer);
  if (!feedback) throw new Error('The model response could not be read.');
  await writeFile(new URL('feedback.local.json', import.meta.url), JSON.stringify(feedback, null, 2), { mode: 0o600 });
  console.log('Wrote feedback.local.json');
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
