/**
 * Questions on the Join page. "Ask GDG" answers from this list too, so keep it accurate.
 * keywords: extra words people may use when they ask.
 */
export const faq: { question: string; answer: string; keywords: string }[] = [
	{
		question: 'Who can join GDG VIT Pune?',
		answer: 'Core team recruitment is for students of Vishwakarma Institute of Technology, Pune. Many of our events, like Hack-O-Verse, are open to students across India.',
		keywords: 'join who eligible eligibility student member membership college',
	},
	{
		question: 'How does recruitment work?',
		answer: 'Fill in the application form, clear the domain round, then a short interview with the leads and domain heads.',
		keywords: 'recruitment apply application rounds interview process selection',
	},
	{
		question: 'When does recruitment open?',
		answer: 'We announce it on Instagram, on LinkedIn and in the newsletter.',
		keywords: 'when recruitment open date start announce',
	},
	{
		question: 'Which domains can I apply for?',
		answer: 'Cloud, Artificial Intelligence & Machine Learning, Web Development, App Development, Web3, Multimedia, Content Creation, Execution, Finance & Sponsorship, and Publicity & Outreach.',
		keywords: 'domain domains team teams departments cloud ai ml web app web3 multimedia content execution finance outreach',
	},
	{
		question: 'Do I need experience?',
		answer: 'No. Workshops like Web Blitz and Flutter Forge start from the basics.',
		keywords: 'beginner expert experience skill level basics new coding know',
	},
	{
		question: 'What is the difference between GDSC and GDG on Campus?',
		answer: 'Google Developer Student Clubs were renamed Google Developer Groups on Campus in 2024. We are the same community under the new name.',
		keywords: 'gdsc gdg difference name renamed student clubs',
	},
	{
		question: 'How do I hear about upcoming events?',
		answer: 'The home page always shows the next event with a countdown. You can add it to Google Calendar, follow us on Instagram and LinkedIn, or subscribe to the newsletter.',
		keywords: 'hear know updates calendar follow subscribe',
	},
	{
		question: 'How can I check that a certificate is genuine?',
		answer: 'Open the certificate page and enter the ID printed on the certificate.',
		keywords: 'certificate verify genuine check id fake',
	},
	{
		question: 'How do I contact the team?',
		answer: 'Email gdg@vit.edu or message @gdg.vitpune on Instagram.',
		keywords: 'contact email reach instagram message talk',
	},
]

/** The Google Form for applications. Leave empty while recruitment is closed. */
export const APPLICATION_FORM = ''

export const recruitmentSteps = [
	{
		title: 'Application form',
		text: 'Tell us which domains interest you and what you have built or want to learn.',
	},
	{
		title: 'Domain round',
		text: 'A short task or discussion set by the domain heads: code, design, content or event planning.',
	},
	{
		title: 'Interview',
		text: 'A conversation with the leads about your ideas and the time you can give.',
	},
]
