/** Rounds for the arcade. Add as many as you like; each game picks at random. */

export const TECH: { name: string; clues: [string, string, string] }[] = [
	{ name: 'Flutter', clues: ["Google's toolkit for building apps from one codebase", 'You write it in Dart', 'Everything on screen is a widget'] },
	{ name: 'Kubernetes', clues: ['Google open-sourced it in 2014', 'It runs containers across many machines', 'Often shortened to K8s'] },
	{ name: 'Firebase', clues: ['A backend platform Google acquired in 2014', 'Firestore is part of it', 'So are Auth, Hosting and Cloud Messaging'] },
	{ name: 'TensorFlow', clues: ['A machine learning library Google released in 2015', 'Named after arrays flowing through a graph', 'Keras is its high-level API'] },
	{ name: 'Go', clues: ['A language Google announced in 2009', 'It has goroutines and channels', 'Its mascot is a gopher'] },
	{ name: 'Kotlin', clues: ['A language created by JetBrains', 'It has coroutines for async code', 'Android development has put it first since 2019'] },
	{ name: 'Angular', clues: ["Google's TypeScript framework for web apps", 'It is built on dependency injection', 'Its command line tool is called ng'] },
	{ name: 'Android', clues: ['It is built on the Linux kernel', 'Its versions used to be named after desserts', 'Apps for it ship as APKs'] },
	{ name: 'Dart', clues: ['A language Google unveiled in 2011', 'It compiles to native code and to JavaScript', 'It is the language behind Flutter'] },
	{ name: 'Gemini', clues: ["Google's family of multimodal AI models", 'Announced in December 2023', 'It comes in sizes like Pro and Flash'] },
	{ name: 'BigQuery', clues: ['A serverless data warehouse', 'It grew out of a Google project called Dremel', 'You query it with SQL'] },
	{ name: 'Git', clues: ['Linus Torvalds created it in 2005', 'Everyone has a full copy of the history', 'commit, branch, merge, rebase'] },
	{ name: 'Docker', clues: ['It packages an app with everything it needs', 'Images are built from a file with its name', 'Its logo is a whale'] },
	{ name: 'React', clues: ['Facebook open-sourced it in 2013', 'You write markup in JSX', 'It has hooks like useState'] },
	{ name: 'Python', clues: ['It is named after a comedy group', 'Guido van Rossum created it', 'Indentation is part of the syntax'] },
	{ name: 'Linux', clues: ['A kernel first released in 1991', 'It runs on all of the top 500 supercomputers', 'Its mascot is a penguin named Tux'] },
	{ name: 'V8', clues: ["Google's open-source JavaScript engine", 'It powers both Chrome and Node.js', 'It shares its name with a car engine'] },
	{ name: 'Material Design', clues: ["Google's design system from 2014", 'It started from the idea of paper and ink', 'Its 2021 version is called You'] },
]

export type BuggySnippet = {
	language: string
	code: string
	line: number // the buggy line, counted from 1
	why: string
}

export const BUGS: BuggySnippet[] = [
	{
		language: 'JavaScript',
		code: `function sum(nums) {
  let total = 0;
  for (let i = 0; i <= nums.length; i++) {
    total += nums[i];
  }
  return total;
}`,
		line: 3,
		why: '<= goes one step past the end, adds undefined and returns NaN. Use <.',
	},
	{
		language: 'Python',
		code: `def average(scores):
    if len(scores) == 0:
        return 0
    total = sum(scores)
    return total / len(score)`,
		line: 5,
		why: 'score does not exist. The parameter is called scores, so this raises a NameError.',
	},
	{
		language: 'JavaScript',
		code: `async function getUser(id) {
  const res = fetch(\`/api/users/\${id}\`);
  if (!res.ok) throw new Error('Failed');
  return res.json();
}`,
		line: 2,
		why: 'await is missing. res is a promise, so res.ok is undefined and the function always throws.',
	},
	{
		language: 'Python',
		code: `def add_member(name, team=[]):
    team.append(name)
    return team

core = add_member("Asha")
web = add_member("Ravi")`,
		line: 1,
		why: 'The default list is created once and shared, so web ends up with both names. Use team=None.',
	},
	{
		language: 'JavaScript',
		code: `function isAdmin(user) {
  if (user.role = 'admin') {
    return true;
  }
  return false;
}`,
		line: 2,
		why: 'One = assigns instead of comparing, so everybody becomes an admin. Use ===.',
	},
	{
		language: 'JavaScript',
		code: `// should print 0, 1, 2
for (var i = 0; i < 3; i++) {
  setTimeout(() => console.log(i), 100);
}`,
		line: 2,
		why: 'All three callbacks share one var, so they print 3 each time. Use let.',
	},
	{
		language: 'Python',
		code: `def countdown(n):
    for i in range(n, 0):
        print(i)
    print("Liftoff!")`,
		line: 2,
		why: 'range counts up by default, so range(n, 0) is empty. Use range(n, 0, -1).',
	},
	{
		language: 'JavaScript',
		code: `const scores = [100, 25, 9, 1000];
scores.sort();
console.log(scores[0]); // expected 9`,
		line: 2,
		why: 'sort() compares text, so 100 comes first. Use sort((a, b) => a - b).',
	},
	{
		language: 'Python',
		code: `age = input("Your age: ")
next_year = age + 1
print("Next year you will be", next_year)`,
		line: 2,
		why: 'input() returns text, so adding 1 raises a TypeError. Use int(age) + 1.',
	},
	{
		language: 'JavaScript',
		code: `const doubled = [1, 2, 3].map(n => {
  n * 2;
});
console.log(doubled);`,
		line: 2,
		why: 'With curly braces an arrow function needs return. This gives three undefined values.',
	},
]
