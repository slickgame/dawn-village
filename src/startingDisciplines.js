// Shared creator eligibility and combat baseline; technique mastery is separate.
export function startingDisciplines(jonin) {
 const scores = {Ninjutsu:68, Taijutsu:68, Genjutsu:68};
 if (Object.hasOwn(scores, jonin?.secondary)) scores[jonin.secondary] = 80;
 if (Object.hasOwn(scores, jonin?.primary)) scores[jonin.primary] = 92;
 return scores;
}
