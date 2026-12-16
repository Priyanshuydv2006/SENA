import { pick, fromRow } from "./bank.js";

const grammar = {
  1: [
    ["She ___ to college every day.", "goes", "go", "going", "gone", "With she, he or it, the present verb takes -s or -es."],
    ["I have ___ apple in my bag.", "an", "a", "the few", "many", "Use 'an' before a vowel sound."],
    ["They ___ playing cricket now.", "are", "is", "am", "be", "'They' takes 'are'."],
    ["He arrived ___ 9 o'clock.", "at", "in", "on", "by at", "Use 'at' for clock times."],
    ["Yesterday we ___ a movie.", "watched", "watch", "watches", "watching", "'Yesterday' needs the past tense."],
    ["My birthday is ___ Monday.", "on", "at", "in", "to", "Use 'on' for days."],
    ["This book is ___ than that one.", "better", "good", "best", "more good", "The comparative of 'good' is 'better'."],
    ["There ___ many students in the lab.", "are", "is", "was", "has", "A plural subject takes 'are'."],
    ["___ you like tea?", "Do", "Does", "Is", "Are", "Questions with 'you' use 'do'."],
  ],
  2: [
    ["I have lived in Gwalior ___ 2023.", "since", "for", "from", "during", "'Since' marks a starting point, 'for' a length of time."],
    ["If it rains, we ___ indoors.", "will stay", "stayed", "would stayed", "staying", "First conditional: if + present, then will + verb."],
    ["Neither of the answers ___ correct.", "is", "are", "were being", "have", "'Neither of' takes a singular verb in formal English."],
    ["She is interested ___ robotics.", "in", "on", "at", "for", "We say 'interested in'."],
    ["By the time I reached, the class ___.", "had started", "has started", "starts", "was start", "Use the past perfect for the earlier of two past events."],
    ["He made me ___ for an hour.", "wait", "to wait", "waiting", "waited", "'Make someone do' takes the bare verb."],
    ["I look forward to ___ from you.", "hearing", "hear", "heard", "be heard", "'Look forward to' is followed by an -ing form."],
    ["The team ___ the project yet.", "hasn't finished", "didn't finished", "not finish", "haven't finishing", "'Yet' usually goes with the present perfect."],
  ],
  3: [
    ["Which sentence is correct?", "Each of the students has a laptop.", "Each of the students have a laptop.", "Each of the student has a laptop.", "Each students has a laptop.", "'Each' is singular, followed by a plural noun after 'of'."],
    ["If I ___ known, I would have helped.", "had", "have", "would have", "was", "Third conditional: if + had + past participle."],
    ["Hardly had I sat down ___ the phone rang.", "when", "than", "then", "that", "The pattern is 'hardly ... when'."],
    ["Change to passive: 'The guide checked the report.'", "The report was checked by the guide.", "The report is checked by the guide.", "The report has check by the guide.", "The guide was checked by the report.", "Past simple passive is was or were + past participle."],
    ["Reported speech: He said, 'I am busy.'", "He said that he was busy.", "He said that I am busy.", "He said that he is being busy.", "He told that he was busy.", "The tense moves back and the pronoun changes."],
    ["It's high time you ___ preparing.", "started", "start", "will start", "have start", "'It's high time' is followed by a past form."],
    ["The committee insisted that he ___ present.", "be", "is being", "will be", "being", "After 'insisted that', formal English uses the base form."],
    ["Which is punctuated correctly?", "It's raining, so take its cover.", "Its raining, so take it's cover.", "It's raining, so take it's cover.", "Its raining, so take its cover.", "'It's' means it is; 'its' shows ownership."],
  ],
};

const vocabulary = {
  1: [
    ["A word similar in meaning to 'begin':", "start", "finish", "delay", "break", "Begin and start mean the same."],
    ["The opposite of 'increase':", "decrease", "expand", "raise", "improve", "To decrease is to become less."],
    ["The opposite of 'ancient':", "modern", "old", "historic", "antique", "Ancient means very old."],
    ["A word similar in meaning to 'quick':", "rapid", "slow", "quiet", "late", "Rapid means fast."],
    ["The correct spelling is:", "receive", "recieve", "receeve", "receve", "After c, it is usually 'ei'."],
    ["The plural of 'child':", "children", "childs", "childrens", "childes", "Child has an irregular plural."],
    ["Someone who designs and builds machines:", "engineer", "author", "florist", "lawyer", "An engineer designs and builds."],
    ["The opposite of 'accept':", "reject", "receive", "agree", "admit", "To reject is to refuse."],
  ],
  2: [
    ["A word similar in meaning to 'brief':", "concise", "lengthy", "vague", "harsh", "Concise means short and clear."],
    ["The opposite of 'transparent':", "opaque", "clear", "visible", "fragile", "Opaque things don't let light through."],
    ["'To call off' a meeting means to:", "cancel it", "start it", "record it", "extend it", "Call off means cancel."],
    ["The correct spelling is:", "necessary", "neccessary", "necesary", "neccesary", "One c, two s's."],
    ["A word similar in meaning to 'assist':", "support", "resist", "insist", "consist", "To assist is to help."],
    ["'Once in a blue moon' means:", "very rarely", "every night", "very quickly", "at midnight", "It describes something that seldom happens."],
    ["The opposite of 'scarce':", "plentiful", "rare", "limited", "tiny", "Scarce means in short supply."],
    ["'Deadline' means:", "the latest time to finish", "a broken wire", "a day off", "the first draft", "Work must be done by the deadline."],
  ],
  3: [
    ["A word similar in meaning to 'meticulous':", "thorough", "careless", "hasty", "modest", "Meticulous means very careful about detail."],
    ["The opposite of 'benevolent':", "malicious", "generous", "gentle", "humble", "Benevolent means kind."],
    ["'Ubiquitous' means:", "found everywhere", "very expensive", "hard to see", "out of date", "Smartphones are ubiquitous."],
    ["'To mitigate' a risk means to:", "reduce it", "ignore it", "create it", "measure it", "Mitigate means make less severe."],
    ["The correct spelling is:", "accommodate", "accomodate", "acommodate", "acomodate", "Two c's and two m's."],
    ["A word similar in meaning to 'candid':", "frank", "secretive", "sweet", "formal", "Candid means honest and direct."],
    ["The opposite of 'obsolete':", "current", "outdated", "useless", "extinct", "Obsolete means no longer used."],
    ["'Pragmatic' means:", "practical", "dreamy", "stubborn", "dramatic", "A pragmatic person focuses on what works."],
  ],
};

const make = (bank, hint) => (level) => fromRow(pick(bank[level]), hint);
const Grammar = make(grammar, "Look at the subject and the time the sentence talks about.");
const Vocabulary = make(vocabulary, "Try each option in a sentence of your own.");

export const ENGLISH = { Mixed: (level) => pick([Grammar, Vocabulary])(level), Grammar, Vocabulary };
