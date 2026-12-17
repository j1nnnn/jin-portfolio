// The AI Build Factory's page as data: the twelve agents in their six teams, the wall and the gate, in the
// order the scroll shows them. Who does what comes from Jin's own team file. No three.js here.

export type Agent = { name: string; note: string };
/** `first` is the team's first cylinder; round the engine, the teams run lead, plan, build, review, improve, ship. */
export type CrewStep = { id: string; name: string; count?: string; text: string; first?: number; agents?: Agent[] };

export const CREW: CrewStep[] = [
  { id: "lead", name: "Lead", count: "1 agent", first: 0, text: "I start the team and hand this one a ticket. It gives out all the work, and brings every question back to me.", agents: [{ name: "Lead", note: "gives out all the work" }] },
  { id: "plan", name: "Plan", count: "2 agents", first: 1, text: "They turn a request into a spec, then split the spec into small tickets.", agents: [{ name: "Explorer", note: "research, prototypes" }, { name: "Product", note: "questions, spec, tickets" }] },
  { id: "build", name: "Build", count: "3 agents", first: 3, text: "Each builder takes one ticket on its own branch. The test comes first, then the code.", agents: [{ name: "Builder 1", note: "one ticket" }, { name: "Builder 2", note: "one ticket" }, { name: "Builder 3", note: "one ticket" }] },
  { id: "review", name: "Review", count: "2 agents", first: 6, text: "A different agent reads every branch, against the standards and against the ticket.", agents: [{ name: "Reviewer 1", note: "standards and ticket" }, { name: "Reviewer 2", note: "standards and ticket" }] },
  { id: "ship", name: "Ship", count: "2 agents", first: 10, text: "They bring the finished branches together, run every test, and open the pull request.", agents: [{ name: "Combiner", note: "joins branches, runs tests" }, { name: "Release", note: "writes the pull request" }] },
  { id: "improve", name: "Improve", count: "2 agents", first: 8, text: "After the work, they look at how it went and what to change for next time.", agents: [{ name: "Retro", note: "lessons from each agent" }, { name: "Architect", note: "a simpler design" }] },
  { id: "wall", name: "The wall", text: "The crew works sealed off. It holds no keys, can't reach my home network, and has its own login. All 16 isolation checks pass." },
  { id: "gate", name: "My approval", text: "Finished work arrives as a pull request. The crew can't merge it. I approve every merge." },
];
export const WALL_NOTES = ["No keys inside", "No way to my network", "Its own login", "No merge rights"];

const LEAD_IN = 0.09;
/** Which step the scroll is on; -1 while the engine is still opening. */
export const crewAt = (p: number) => (p <= LEAD_IN ? -1 : Math.min(CREW.length - 1, Math.floor(((p - LEAD_IN) / (1 - LEAD_IN)) * CREW.length)));
export const progressOfCrew = (i: number) => LEAD_IN + ((1 - LEAD_IN) * (i + 0.5)) / CREW.length;
