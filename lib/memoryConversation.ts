export type ChatRole = "user" | "elio";

export type MessageKind = "text" | "voice";

export type ConversationMessage = {
  id: string;
  role: ChatRole;
  text: string;
  time: string;
  kind?: MessageKind;
};

const EXCHANGES = [
  {
    user: "add dentist friday 5pm",
    ai: "added to your calendar",
  },
  {
    user: "add buy groceries to my tasks",
    ai: "added buy groceries to your tasks",
  },
  {
    user: "weather in bangalore",
    userKind: "voice" as const,
    ai: "22.8°C, partly cloudy, feels like 25°C. humidity 83%, wind at 28 km/h. no rain.",
  },
] as const;

const TIMES = ["21:15", "21:16", "21:17", "21:18", "21:19", "21:20"] as const;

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
      kind: "userKind" in exchange ? exchange.userKind : "text",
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
  | { type: "user"; text: string; kind?: MessageKind }
  | { type: "typing" }
  | { type: "elio"; text: string };

function buildPlaybackSteps(): PlaybackStep[] {
  const steps: PlaybackStep[] = [];

  for (const exchange of EXCHANGES) {
    steps.push({
      type: "user",
      text: exchange.user,
      kind: "userKind" in exchange ? exchange.userKind : "text",
    });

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
