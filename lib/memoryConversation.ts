export type ChatRole = "user" | "elio";

export type ConversationMessage = {
  id: string;
  role: ChatRole;
  text: string;
  time: string;
};

const EXCHANGES = [
  {
    user: "honestly kind of lonely today",
    ai: "yeah that makes sense, new city and still figuring things out, that stuff hits harder some days | i'm around if you want to talk it out, or not",
  },
  {
    user: "okay tell me something interesting",
    ai: "did you know octopuses have three hearts, and two of them stop beating when they swim | which is honestly why they prefer crawling lol",
  },
  {
    user: "is it gonna rain in bangalore this weekend",
    ai: "checking, chance of rain is only around 9% right now, mostly partly cloudy skies, temps in the mid 20s | looks like a dry weekend so far",
  },
  {
    user: "remind me it's my best friend's birthday tomorrow at 12am",
    ai: "aww nice, i'll make sure you don't forget | got it, i'll ping you right at midnight so you're the first to say happy birthday 🎉",
  },
] as const;

const TIMES = [
  "21:15",
  "21:16",
  "21:17",
  "21:42",
  "21:43",
  "21:44",
  "21:45",
  "21:46",
  "21:47",
  "21:48",
  "21:49",
] as const;

function parseAiReplies(ai: string) {
  return ai
    .split("|")
    .map((part) => part.trim())
    .filter(Boolean);
}

function buildConversation(): ConversationMessage[] {
  const messages: ConversationMessage[] = [];
  let id = 0;
  let timeIndex = 0;

  for (const exchange of EXCHANGES) {
    messages.push({
      id: `m-${id++}`,
      role: "user",
      text: exchange.user,
      time: TIMES[timeIndex++] ?? "21:50",
    });

    for (const part of parseAiReplies(exchange.ai)) {
      messages.push({
        id: `m-${id++}`,
        role: "elio",
        text: part,
        time: TIMES[timeIndex++] ?? "21:50",
      });
    }
  }

  return messages;
}

const MEMORY_CONVERSATION = buildConversation();

export type PlaybackStep =
  | { type: "user"; text: string }
  | { type: "typing" }
  | { type: "elio"; text: string };

function buildPlaybackSteps(): PlaybackStep[] {
  const steps: PlaybackStep[] = [];

  for (const exchange of EXCHANGES) {
    steps.push({ type: "user", text: exchange.user });

    for (const part of parseAiReplies(exchange.ai)) {
      steps.push({ type: "typing" });
      steps.push({ type: "elio", text: part });
    }
  }

  return steps;
}

export const CONVERSATION_PLAYBACK_STEPS = buildPlaybackSteps();

export function getFinalConversationMessages(): ConversationMessage[] {
  return MEMORY_CONVERSATION;
}
