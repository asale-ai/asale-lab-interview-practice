const result = document.querySelector('#results');
const labels = {followUp:'Follow-up question', evidence:'Detail from your answer', strength:'What worked', revision:'What to revise'};
try {
  const response = await fetch('./feedback.local.json', {cache:'no-store'});
  if (!response.ok) throw new Error();
  const feedback = await response.json();
  for (const [key,label] of Object.entries(labels)) {
    if (typeof feedback[key] !== 'string' || !feedback[key]) continue;
    const card = document.createElement('article');
    const heading = document.createElement('h2');
    const text = document.createElement('p');
    heading.textContent = label;
    text.textContent = feedback[key];
    card.append(heading,text);
    result.append(card);
  }
} catch {
  result.textContent = 'Run node run.mjs to generate practice feedback, or open the hosted exercise.';
}
