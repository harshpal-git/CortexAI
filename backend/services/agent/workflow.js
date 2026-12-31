import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
import { StateGraph, START, END, Annotation } from "@langchain/langgraph";

const State = Annotation.Root({
  messages: Annotation({ reducer: (left, right) => left.concat(right), default: () => [] }),
});

export async function runChatAgent(prompt) {
  if (!process.env.GOOGLE_API_KEY) throw new Error("GOOGLE_API_KEY is missing");
  const model = new ChatGoogleGenerativeAI({
    model: process.env.GOOGLE_MODEL || "gemini-2.0-flash",
    apiKey: process.env.GOOGLE_API_KEY,
    temperature: 0.3,
  });
  const graph = new StateGraph(State)
    .addNode("assistant", async (state) => {
      const response = await model.invoke(state.messages);
      return { messages: [response] };
    })
    .addEdge(START, "assistant")
    .addEdge("assistant", END)
    .compile();
  const result = await graph.invoke({ messages: [{ role: "user", content: prompt }] });
  return result.messages.at(-1)?.content ?? "";
}
